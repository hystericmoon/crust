/**
 * F140: a page's earlier versions. Every save is already a commit (on GitHub, or in the desktop app's site folder), so
 * nothing new is stored: this lists the saves of one page and reads the page as it was at one of them.
 */
import type { Page } from "@crust/blocks/content";
import { fail, gate, githubFailure, json, PUBLISH_WORKFLOW, repoFor, type Env } from "./api";
import { isValidPagePath, pageFileFor } from "./content";
import { lastSuccessfulRun, readFile, recentCommits } from "./github";
import type { Repo } from "./store";

export interface PageVersion {
  id: string;
  /** The page's address at the time: a rename keeps its history. */
  at: string;
  date: string;
  parent: string | null;
}
export interface Cursor {
  from: string;
  at: string;
}

/** Saves listed at a time. */
export const PAGE_SIZE = 60;
const RENAMED = /^Rename page (\S+) to (\S+) from the builder$/;
const DELETED = /^Delete page (\S+) from the builder$/;
const RESTORED = /^Restore page (\S+) /;
const isCommit = (v: string | null): v is string => v !== null && /^[0-9a-f]{7,40}$/i.test(v);

/** The page's saves, newest first, followed back through renames. A page deleted for good is not this page's past. */
export async function pageVersions(cfg: Repo, start: { at: string; from?: string }, fetchFn: typeof fetch, size = PAGE_SIZE): Promise<{ versions: PageVersion[]; next: Cursor | null }> {
  const versions: PageVersion[] = [];
  let { at, from } = start;
  // A list that goes on from a deletion only does so because the page was restored after it.
  let restored = from !== undefined;
  for (;;) {
    const commits = await recentCommits(cfg, pageFileFor(at), fetchFn, size - versions.length + 1, from);
    let renamedFrom: string | null = null;
    for (const c of commits) {
      const first = c.message.split("\n")[0]!;
      if (DELETED.exec(first)?.[1] === at) {
        if (!restored) return { versions, next: null };
        restored = false;
        continue;
      }
      if (versions.length === size) return { versions, next: { from: c.sha, at } };
      versions.push({ id: c.sha, at, date: c.date, parent: c.parent });
      restored = RESTORED.exec(first)?.[1] === at;
      const renamed = RENAMED.exec(first);
      if (renamed?.[2] === at && c.parent && isValidPagePath(renamed[1])) {
        renamedFrom = renamed[1];
        from = c.parent;
        break;
      }
    }
    if (renamedFrom === null) return { versions, next: null };
    at = renamedFrom;
    if (versions.length === size) return { versions, next: { from: from!, at } };
  }
}

/** The save visitors see now, or null (never published, or not known). */
async function liveVersion(cfg: Repo, path: string, fetchFn: typeof fetch): Promise<string | null> {
  try {
    const last = await lastSuccessfulRun(cfg, PUBLISH_WORKFLOW, fetchFn);
    return last ? ((await recentCommits(cfg, pageFileFor(path), fetchFn, 1, last.sha))[0]?.sha ?? null) : null;
  } catch {
    // Only the "Live" tag is missing then; the versions still show.
    return null;
  }
}

/**
 * GET /api/history?path=/about                      the page's saves, newest first
 *     …&from=<version>&at=<address then>            older ones, from a `next`
 *     …&version=<version>&at=<address then>         the page as it was at one save
 */
export async function handleHistory(request: Request, env: Env, fetchFn: typeof fetch = fetch): Promise<Response> {
  const user = await gate(request, env, fetchFn, false);
  if (user instanceof Response) return user;
  const query = new URL(request.url).searchParams;
  const path = query.get("path");
  const at = query.get("at") ?? path;
  const [version, from] = [query.get("version"), query.get("from")];
  if (!isValidPagePath(path) || !isValidPagePath(at)) return fail(400, "That isn't a valid page address.");
  if ((version !== null && !isCommit(version)) || (from !== null && !isCommit(from))) return fail(400, "That isn't a version of this page.");
  const cfg = repoFor(env);
  try {
    if (version !== null) {
      const text = await readFile(cfg, pageFileFor(at), fetchFn, version);
      if (text === null) return fail(404, "That version of the page isn't there.");
      let page: Page | null = null;
      try {
        page = JSON.parse(text) as Page;
      } catch {
        // Said below.
      }
      if (!Array.isArray(page?.puck?.content)) return fail(422, "That version of the page can't be read.");
      return json(200, { ok: true, page: { ...page, path } });
    }
    const [list, live] = await Promise.all([pageVersions(cfg, { at, from: from ?? undefined }, fetchFn), from === null ? liveVersion(cfg, path, fetchFn) : null]);
    return json(200, { ok: true, ...list, live });
  } catch (e) {
    return githubFailure(e);
  }
}
