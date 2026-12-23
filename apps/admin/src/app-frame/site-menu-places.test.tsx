// @vitest-environment happy-dom
/** F110: the site menu. Your site is one list; each place opens in the sidebar under a path with a way back. */
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LinkedSectionsProvider } from "../linked/store";
import { railPlugins } from "./rail";
import { PageDesignsPanel, SharedSectionsPanel } from "./site-places";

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
      "Pages", "Blog", "Photos", "Header and menu", "Footer", "Shared sections", "Page designs", "Styles", "People", "Site settings", "Help",
    ]);
    for (const row of rows) expect(row.querySelector("small")?.textContent?.length).toBeGreaterThan(5);
  });

  it("opens a place under a path (Your site › the place) whose first step goes back", () => {
    site();
    open("Footer");
    const path = screen.getByRole("navigation", { name: "Path" });
    expect(within(path).getByText("Footer").getAttribute("aria-current")).toBe("location");
    fireEvent.click(within(path).getByRole("button", { name: "Back to Your site" }));
    expect(screen.queryByRole("navigation", { name: "Path" })).toBeNull();
    expect(screen.getByRole("button", { name: /^Shared sections/ })).toBeTruthy();
  });

  it("keeps keyboard focus: on the place's heading when it opens, on the row you came from when you go back", () => {
    site();
    open("Blog");
    expect(document.activeElement?.textContent).toBe("Blog");
    expect(document.activeElement?.tagName).toBe("H2");
    fireEvent.click(screen.getByRole("button", { name: "Back to Your site" }));
    expect(document.activeElement?.getAttribute("data-place")).toBe("blog");
  });

  it("says Styles, not Look, in the post editor's fallback panel", () => {
    site({ hidePages: true });
    open("Styles");
    expect(screen.getByRole("heading", { name: "Styles" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Look" })).toBeNull();
  });

  it("draws Header and menu and Footer with the builder's own panel, and links to Site settings without it", () => {
    site({ chromePanel: (part) => <p>CHROME {part}</p> });
    open("Header and menu");
    expect(screen.getByText("CHROME header")).toBeTruthy();
    cleanup();
    site();
    open("Footer");
    expect(screen.getByRole("link", { name: "Open footer settings" }).getAttribute("href")).toBe("#/settings?group=footer");
  });

  it("the post editor still has no Pages place", () => {
    site({ hidePages: true });
    expect(screen.queryByRole("button", { name: /^Pages/ })).toBeNull();
    expect(screen.getByRole("button", { name: /^Page designs/ })).toBeTruthy();
  });
});

describe("F110 Shared sections and Page designs", () => {
  it("lists the shared sections, each opening its own editor and saying where it is used", () => {
    localStorage.setItem("crust:sections", JSON.stringify([{ id: "cta", name: "Call to action", content: [] }]));
    render(
      <LinkedSectionsProvider githubOn={false}>
        <SharedSectionsPanel from="#/edit?path=/" />
      </LinkedSectionsProvider>,
    );
    const link = screen.getByRole("link", { name: /Call to action/ });
    expect(link.getAttribute("href")).toBe("#/section?id=cta&from=%23%2Fedit%3Fpath%3D%2F");
    expect(link.textContent).toMatch(/On \d+ pages?/);
  });

  it("says when there are none, and how to make one", () => {
    render(
      <LinkedSectionsProvider githubOn={false}>
        <SharedSectionsPanel from="#/" />
      </LinkedSectionsProvider>,
    );
    expect(screen.getByText(/No shared sections yet in this browser/)).toBeTruthy();
    expect(screen.getByText(/Make linked/)).toBeTruthy();
  });

  it("links the three page designs", () => {
    render(<PageDesignsPanel />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "#/design?kind=post", "#/design?kind=blog", "#/design?kind=notFound",
    ]);
  });

  it("is in the builder's accessibility scan", () => {
    const scan = readFileSync("scripts/check-builder-a11y.mjs", "utf8");
    for (const place of ["Header and menu", "Shared sections", "Page designs"]) expect(scan).toContain(`strong:text-is("${place}")`);
  });
});
