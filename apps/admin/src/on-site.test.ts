// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Page } from "@crust/blocks";
import { getPage, saveContent } from "./api-client";
import { getLocalDraft, loadPage, removeLocalDraft, saveLocalDraft } from "./pages/store";

const page = (title = "Prices") => ({ path: "/prices", title, description: "", puck: { root: { props: {} }, content: [] } }) as unknown as Page;
const answer = (status: number, body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const save = async (status = 200) => {
  const fetchMock = answer(status, status === 200 ? { ok: true, path: "p", commit: "c", url: "u" } : { ok: false, error: "gone" });
  vi.stubGlobal("fetch", fetchMock);
  await saveContent({ kind: "page", page: page() });
  return JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).existing;
};
const missing = () => vi.stubGlobal("fetch", answer(404, { ok: false, error: "no page" }));

beforeEach(() => {
  localStorage.clear();
  removeLocalDraft("/prices");
});
afterEach(() => vi.unstubAllGlobals());

describe("a page deleted on another device", () => {
  it("is new on its first save, and existing from then on", async () => {
    expect(await save()).toBeUndefined();
    expect(await save()).toBe(true);
    expect(await save(410)).toBe(true); // still not made anew after the refusal
  });

  it("frees the address once it has been looked up and isn't there", async () => {
    await save();
    missing();
    await getPage("/prices");
    expect(await save()).toBeUndefined();
  });

  it("asks after a reload instead of saving it back as new", async () => {
    saveLocalDraft(page(), true);
    saveLocalDraft(page("Changed"), false);
    expect(getLocalDraft("/prices")?.onSite).toBe(true);
    missing();
    expect(await loadPage("/prices", true)).toMatchObject({ unsaved: "changed" });
  });

  it("leaves a really new page alone", async () => {
    saveLocalDraft(page(), false);
    missing();
    expect(await loadPage("/prices", true)).toMatchObject({ unsaved: "new" });
  });
});
