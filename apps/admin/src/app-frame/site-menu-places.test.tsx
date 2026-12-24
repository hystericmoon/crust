// @vitest-environment happy-dom
/** F110: the site menu. Your site is one list; each place opens in the sidebar under a path with a way back. */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { railPlugins } from "./rail";

vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const site = (extra: Partial<Parameters<typeof railPlugins>[0]> = {}) => {
  const plugins = railPlugins({ pages: () => [{ path: "/", title: "Home" }], hrefFor: (p) => `#/edit?path=${p}`, ...extra });
  const Render = plugins.find((p) => p.name === "your-site")!.render!;
  render(<Render />);
};
const open = (name: string) => fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${name}`) }));

describe("F110 Your site", () => {
  it("lists every place in one order, each with a line saying what it holds", () => {
    site();
    const rows = screen.getAllByRole("button");
    expect(rows.map((b) => b.querySelector("strong")?.textContent)).toEqual([
      "Pages", "Blog", "Photos", "Help",
    ]);
    for (const row of rows) expect(row.querySelector("small")?.textContent?.length).toBeGreaterThan(5);
  });

  it("opens a place under a path (Your site › the place) whose first step goes back", () => {
    site();
    open("Photos");
    const path = screen.getByRole("navigation", { name: "Path" });
    expect(within(path).getByText("Photos").getAttribute("aria-current")).toBe("location");
    fireEvent.click(within(path).getByRole("button", { name: "Back to Your site" }));
    expect(screen.queryByRole("navigation", { name: "Path" })).toBeNull();
    expect(screen.getByRole("button", { name: /^Help/ })).toBeTruthy();
  });

  it("keeps keyboard focus: on the place's heading when it opens, on the row you came from when you go back", () => {
    site();
    open("Blog");
    expect(document.activeElement?.textContent).toBe("Blog");
    expect(document.activeElement?.tagName).toBe("H2");
    fireEvent.click(screen.getByRole("button", { name: "Back to Your site" }));
    expect(document.activeElement?.getAttribute("data-place")).toBe("blog");
  });

  it("the post editor still has no Pages place", () => {
    site({ hidePages: true });
    expect(screen.queryByRole("button", { name: /^Pages/ })).toBeNull();
    expect(screen.getByRole("button", { name: /^Blog/ })).toBeTruthy();
  });
});
