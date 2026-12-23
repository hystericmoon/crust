/** F141 client mode on the server: who gets in, what a client may save, and that nothing about them can be read in the files. */
import { defaultTokens, richParagraphs, type Page, type RichText } from "@crust/blocks";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { clearAccessKeyCache } from "./access";
import * as api from "./api";
import type { Env } from "./api";
import { handleClient, handlePeople } from "./client";
import { handleDesigns } from "./designs";
import { fromBase64, toBase64 } from "./github";
import { handleHistory } from "./history";
import { handleMedia, handleMediaFile } from "./media";
import { PEOPLE_FILE, seal, unseal } from "./people";
import { handlePosts } from "./posts";
import { handleSections } from "./sections";
import { handleTemplate } from "./template";
import type { ClientEdit } from "../src/client/edits";

const TEAM = "team.cloudflareaccess.com";
const ORIGIN = "https://admin.example";
const OWNER = "owner@example.com";
const ROSA = "rosa@bakery.example";
const env: Env = { GITHUB_TOKEN: "t", GITHUB_REPO: "o/r", ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: "aud", OWNER_EMAIL: `Second@example.com, ${OWNER}`, PEOPLE_KEY: "a long password of my own" };

let keys: CryptoKeyPair;
let jwk: JsonWebKey;
const b64url = (s: string) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function token(email: string) {
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64url(JSON.stringify({ alg: "RS256", kid: "k" }))}.${b64url(JSON.stringify({ iss: `https://${TEAM}`, aud: ["aud"], email, exp: now + 600, iat: now }))}`;
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", keys.privateKey, new TextEncoder().encode(body)));
  return `${body}.${b64url(String.fromCharCode(...sig))}`;
}

// A small GitHub: files, multi-file commits, and the last publish.
let files: Map<string, string>;
let messages: string[];
let trees: Map<string, { path: string; content?: string; sha?: null }[]>;
let commits: Map<string, { message: string; tree: string }>;
let publishedAt: string | null;
let n = 0;
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const github: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  if (url.host === TEAM) return reply(200, { keys: [jwk] });
  const path = decodeURIComponent(url.pathname.replace("/repos/o/r/", ""));
  const body = init?.body ? JSON.parse(String(init.body)) : null;
  if (path.startsWith("contents/")) {
    const file = path.slice(9);
    if (init?.method === "PUT") {
      files.set(file, fromBase64(body.content));
      messages.push(body.message);
      return reply(200, { commit: { sha: `c${++n}`, html_url: "" } });
    }
    if (files.has(file)) return reply(200, { sha: "s", content: toBase64(files.get(file)!) });
    const list = [...files.keys()].filter((f) => f.startsWith(`${file}/`));
    return list.length ? reply(200, list.map((f) => ({ type: "file", name: f.split("/").pop(), path: f, sha: "s" }))) : reply(404, {});
  }
  if (path === "git/ref/heads/main") return reply(200, { object: { sha: "head" } });
  if (path.startsWith("git/commits/")) return reply(200, { tree: { sha: "base" } });
  if (path === "git/blobs") return reply(201, { sha: `b${++n}` });
  if (path === "git/trees") {
    trees.set(`t${++n}`, body.tree);
    return reply(201, { sha: `t${n}` });
  }
  if (path === "git/commits") {
    commits.set(`c${++n}`, body);
    return reply(201, { sha: `c${n}`, html_url: "" });
  }
  if (path === "git/refs/heads/main") {
    const c = commits.get(body.sha)!;
    for (const e of trees.get(c.tree)!) {
      if (e.sha === null) files.delete(e.path);
      else files.set(e.path, e.content ?? "(photo)");
    }
    messages.push(c.message);
    return reply(200, {});
  }
  if (path.endsWith("/runs")) return reply(200, { workflow_runs: publishedAt ? [{ id: 1, head_sha: "x", created_at: publishedAt, html_url: "" }] : [] });
  return reply(404, {});
};

type Handler = (request: Request, env: Env, fetchFn: typeof fetch) => Promise<Response>;
type Answer = { status: number } & Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
async function ask(who: string, handler: Handler, query = "", body?: unknown, e = env): Promise<Answer> {
  const res = await handler(
    new Request(`${ORIGIN}/api/x${query}`, {
      method: body ? "POST" : "GET",
      headers: { "Cf-Access-Jwt-Assertion": await token(who), ...(body ? { "Content-Type": "application/json", "X-Crust": "1", Origin: ORIGIN } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }),
    e,
    github,
  );
  return { status: res.status, ...((await res.json().catch(() => ({}))) as object) };
}

const block = (type: string, props: Record<string, unknown>) => ({ type, props });
const page = (path: string, title: string): Page =>
  ({
    path,
    title,
    description: "",
    puck: {
      root: { props: {} },
      content: [
        block("Section", {
          id: "s",
          content: [
            block("Heading", { id: "h", text: "Bread", level: "h1", align: "left" }),
            block("Text", { id: "t", text: { rich: 1, blocks: [{ type: "p", children: [{ text: "Baked " }, { text: "daily", href: "/menu" }] }] } }),
            block("Button", { id: "b", label: "Order", href: "/menu" }),
            block("Table", { id: "hours", caption: "Hours", rows: [["Day", "Open"], ["", ""], ["Mon", "8 to 4"], ["Tue", ""]] }),
            block("Image", { id: "i", src: "/media/loaf.jpg", alt: "A loaf", caption: "" }),
          ],
        }),
      ],
    },
  }) as unknown as Page;
const pageNow = (path = "index") => JSON.parse(files.get(`content/pages/${path}.json`)!) as Page;
const edit = (id: string, was: ClientEdit["was"], now: ClientEdit["now"]): ClientEdit => ({ id, was, now });
const send = (edits: unknown, more: object = {}, who = ROSA) => ask(who, handleClient, "", { action: "send", path: "/", edits, note: "", ...more });

let rosa: string;
beforeAll(async () => {
  keys = (await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  jwk = { ...(await crypto.subtle.exportKey("jwk", keys.publicKey)), kid: "k" } as JsonWebKey;
});
beforeEach(async () => {
  clearAccessKeyCache();
  api.forgetClientsSeen();
  files = new Map([
    ["content/site.json", JSON.stringify({ name: "Bakery", baseUrl: "https://b.example", language: "en", tokens: defaultTokens })],
    ["content/pages/index.json", JSON.stringify(page("/", "Home"))],
    ["content/pages/menu.json", JSON.stringify(page("/menu", "Menu"))],
    ["content/pages/about.json", JSON.stringify(page("/about", "About"))],
  ]);
  messages = [];
  trees = new Map();
  commits = new Map();
  publishedAt = null;
  const invited = await ask(OWNER, handlePeople, "", { action: "invite", person: { name: "Rosa", email: "Rosa@Bakery.example ", pages: ["/", "/menu"] } });
  expect(invited.status).toBe(200);
  rosa = invited.people[0].id;
});

describe("client mode: who gets in", () => {
  it("knows the owner, the client, and turns away anyone else who can sign in", async () => {
    expect(await ask(OWNER, api.handleStatus)).toEqual({ status: 200, ok: true, configured: true, email: OWNER });
    expect((await ask("SECOND@example.com", api.handlePages)).status).toBe(200);
    expect((await ask(ROSA, api.handleStatus)).client).toEqual({ id: rosa, name: "Rosa" });
    const other = await ask("someone@else.example", api.handleStatus);
    expect([other.status, other.notInvited]).toEqual([403, true]);
    expect((await ask("someone@else.example", handleClient)).status).toBe(403);
  });

  it("closes every other endpoint to a client, whatever they send", async () => {
    const before = new Map(files);
    const closed: [string, Handler, unknown?][] = [
      ["save", api.handleSave, { kind: "page", page: page("/", "Mine now") }],
      ["save site", api.handleSave, { kind: "site", site: {} }],
      ["publish", api.handlePublish, {}],
      ["publish state", api.handlePublish],
      ["pages", api.handlePages],
      ["page", api.handlePage],
      ["changes", api.handleChanges],
      ["deleted", api.handleDeleted],
      ["delete", api.handleDelete, { path: "/menu" }],
      ["rename", api.handleRename, { from: "/menu", to: "/food" }],
      ["restore", api.handleRestore, { path: "/x", commit: "abcdef1" }],
      ["layouts", api.handleLayouts, { action: "save" }],
      ["links", api.handleLinks],
      ["designs", handleDesigns, { action: "save" }],
      ["history", handleHistory],
      ["posts", handlePosts, { action: "save" }],
      ["sections", handleSections, { action: "save" }],
      ["template", handleTemplate, { action: "apply" }],
      ["people", handlePeople],
      ["invite", handlePeople, { action: "invite", person: { name: "X", email: "x@example.com", pages: "all" } }],
      ["photo details", handleMedia, { action: "details", file: "loaf.jpg", alt: "", focus: null }],
      ["photo delete", handleMedia, { action: "delete", file: "loaf.jpg" }],
    ];
    for (const [name, handler, body] of closed) expect([name, (await ask(ROSA, handler, "?path=/", body)).status]).toEqual([name, 403]);
    expect(files).toEqual(before);
  });

  it("lets a client see the photos and add one, without saying where photos are used", async () => {
    const list = await ask(ROSA, handleMedia);
    expect([list.status, list.usage]).toEqual([200, {}]);
    expect((await ask(ROSA, (r, e, f) => handleMediaFile(r, e, "loaf.jpg", f))).status).toBe(404);
    // A 1 by 1 PNG.
    const data = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    expect((await ask(ROSA, handleMedia, "", { action: "upload", name: "bun.png", data, alt: "A bun" })).item.file).toBe("bun.png");
    expect(messages.at(-1)).toContain("a client");
  });

  it("shuts everyone out, rather than making a client the owner, when the owner's setting is gone", async () => {
    const lost = { ...env, OWNER_EMAIL: undefined };
    expect((await ask(ROSA, api.handleSave, "", { kind: "page", page: page("/", "Mine") }, lost)).status).toBe(503);
    expect((await ask(ROSA, api.handlePages, "", undefined, { ...lost, PEOPLE_KEY: undefined })).status).toBe(503);
    // A site that never used client mode works as before.
    files.delete(PEOPLE_FILE);
    api.forgetClientsSeen();
    expect((await ask(OWNER, api.handlePages, "", undefined, { ...lost, PEOPLE_KEY: undefined })).status).toBe(200);
  });

  it("keeps the owner in, and clients out, when the list can't be opened", async () => {
    const wrong = { ...env, PEOPLE_KEY: "another long password here" };
    expect((await ask(OWNER, api.handlePages, "", undefined, wrong)).status).toBe(200);
    expect((await ask(ROSA, handleClient, "", undefined, wrong)).status).toBe(500);
    expect((await ask(OWNER, handlePeople, "", undefined, wrong)).error).toContain("PEOPLE_KEY");
  });
});

describe("client mode: what a client may change", () => {
  it("shows only their pages, and gives one with what it needs to be drawn", async () => {
    const mine = await ask(ROSA, handleClient);
    expect(mine.pages).toEqual([{ path: "/", title: "Home", state: null }, { path: "/menu", title: "Menu", state: null }]);
    const one = await ask(ROSA, handleClient, "?path=/menu");
    expect([one.page.title, one.site.name, one.request]).toEqual(["Menu", "Bakery", null]);
    expect((await ask(ROSA, handleClient, "?path=/about")).status).toBe(403);
    expect((await ask(ROSA, handleClient, "?path=../secret")).status).toBe(400);
    expect((await send([edit("h:text", "Bread", "Cake")], { path: "/about" })).status).toBe(403);
  });

  it("refuses the design, links and odd values, and keeps nothing of them", async () => {
    const rich = (href: string): RichText => ({ rich: 1, blocks: [{ type: "p", children: [{ text: "Look", href }] }] });
    const refused: [string, unknown][] = [
      ["level", [edit("h:level", "h1", "h2")]],
      ["button", [edit("b:label", "Order", "Buy")]],
      ["button link", [edit("b:href", "/menu", "https://evil.example")]],
      ["section", [edit("s:style", "", "dark")]],
      ["another block", [edit("nope:text", "", "x")]],
      ["new link in words", [edit("t:text", richParagraphs("x"), rich("https://evil.example"))]],
      ["script link", [edit("t:text", richParagraphs("x"), rich("javascript:alert(1)"))]],
      ["words that aren't rich text", [edit("t:text", "", "plain")]],
      ["object for a heading", [{ id: "h:text", was: "Bread", now: { rich: 1, blocks: [] } }]],
      ["photo elsewhere", [edit("i:src", "/media/loaf.jpg", "https://evil.example/a.jpg")]],
      ["photo path", [edit("i:src", "/media/loaf.jpg", "/media/../x.jpg")]],
      ["cell outside the table", [edit("hours:rows:9:0", "", "x")]],
      ["empty row", [edit("hours:rows:1:0", "", "x")]],
      ["too long", [edit("h:text", "Bread", "x".repeat(2_001))]],
      ["twice", [edit("h:text", "Bread", "A"), edit("h:text", "Bread", "B")]],
      ["one good, one bad", [edit("h:text", "Bread", "Cake"), edit("b:label", "Order", "Buy")]],
      ["not a list", { h: 1 }],
      ["nothing", []],
      ["no difference", [edit("h:text", "Bread", "Bread")]],
    ];
    const before = new Map(files);
    for (const [name, edits] of refused) expect([name, (await send(edits)).status]).toEqual([name, 422]);
    expect(files).toEqual(before);
  });

  it("keeps what was sent apart from the page, and unreadable", async () => {
    const sent = await send([edit("h:text", "Bread", "Rosa's bread"), edit("hours:rows:2:1", "8 to 4", "9 to 5")], { note: "Can the button be red?" });
    expect(sent.request.state).toBe("sent");
    expect(pageNow()).toEqual(page("/", "Home"));
    const kept = [...files].filter(([f]) => f.startsWith("content/clients/"));
    expect(kept).toHaveLength(2);
    for (const secret of [/rosa/i, /bakery\.example/i, /9 to 5/, /red/]) {
      for (const [, text] of kept) expect(text).not.toMatch(secret);
      expect(messages.join("\n")).not.toMatch(secret);
    }
    expect((await ask(ROSA, handleClient)).pages[0].state).toBe("sent");
    expect((await ask(ROSA, handleClient, "?path=/")).request.note).toBe("Can the button be red?");
  });

  it("can't swap one sealed file for another", async () => {
    const sealed = await seal(env, PEOPLE_FILE, { people: [] });
    expect(await unseal(env, PEOPLE_FILE, sealed)).toEqual({ people: [] });
    await expect(unseal(env, "content/clients/x.json", sealed)).rejects.toThrow("can't be opened");
  });

  it("takes back what is waiting, and only that", async () => {
    await send([edit("h:text", "Bread", "Cake")]);
    expect((await ask(ROSA, handleClient, "", { action: "takeBack", path: "/" })).status).toBe(200);
    expect((await ask(OWNER, handlePeople)).requests).toEqual([]);
    expect((await ask(ROSA, handleClient, "", { action: "takeBack", path: "/" })).status).toBe(409);
  });

  it("sends a note on its own: that is how to ask for a locked part", async () => {
    expect((await send([], { note: "Please make the button red" })).status).toBe(200);
  });
});

describe("client mode: the owner decides", () => {
  const waiting = async () => (await ask(OWNER, handlePeople)).requests[0];
  const decide = async (body: object) => {
    const r = await waiting();
    return ask(OWNER, handlePeople, "", { id: rosa, path: r.path, sentAt: r.sentAt, ...body });
  };

  it("adds the words, a cell and a photo to the page in one save, then says when it is live", async () => {
    await send([edit("h:text", "Bread", "Cake"), edit("hours:rows:2:1", "8 to 4", "9 to 5"), edit("hours:rows:3:1", "", "Closed"), edit("i:src", "/media/loaf.jpg", "/media/bun.png"), edit("i:alt", "A loaf", "A bun")]);
    const saves = messages.length;
    const added = await decide({ action: "add" });
    expect(added.status).toBe(200);
    expect(messages).toHaveLength(saves + 1);
    const inside = (pageNow().puck.content[0] as unknown as { props: { content: { props: Record<string, unknown> }[] } }).props.content.map((b) => b.props);
    expect(inside[0]!.text).toBe("Cake");
    expect(inside[3]!.rows).toEqual([["Day", "Open"], ["", ""], ["Mon", "9 to 5"], ["Tue", "Closed"]]);
    expect([inside[4]!.src, inside[4]!.alt]).toEqual(["/media/bun.png", "A bun"]);
    expect((await ask(ROSA, handleClient)).pages[0].state).toBe("added");
    publishedAt = "2020-01-01T00:00:00Z";
    expect((await ask(ROSA, handleClient)).pages[0].state).toBe("added");
    publishedAt = new Date(Date.now() + 1000).toISOString();
    expect((await ask(ROSA, handleClient)).pages[0].state).toBe("live");
  });

  it("asks who wins when both changed the same part, and keeps the owner's other work", async () => {
    await send([edit("h:text", "Bread", "Rosa's"), edit("hours:caption", "Hours", "Open")]);
    const mine = page("/", "Home");
    const inside = (mine.puck.content[0] as unknown as { props: { content: { props: Record<string, unknown> }[] } }).props.content;
    inside[0]!.props.text = "Owner's";
    inside[2]!.props.label = "Buy";
    await ask(OWNER, api.handleSave, "", { kind: "page", page: mine });
    const stopped = await decide({ action: "add" });
    expect([stopped.status, stopped.changed]).toEqual([409, true]);
    expect((await decide({ action: "add", keep: ["h:text"] })).status).toBe(200);
    const now = (pageNow().puck.content[0] as unknown as { props: { content: { props: Record<string, unknown> }[] } }).props.content;
    expect([now[0]!.props.text, now[2]!.props.label, now[3]!.props.caption]).toEqual(["Owner's", "Buy", "Open"]);
  });

  it("sends back with a note, and only what the owner looked at", async () => {
    await send([edit("h:text", "Bread", "Cake")]);
    expect((await decide({ action: "return", reply: " " })).status).toBe(422);
    const old = await waiting();
    await new Promise((r) => setTimeout(r, 5));
    await send([edit("h:text", "Bread", "Cakes")]);
    expect((await ask(OWNER, handlePeople, "", { action: "add", id: rosa, path: "/", sentAt: old.sentAt })).status).toBe(409);
    expect((await decide({ action: "return", reply: "Shorter, please" })).status).toBe(200);
    expect((await ask(ROSA, handleClient, "?path=/")).request).toMatchObject({ state: "returned", reply: "Shorter, please", edits: [{ now: "Cakes" }] });
  });

  it("follows a page to its new address", async () => {
    await send([edit("h:text", "Bread", "Cake")], { path: "/menu" });
    expect((await ask(OWNER, api.handleRename, "", { from: "/menu", to: "/food" })).status).toBe(200);
    expect((await ask(ROSA, handleClient)).pages.map((p: { path: string; state: string }) => [p.path, p.state])).toEqual([["/", null], ["/food", "sent"]]);
    expect((await decide({ action: "add" })).status).toBe(200);
  });

  it("checks who is invited, changes their pages, and removes them with what they sent", async () => {
    const invite = (person: object) => ask(OWNER, handlePeople, "", { action: "invite", person: { name: "Ann", email: "ann@example.com", pages: ["/"], ...person } });
    expect((await invite({ email: OWNER })).field).toBe("email");
    expect((await invite({ email: ROSA })).field).toBe("email");
    expect((await invite({ email: "a@b.com,c@d.com" })).field).toBe("email");
    expect((await invite({ name: " " })).field).toBe("name");
    expect((await invite({ pages: [] })).field).toBe("pages");
    expect((await ask(OWNER, handlePeople, "", { action: "update", id: rosa, person: { name: "Rosa", email: ROSA, pages: "all" } })).status).toBe(200);
    expect((await ask(ROSA, handleClient)).pages).toHaveLength(3);
    await send([edit("h:text", "Bread", "Cake")]);
    expect((await ask(OWNER, handlePeople, "", { action: "remove", id: rosa })).people).toEqual([]);
    expect([...files.keys()].filter((f) => f.startsWith("content/clients/"))).toEqual([PEOPLE_FILE]);
    expect((await ask(ROSA, handleClient)).status).toBe(403);
  });

  it("says what still needs setting up before anyone can be invited", async () => {
    const plain = { ...env, OWNER_EMAIL: undefined, PEOPLE_KEY: undefined };
    files.delete(PEOPLE_FILE);
    const list = await ask(OWNER, handlePeople, "", undefined, plain);
    expect([list.available, list.missing]).toEqual([true, ["OWNER_EMAIL", "PEOPLE_KEY"]]);
    expect((await ask(OWNER, handlePeople, "", { action: "invite", person: {} }, plain)).status).toBe(503);
    expect((await ask(OWNER, handlePeople, "", undefined, { ...env, PEOPLE_KEY: "short" })).missing).toEqual(["PEOPLE_KEY"]);
  });
});
