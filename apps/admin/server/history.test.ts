/** F140: a page's earlier versions, from the saves already kept (the desktop's site folder, or the repository). */
import { defaultTokens, type Page } from "@crust/blocks";
import { beforeEach, describe, expect, it } from "vitest";
import { handleDelete, handleDeleted, handleRename, handleRestore, handleSave, type Env } from "./api";
import { handleHistory, PAGE_SIZE, pageVersions, type Cursor, type PageVersion } from "./history";
import { LocalStore, memoryFolder } from "./local-store";

const ORIGIN = "http://crust.localhost";
const headers = { "Content-Type": "application/json", "X-Crust": "1", Origin: ORIGIN };
const noFetch: typeof fetch = async () => {
  throw new Error("A local site must not call the network.");
};
const page = (path: string, text: string): Page =>
  ({ path, title: text, description: "", puck: { root: { props: {} }, content: [{ type: "Heading", props: { id: "h", text, level: "h1", align: "left" } }] } }) as unknown as Page;

let store: LocalStore;
let env: Env;
type List = { versions: PageVersion[]; live: string | null; next: Cursor | null };
const post = async (handler: typeof handleSave, body: unknown) => {
  const res = await handler(new Request(`${ORIGIN}/api/x`, { method: "POST", headers, body: JSON.stringify(body) }), env, noFetch);
  expect(res.status).toBe(200);
};
const save = (p: Page) => post(handleSave, { kind: "page", page: p });
const history = (query: string) => handleHistory(new Request(`${ORIGIN}/api/history?${query}`), env, noFetch);
const list = async (path: string) => (await (await history(`path=${path}`)).json()) as List;
const titleAt = async (path: string, v: PageVersion) => ((await (await history(`path=${path}&version=${v.id}&at=${v.at}`)).json()) as { page: Page }).page;

beforeEach(async () => {
  let n = 0;
  store = new LocalStore(memoryFolder({ "content/site.json": JSON.stringify({ name: "Bakery", baseUrl: "https://example.pages.dev", language: "en", tokens: defaultTokens }), "content/pages/index.json": JSON.stringify(page("/", "Home")) }), undefined, () => new Date(Date.UTC(2026, 9, 31, 10, n++)));
  await store.init();
  env = { store, localUser: "Hosni" };
});

describe("history: the saves of a page", () => {
  it("lists only that page's saves, newest first, and reads the page at each", async () => {
    await save(page("/menu", "One"));
    await save(page("/", "Home again"));
    await save(page("/menu", "Two"));
    const { versions, next, live } = await list("/menu");
    expect(versions).toHaveLength(2);
    expect(next).toBeNull();
    expect(live).toBeNull();
    expect((await titleAt("/menu", versions[0]!)).title).toBe("Two");
    expect((await titleAt("/menu", versions[1]!)).title).toBe("One");
    expect(Date.parse(versions[0]!.date)).toBeGreaterThan(Date.parse(versions[1]!.date));
  });

  it("follows a page back through a new address, and gives it today's", async () => {
    await save(page("/menu", "One"));
    await post(handleRename, { from: "/menu", to: "/food" });
    await save(page("/food", "Two"));
    const { versions } = await list("/food");
    expect(versions.map((v) => v.at)).toEqual(["/food", "/food", "/menu"]);
    const first = await titleAt("/food", versions[2]!);
    expect([first.title, first.path]).toEqual(["One", "/food"]);
  });

  it("stops at a page deleted for good, and goes on past one that was restored", async () => {
    await save(page("/menu", "Old"));
    await post(handleDelete, { path: "/menu" });
    const { pages } = (await (await handleDeleted(new Request(`${ORIGIN}/api/deleted`), env, noFetch)).json()) as { pages: { commit: string }[] };
    await post(handleRestore, { path: "/menu", commit: pages[0]!.commit });
    expect((await list("/menu")).versions).toHaveLength(2);
    await post(handleDelete, { path: "/menu" });
    await save(page("/menu", "Another page"));
    expect((await list("/menu")).versions).toHaveLength(1);
  });

  it("gives long histories in parts that join up, across a new address too", async () => {
    await save(page("/menu", "1"));
    await save(page("/menu", "2"));
    await post(handleRename, { from: "/menu", to: "/food" });
    await save(page("/food", "3"));
    const all = (await pageVersions(store, { at: "/food" }, noFetch)).versions;
    for (const size of [1, 2, 3]) {
      const got: PageVersion[] = [];
      let cursor: Cursor | null = { at: "/food" } as Cursor;
      while (cursor) {
        const part = await pageVersions(store, cursor, noFetch, size);
        got.push(...part.versions);
        cursor = part.next;
      }
      expect(got).toEqual(all);
    }
    expect(all).toHaveLength(4);
  });

  it("says which save is live", async () => {
    await save(page("/menu", "One"));
    await store.markPublished();
    await save(page("/menu", "Two"));
    const { versions, live } = await list("/menu");
    expect(live).toBe(versions[1]!.id);
  });

  it("refuses what isn't a page or a version, and says when one isn't there", async () => {
    expect((await history("path=../secret")).status).toBe(400);
    expect((await history("path=/&version=main")).status).toBe(400);
    expect((await history("path=/&from=x;y&at=/")).status).toBe(400);
    expect((await history(`path=/&version=${"0".repeat(40)}`)).status).toBe(404);
  });
});

describe("history: from the repository", () => {
  it("asks once for the list, and reads older saves from where it stopped", async () => {
    const asked: string[] = [];
    const commit = (n: number) => ({ sha: n.toString(16).padStart(40, "0"), parents: [{ sha: (n + 1).toString(16).padStart(40, "0") }], commit: { message: "Save page / from the builder", committer: { date: "2026-12-01T10:00:00Z" } } });
    const fake = (async (url: string) => {
      asked.push(url);
      return new Response(JSON.stringify(Array.from({ length: PAGE_SIZE + 1 }, (_, i) => commit(i + 1))));
    }) as unknown as typeof fetch;
    const { versions, next } = await pageVersions({ token: "t", repo: "o/r", branch: "main" } as never, { at: "/" }, fake);
    expect(asked).toHaveLength(1);
    expect(asked[0]).toContain("sha=main");
    expect(versions).toHaveLength(PAGE_SIZE);
    expect(next).toEqual({ from: commit(PAGE_SIZE + 1).sha, at: "/" });
    await pageVersions({ token: "t", repo: "o/r", branch: "main" } as never, next!, fake);
    expect(asked[1]).toContain(`sha=${next!.from}`);
  });
});
