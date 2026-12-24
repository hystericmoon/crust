// @vitest-environment happy-dom
/** F148: the small pictures in the Pages and Posts lists. */
import { defaultBlog, defaultTokens, type Page } from "@crust/blocks";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PageRow } from "../pages/store";
import { inTurn } from "./queue";
import { forgetThumbs, PageThumb, PostThumb, ThumbsProvider } from "./Thumb";

const store = vi.hoisted(() => ({ loadPage: vi.fn() }));
vi.mock("../pages/store", async (orig) => ({ ...(await orig<typeof import("../pages/store")>()), ...store }));

const page: Page = { path: "/about", title: "About us", description: "", puck: { root: { props: {} }, content: [{ type: "Heading", props: { id: "h", text: "Nine days" } }] } };
const row: PageRow = { path: "/about", title: "About us", lastEdited: "2026-12-01T10:00:00Z", localChanges: false, inRepo: true };
const preview = { site: { name: "Haho", baseUrl: "https://haho.test", language: "en" }, tokens: defaultTokens };

let seen: ((near: boolean) => void)[] = [];
beforeEach(() => {
  seen = [];
  forgetThumbs();
  store.loadPage.mockReset().mockResolvedValue({ value: page });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
      seen.push((near) => cb([{ isIntersecting: near }]));
    }
    observe() {}
    disconnect() {}
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const show = (r = row) =>
  render(
    <ThumbsProvider preview={preview} githubOn={false}>
      <PageThumb row={r} />
    </ThumbsProvider>,
  );
const come = () => act(async () => seen.at(-1)!(true));

describe("thumbs", () => {
  it("reads a page only when its row comes near, and draws it as it is published", async () => {
    show();
    await act(async () => seen[0]!(false));
    expect(store.loadPage).not.toHaveBeenCalled();
    await come();
    await waitFor(() => expect(document.querySelector("iframe")).toBeTruthy());
    expect(document.querySelector("iframe")!.getAttribute("srcdoc")).toContain("Nine days");
    // Nothing in it runs, and it is out of the way of the keyboard and screen readers.
    expect(document.querySelector("iframe")!.getAttribute("sandbox")).toBe("allow-same-origin");
    expect(document.querySelector("iframe")!.tabIndex).toBe(-1);
    expect(document.querySelector(".th")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("reads a page again only after it changed", async () => {
    for (const r of [row, row, { ...row, lastEdited: "2026-12-02T10:00:00Z" }]) {
      show(r);
      await come();
      await waitFor(() => expect(document.querySelector("iframe")).toBeTruthy());
      cleanup();
    }
    expect(store.loadPage).toHaveBeenCalledTimes(2);
  });

  it("keeps the plain sheet when a page can't be read", async () => {
    store.loadPage.mockRejectedValue(new Error("offline"));
    show();
    await come();
    expect(document.querySelector("iframe")).toBeNull();
    expect(document.querySelector(".th svg")).toBeTruthy();
  });

  it("shows a post's own photo when it has one", () => {
    render(<PostThumb blog={defaultBlog} row={{ slug: "a", title: "A", description: "", date: "2026-12-01", cover: "/media/a.jpg", coverAlt: "A", localChanges: false, inRepo: true }} />);
    expect(document.querySelector("img")!.getAttribute("src")).toBe("/media/a.jpg");
    expect(document.querySelector("img")!.getAttribute("alt")).toBe("");
  });

  it("runs at most three jobs at a time, also after one fails", async () => {
    let now = 0;
    let most = 0;
    const job = (fail: boolean) => async () => {
      most = Math.max(most, ++now);
      await new Promise((r) => setTimeout(r, 1));
      now--;
      if (fail) throw new Error("no");
    };
    await Promise.allSettled(Array.from({ length: 10 }, (_, i) => inTurn(job(i === 1))));
    expect(most).toBe(3);
    expect(now).toBe(0);
  });
});
