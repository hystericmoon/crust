// @vitest-environment happy-dom
/** F142: the menu stays put. Wide or folded is the person's choice, the same on every screen, and kept in this browser. */
import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { setAppFrame } from "./AppTopBar";
import { isMenuFolded, setMenuFolded } from "./menu-size";
import { AllSitesNav, SiteNav } from "./SiteNav";

const css = readFileSync("apps/admin/src/app-frame/app-frame.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** A window this wide, for the starting shape. */
const windowIs = (width: number) =>
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) =>
      ({
        matches: width >= Number(/min-width: (\d+)px/.exec(query)?.[1] ?? Infinity),
        media: query,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
      }) as unknown as MediaQueryList,
  );
const shell = () => document.querySelector(".sn-shell")!;
const names = (nav: HTMLElement) => within(nav).getAllByRole("link").map((l) => l.textContent);

beforeEach(() => {
  localStorage.clear();
  setAppFrame({ desktop: false });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  location.hash = "";
});

describe("F142: wide or folded", () => {
  it("starts wide in a roomy window and folded in a small one, until the person chooses", () => {
    windowIs(1440);
    expect(isMenuFolded()).toBe(false);
    setMenuFolded(true);
    expect(isMenuFolded()).toBe(true);
    windowIs(1024);
    localStorage.clear();
    expect(isMenuFolded()).toBe(true);
    setMenuFolded(false);
    expect(isMenuFolded()).toBe(false);
  });

  it("still follows the button when the browser keeps nothing (private windows)", () => {
    windowIs(1440);
    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("no storage");
    });
    setMenuFolded(true);
    expect(isMenuFolded()).toBe(true);
    set.mockRestore();
    setMenuFolded(false);
    expect(isMenuFolded()).toBe(false);
  });

  it("the button says what it will do, keeps focus and folds the menu", async () => {
    windowIs(1440);
    location.hash = "#/posts";
    render(<App />);
    const button = await screen.findByRole("button", { name: "Collapse menu" });
    button.focus();
    fireEvent.click(button);
    expect(button.textContent).toBe("Expand menu");
    expect(document.activeElement).toBe(button);
    expect(shell().classList.contains("sn-shell-folded")).toBe(true);
    // Folded, every item still has its name.
    expect(names(screen.getByRole("navigation", { name: "Site" }))).toContain("Photos");
  });

  it("is the same menu on the list screens and in the editor, wide or folded", async () => {
    windowIs(1440);
    location.hash = "#/posts";
    render(<App />);
    const nav = await screen.findByRole("navigation", { name: "Site" });
    const before = [shell().className, nav.className, names(nav)];
    act(() => {
      location.hash = "#/edit?path=/";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    await screen.findByRole("button", { name: "Undo" }, { timeout: 5000 });
    const inEditor = screen.getByRole("navigation", { name: "Site" });
    expect([shell().className, inEditor.className, names(inEditor)]).toEqual(before);
    fireEvent.click(within(inEditor).getByRole("button", { name: "Collapse menu" }));
    act(() => {
      location.hash = "#/posts";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    await waitFor(() => expect(within(screen.getByRole("navigation", { name: "Site" })).getByRole("link", { name: "Posts" }).getAttribute("aria-current")).toBe("page"));
    expect(shell().classList.contains("sn-shell-folded")).toBe(true);
  });

  it("the desktop app's all-sites menu has the same button", () => {
    windowIs(1440);
    render(<AllSitesNav hash="#/sites" />);
    fireEvent.click(screen.getByRole("button", { name: "Collapse menu" }));
    expect(isMenuFolded()).toBe(true);
  });
});

describe("F142: names beside folded icons", () => {
  it("show on hover and on keyboard focus, and the pointer can move onto them", () => {
    expect(css).toMatch(/\.sn-link:not\(\[aria-expanded="true"\]\):is\(:hover, :focus-visible\) \.sn-label \{ opacity: 1; pointer-events: auto/);
    expect(css).not.toMatch(/\.sn-label \{[^}]*display: none/);
  });

  it("Escape hides the name until focus or the pointer moves on (WCAG 1.4.13)", () => {
    render(<SiteNav hash="#/" />);
    const nav = screen.getByRole("navigation", { name: "Site" });
    const pages = screen.getByRole("link", { name: "Pages" });
    act(() => pages.focus());
    fireEvent.keyDown(pages, { key: "Escape" });
    expect(nav.classList.contains("sn-hushed")).toBe(true);
    act(() => screen.getByRole("link", { name: "Posts" }).focus());
    expect(nav.classList.contains("sn-hushed")).toBe(false);
  });
});

describe("F142: Help at the foot", () => {
  it("opens, offers the keyboard shortcuts, and Escape closes it with focus back on Help", () => {
    render(<SiteNav hash="#/" />);
    const help = screen.getByRole("button", { name: "Help" });
    fireEvent.click(help);
    expect(help.getAttribute("aria-expanded")).toBe("true");
    const shortcuts = screen.getByRole("button", { name: "Keyboard shortcuts" });
    shortcuts.focus();
    fireEvent.keyDown(shortcuts, { key: "Escape" });
    expect(help.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(help);
    fireEvent.click(help);
    fireEvent.click(screen.getByRole("button", { name: "Keyboard shortcuts" }));
    expect(screen.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeTruthy();
    expect(help.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes when focus leaves it", () => {
    render(<SiteNav hash="#/" />);
    const help = screen.getByRole("button", { name: "Help" });
    fireEvent.click(help);
    fireEvent.focusIn(screen.getByRole("link", { name: "Sign out" }));
    expect(help.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("F142: around the menu", () => {
  it("the undo message follows the menu's width", () => {
    const undo = readFileSync("apps/admin/src/undo/undo.css", "utf8");
    expect(undo).toContain("left: calc(50% + (var(--sn-w, 72px) + 380px) / 2)");
  });

  it("is in the builder's accessibility scan, wide and folded", () => {
    const scan = readFileSync("scripts/check-builder-a11y.mjs", "utf8");
    for (const name of ["menu folded, a name showing", "menu wide in the editor", "menu Help"]) expect(scan).toContain(name);
  });
});
