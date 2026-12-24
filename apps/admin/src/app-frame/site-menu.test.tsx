// @vitest-environment happy-dom
// F100: the left menu inside a site, on real screens.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App, parseRoute } from "../App";
import { prefersQuickEdit } from "../quick/quick";
import { NAV_ITEMS, legacySettingsHash, placeFromHash, placeHref } from "./SiteNav";
import { setAppFrame } from "./AppTopBar";

afterEach(() => {
  cleanup();
  location.hash = "";
  setAppFrame({ desktop: false });
});

describe("F100: the site menu on screens", () => {
  it("Posts screen: the left menu marks Posts and there is no site dropdown", async () => {
    location.hash = "#/posts";
    render(<App />);
    const nav = await screen.findByRole("navigation", { name: "Site" });
    expect(within(nav).getByRole("link", { name: "Posts" }).getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("button", { name: /site menu/ })).toBeNull();
  });

  it("Photos is a screen of its own", async () => {
    location.hash = "#/media";
    render(<App />);
    expect(await screen.findByRole("heading", { level: 1, name: "Photos" })).toBeTruthy();
    expect(within(screen.getByRole("navigation", { name: "Site" })).getByRole("link", { name: "Photos" }).getAttribute("aria-current")).toBe("page");
  });

  it("F117: the old settings address leads into the editor's Your site list, with no second list of groups", async () => {
    location.hash = "#/settings?group=header";
    render(<App />);
    await screen.findByRole("button", { name: "Undo" }, { timeout: 5000 });
    expect(location.hash).toBe("#/edit?path=%2F&mode=full&place=header");
    const nav = screen.getByRole("navigation", { name: "Site" });
    expect(within(nav).getByRole("link", { name: "Layout" }).getAttribute("aria-current")).toBe("page");
    // One list: no "Style groups" nav, no Typography / Site address group buttons, the sidebar shows the Header place.
    expect(screen.queryByRole("navigation", { name: "Style groups" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Typography" })).toBeNull();
    expect(screen.getByRole("navigation", { name: "Path" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Back to Your site" })).toBeTruthy();
  });

  it("F117: an old style address opens Styles, and F143: settings and people addresses open the Settings screen", () => {
    expect(legacySettingsHash("#/settings?group=colours")).toBe("#/edit?path=%2F&mode=full&place=look");
    expect(legacySettingsHash("#/settings?group=footer")).toBe("#/edit?path=%2F&mode=full&place=footer");
    for (const here of ["#/settings", "#/settings?group=address", "#/settings?group=template", "#/settings?group=people"]) expect(legacySettingsHash(here), here).toBeNull();
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=settings")).toBe("#/settings");
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=people")).toBe("#/settings?group=people");
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=header")).toBeNull();
    expect(legacySettingsHash("#/posts")).toBeNull();
    expect(parseRoute("#/settings?group=address")).toEqual({ name: "settings", group: "address" });
    expect(parseRoute("#/edit?path=%2F&mode=full&place=people")).toEqual({ name: "settings", group: "people" });
  });

  it("F117: Layout and Styles in the menu are links into the editor's list (phone bar too); F143: Settings is a screen", () => {
    const hrefs: Record<string, string> = Object.fromEntries(NAV_ITEMS.map((i) => [i.label, i.href]));
    expect(hrefs["Layout"]!).toBe("#/edit?path=%2F&mode=full&place=header");
    expect(hrefs["Styles"]!).toBe("#/edit?path=%2F&mode=full&place=look");
    expect(hrefs["Settings"]!).toBe("#/settings");
    // mode=full keeps a phone in the editor instead of quick edit.
    expect(prefersQuickEdit(390, hrefs["Styles"]!)).toBe(false);
    expect(placeFromHash(hrefs["Styles"]!)).toBe("look");
    expect(placeFromHash("#/edit?path=%2F&place=nope")).toBeNull();
  });

  it("F143: Settings is a screen of its own, and an old address of the editor's settings leads there", async () => {
    location.hash = "#/edit?path=%2F&mode=full&place=settings";
    render(<App />);
    expect(await screen.findByRole("heading", { level: 1, name: "Settings" }, { timeout: 5000 })).toBeTruthy();
    expect(location.hash).toBe("#/settings");
    expect(within(screen.getByRole("navigation", { name: "Site" })).getByRole("link", { name: "Settings" }).getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });
});
