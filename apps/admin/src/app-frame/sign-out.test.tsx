// @vitest-environment happy-dom
/** F118: Sign out is reachable from every screen on the web: in the menu, and on a phone at the end of Settings. F146: the editor has no menu; Back leads to it. Never in the desktop app. */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openSettings } from "../design/harness.test-helper";
import { setDesktopContent } from "../desktop/content";
import { SIGN_OUT_URL } from "../sign-out";
import { SiteNav } from "./SiteNav";

vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

afterEach(() => {
  cleanup();
  setDesktopContent(null);
  localStorage.clear();
});

const signOuts = () => screen.queryAllByRole("link", { name: "Sign out", hidden: true });

describe("F118 sign-out is everywhere", () => {
  it("is not in the desktop app", () => {
    setDesktopContent({ site: {}, pages: [], posts: [], folder: "/x", siteId: "x" } as never);
    render(<SiteNav desktop />);
    openSettings();
    expect(signOuts()).toHaveLength(0);
  });

  it("is in the menu, and at the end of Settings for phones", () => {
    render(<SiteNav />);
    expect(signOuts().map((a) => a.getAttribute("href"))).toEqual([SIGN_OUT_URL]);
    cleanup();
    openSettings();
    expect(signOuts().map((a) => a.getAttribute("href"))).toEqual([SIGN_OUT_URL]);
    expect(screen.queryByRole("link", { name: "All sites" })).toBeNull();
  });
});
