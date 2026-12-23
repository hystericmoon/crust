/**
 * F141 client mode, both sides of it.
 *
 * /api/client is the client's: their pages, one page to work on, sending changes and taking them back. What they send is
 * a list of edits, checked against the page as it is now (src/client/edits.ts), and kept apart from the pages: nothing a
 * client sends reaches the site's pages, or a publish, until the owner adds it.
 *
 * /api/people is the owner's: who is invited, what was sent, and adding it to the page or sending it back.
 */
import type { Page, Site } from "@crust/blocks/content";
import { linkedSectionIds, footerSectionId } from "@crust/blocks/linked-sections";
import { applyEdits, checkEdits, clientLimits, reviewEdits } from "../src/client/edits";
import { fail, gate, githubFailure, json, PUBLISH_WORKFLOW, readBody, readPages, repoFor, type Env } from "./api";
import { isValidPagePath, pageFileFor, serialize } from "./content";
import { commitFiles, lastSuccessfulRun, readFile, type FileChange, type Repo } from "./github";
import { checkPerson, mayEdit, missingForPeople, ownerEmails, peopleFile, readPeople, readRequests, requestsFile, type ClientRequest, type Person } from "./people";
import { readSections } from "./sections";

export type SentState = "sent" | "returned" | "added" | "live";
export interface ClientPage {
  path: string;
  title: string;
  /** null: nothing sent for this page. */
  state: SentState | null;
}

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function readPage(cfg: Repo, path: string, fetchFn: typeof fetch): Promise<Page | null> {
  const raw = await readFile(cfg, pageFileFor(path), fetchFn);
  return raw === null ? null : (JSON.parse(raw) as Page);
}

/** An added change is live once a publish that started after it has finished. */
async function withLive(cfg: Repo, requests: ClientRequest[], fetchFn: typeof fetch): Promise<Map<string, SentState>> {
  const last = requests.some((r) => r.state === "added") ? await lastSuccessfulRun(cfg, PUBLISH_WORKFLOW, fetchFn) : null;
  const at = last ? Date.parse(last.createdAt) : 0;
  return new Map(requests.map((r): [string, SentState] => [r.path, r.state === "added" && r.decidedAt && at >= Math.floor(Date.parse(r.decidedAt) / 1000) * 1000 ? "live" : r.state]));
}

/**
 * GET /api/client: who I am and my pages. GET /api/client?path=/menu: one page to work on, with what I sent for it.
 * POST { action: "send", path, edits, note } | { action: "takeBack", path }
 */
export async function handleClient(request: Request, env: Env, fetchFn: typeof fetch = fetch): Promise<Response> {
  const write = request.method === "POST";
  const user = await gate(request, env, fetchFn, write, "anyone");
  if (user instanceof Response) return user;
  const { person } = user;
  if (!person) return fail(403, "You're the owner of this site. Clients work here; you have the whole builder.");
  const cfg = repoFor(env);
  try {
    const requests = await readRequests(env, cfg, person.id, fetchFn);
    if (!write) {
      const path = new URL(request.url).searchParams.get("path");
      if (path === null) {
        const [all, states] = await Promise.all([readPages(cfg, fetchFn), withLive(cfg, requests, fetchFn)]);
        const pages = all
          .filter(({ page }) => mayEdit(person, page.path))
          .map(({ page }): ClientPage => ({ path: page.path, title: page.title, state: states.get(page.path) ?? null }))
          .sort((a, b) => (a.path === "/" ? -1 : b.path === "/" ? 1 : a.path.localeCompare(b.path)));
        return json(200, { ok: true, name: person.name, pages });
      }
      const refused = checkPath(person, path);
      if (refused) return refused;
      const [page, siteText, sections, states] = await Promise.all([readPage(cfg, path, fetchFn), readFile(cfg, "content/site.json", fetchFn), readSections(cfg, fetchFn), withLive(cfg, requests, fetchFn)]);
      if (!page) return fail(404, `There's no page at ${path} any more.`);
      const site = JSON.parse(siteText ?? "null") as Site;
      const footer = footerSectionId(site);
      const used = new Set([...linkedSectionIds(page.puck), ...(footer ? [footer] : [])]);
      const mine = requests.find((r) => r.path === path);
      return json(200, { ok: true, page, site, sections: sections.filter((s) => used.has(s.id)), request: mine ? { ...mine, state: states.get(path) } : null });
    }

    const body = await readBody(request);
    if (body instanceof Response) return body;
    const { action, path, edits, note } = (body ?? {}) as Record<string, unknown>;
    const refused = checkPath(person, path);
    if (refused) return refused;
    const others = requests.filter((r) => r.path !== path);
    if (action === "takeBack") {
      const mine = requests.find((r) => r.path === path);
      if (mine?.state !== "sent") return fail(409, "Your designer has already looked at this, so it can't be taken back.");
      await commitFiles(cfg, [await requestsFile(env, person.id, others)], "A client took back a change", fetchFn);
      return json(200, { ok: true });
    }
    if (action !== "send") return fail(400, "Nothing to do.");
    const page = await readPage(cfg, path as string, fetchFn);
    if (!page) return fail(404, `There's no page at ${String(path)} any more.`);
    const checked = checkEdits(page, edits);
    if (!checked.ok) return fail(422, `Not sent. ${checked.problem}`, { clientOnly: true });
    if (typeof note === "string" && note.length > clientLimits.note) return fail(422, `Not sent. The note is longer than ${clientLimits.note} characters.`);
    const words = text(note, clientLimits.note);
    // A note on its own is a request too: "Want a change to a locked part? Write it in the note."
    if (!checked.edits.length && !words) return fail(422, "Not sent. Nothing on this page is different.");
    const sent: ClientRequest = { path: page.path, title: page.title, edits: checked.edits, note: words, sentAt: new Date().toISOString(), state: "sent", reply: "", decidedAt: null };
    await commitFiles(cfg, [await requestsFile(env, person.id, [...others, sent])], "A client sent a change", fetchFn);
    return json(200, { ok: true, request: sent });
  } catch (e) {
    return githubFailure(e);
  }
}

function checkPath(person: Person, path: unknown): Response | null {
  if (!isValidPagePath(path)) return fail(400, "That isn't a valid page address.");
  return mayEdit(person, path) ? null : fail(403, "Your designer looks after this page.", { clientOnly: true });
}

export interface SentToOwner extends ClientRequest {
  person: { id: string; name: string };
}

/**
 * GET /api/people: what client mode still needs, who is invited, and what's waiting.
 * POST { action: "invite", person } | { action: "update", id, person } | { action: "remove", id }
 *    | { action: "add", id, path, sentAt, take, keep } | { action: "return", id, path, sentAt, reply }
 * `take`/`keep`: for parts both sides changed, the ids where the client's words, or the page's own, were chosen.
 */
export async function handlePeople(request: Request, env: Env, fetchFn: typeof fetch = fetch): Promise<Response> {
  const write = request.method === "POST";
  const user = await gate(request, env, fetchFn, write);
  if (user instanceof Response) return user;
  // The desktop app is one person on their own computer: nobody signs in, so nobody can be invited.
  if (env.store) return write ? fail(501, "Inviting people needs the web editor.") : json(200, { ok: true, available: false, missing: [], owners: [], people: [], requests: [] });
  const missing = missingForPeople(env);
  if (missing.length) return write ? fail(503, "Inviting people isn't set up yet.", { missing }) : json(200, { ok: true, available: true, missing, owners: [], people: [], requests: [] });
  const cfg = repoFor(env);
  try {
    const people = await readPeople(env, cfg, fetchFn);
    if (!write) {
      const lists = await Promise.all(people.map(async (p) => (await readRequests(env, cfg, p.id, fetchFn)).filter((r) => r.state === "sent").map((r): SentToOwner => ({ ...r, person: { id: p.id, name: p.name } }))));
      return json(200, { ok: true, available: true, missing, owners: ownerEmails(env), people, requests: lists.flat().sort((a, b) => a.sentAt.localeCompare(b.sentAt)) });
    }
    const body = await readBody(request);
    if (body instanceof Response) return body;
    const b = (body ?? {}) as Record<string, unknown>;
    const save = async (list: Person[], message: string, more: FileChange[] = []) => {
      await commitFiles(cfg, [await peopleFile(env, list), ...more], message, fetchFn);
      return json(200, { ok: true, people: list });
    };

    if (b.action === "invite") {
      const checked = checkPerson(b.person, people, ownerEmails(env));
      if (!checked.ok) return fail(422, checked.problem, { field: checked.field });
      return await save([...people, { id: newId(), ...checked.person, addedAt: new Date().toISOString() }], "Invite a client");
    }
    const person = people.find((p) => p.id === b.id);
    if (!person) return fail(404, "This person isn't in the list any more.");
    if (b.action === "update") {
      const checked = checkPerson(b.person, people.filter((p) => p !== person), ownerEmails(env));
      if (!checked.ok) return fail(422, checked.problem, { field: checked.field });
      return await save(people.map((p) => (p === person ? { ...p, ...checked.person } : p)), "Change what a client may do");
    }
    const requests = await readRequests(env, cfg, person.id, fetchFn);
    if (b.action === "remove") return await save(people.filter((p) => p !== person), "Remove a client", requests.length ? [await requestsFile(env, person.id, [])] : []);

    // What the owner looked at has to be what is still waiting: it may have been taken back, or sent again.
    const mine = requests.find((r) => r.path === b.path && r.state === "sent");
    if (!mine || mine.sentAt !== b.sentAt) return fail(409, `${person.name} changed or took back what they sent. Look at it again.`, { changed: true });
    const decided = (state: "added" | "returned", reply: string): Promise<FileChange> =>
      requestsFile(env, person.id, requests.map((r) => (r === mine ? { ...r, state, reply, decidedAt: new Date().toISOString() } : r)));

    if (b.action === "return") {
      const reply = text(b.reply, clientLimits.note);
      if (!reply) return fail(422, "Write what should be different, so they know what to do.", { field: "reply" });
      await commitFiles(cfg, [await decided("returned", reply)], "Send a client's change back", fetchFn);
      return json(200, { ok: true });
    }
    if (b.action === "add") {
      const page = await readPage(cfg, mine.path, fetchFn);
      if (!page) return fail(404, `There's no page at ${mine.path} any more. Send it back with a note.`);
      const list = (v: unknown) => new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
      const [take, keep] = [list(b.take), list(b.keep)];
      const lines = reviewEdits(page, mine.edits);
      if (lines.some((l) => l.state === "conflict" && !take.has(l.id) && !keep.has(l.id))) return fail(409, "This page changed while you were looking. Look at it again.", { changed: true });
      const next = applyEdits(page, lines.filter((l) => l.state === "ready" || (l.state === "conflict" && take.has(l.id))));
      const changed = serialize(next) !== serialize(page);
      await commitFiles(
        cfg,
        [...(changed ? [{ path: pageFileFor(page.path), content: serialize(next) }] : []), await decided("added", "")],
        `${changed ? `Save page ${page.path} ("${page.title}") from the builder` : "Close a client's change"}\n\nWith changes from a client`,
        fetchFn,
      );
      return json(200, { ok: true, page: next });
    }
    return fail(400, "Nothing to do.");
  } catch (e) {
    return githubFailure(e);
  }
}
