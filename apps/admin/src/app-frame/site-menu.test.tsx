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

  it("F144: an old address of the header's settings leads to the Design screen, on its group", async () => {
    location.hash = "#/settings?group=header";
    render(<App />);
    expect(await screen.findByRole("heading", { level: 1, name: "Design" }, { timeout: 5000 })).toBeTruthy();
    expect(location.hash).toBe("#/design?part=site-header");
    expect(within(screen.getByRole("navigation", { name: "Site" })).getByRole("link", { name: "Design" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: /^Header and menu/ }).getAttribute("aria-expanded")).toBe("true");
    expect(document.title).toBe("Design · Crust");
  });

  it("F144: old style, header and footer addresses open Design; F143: settings and people addresses open the Settings screen", () => {
    expect(legacySettingsHash("#/settings?group=colours")).toBe("#/design?part=colours");
    expect(legacySettingsHash("#/settings?group=footer")).toBe("#/design?part=footer");
    expect(legacySettingsHash("#/settings?group=typography")).toBe("#/design?part=fonts");
    expect(legacySettingsHash("#/settings?group=nonsense")).toBe("#/design");
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=look")).toBe("#/design");
    for (const here of ["#/settings", "#/settings?group=address", "#/settings?group=people"]) expect(legacySettingsHash(here), here).toBeNull();
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=settings")).toBe("#/settings");
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=people")).toBe("#/settings?group=people");
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=header")).toBe("#/design?part=site-header");
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=blog")).toBeNull();
    // F145: page designs, shared sections, templates and theme packs moved to Design.
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=shared")).toBe("#/design?part=shared");
    expect(legacySettingsHash("#/edit?path=%2F&mode=full&place=designs")).toBe("#/design?part=special-pages");
    expect(legacySettingsHash("#/settings?group=template")).toBe("#/design?part=save-template");
    expect(legacySettingsHash("#/settings?group=theme-pack")).toBe("#/design?part=theme-pack");
    expect(legacySettingsHash("#/posts")).toBeNull();
    expect(parseRoute("#/settings?group=address")).toEqual({ name: "settings", group: "address" });
    expect(parseRoute("#/edit?path=%2F&mode=full&place=people")).toEqual({ name: "settings", group: "people" });
  });

  it("F144: Design and Settings in the menu are screens; a page design keeps its own address", () => {
    const hrefs: Record<string, string> = Object.fromEntries(NAV_ITEMS.map((i) => [i.label, i.href]));
    expect(hrefs).toMatchObject({ Design: "#/design", Settings: "#/settings" });
    expect(parseRoute("#/design")).toEqual({ name: "look" });
    expect(parseRoute("#/design?part=footer&field=footer.text")).toEqual({ name: "look", group: "footer", field: "footer.text" });
    expect(parseRoute("#/design?part=toString")).toEqual({ name: "look" });
    expect(parseRoute("#/design?kind=blog")).toEqual({ name: "design", kind: "blog" });
    // mode=full keeps a phone in the editor instead of quick edit.
    expect(prefersQuickEdit(390, placeHref("blog"))).toBe(false);
    expect(placeFromHash(placeHref("blog"))).toBe("blog");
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
