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

  it("Media is a screen of its own", async () => {
    location.hash = "#/media";
    render(<App />);
    expect(await screen.findByRole("heading", { level: 1, name: "Media" })).toBeTruthy();
    expect(within(screen.getByRole("navigation", { name: "Site" })).getByRole("link", { name: "Media" }).getAttribute("aria-current")).toBe("page");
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

  it("F117: Styles and Settings addresses open the Styles and Site settings places", () => {
    expect(legacySettingsHash("#/settings")).toBe("#/edit?path=%2F&mode=full&place=look");
    expect(legacySettingsHash("#/settings?group=colours")).toBe("#/edit?path=%2F&mode=full&place=look");
    expect(legacySettingsHash("#/settings?group=footer")).toBe("#/edit?path=%2F&mode=full&place=footer");
    expect(legacySettingsHash("#/settings?group=address")).toBe("#/edit?path=%2F&mode=full&place=settings");
    expect(legacySettingsHash("#/settings?group=template")).toBe("#/edit?path=%2F&mode=full&place=settings");
    expect(legacySettingsHash("#/posts")).toBeNull();
    expect(parseRoute("#/settings?group=address")).toEqual({ name: "edit", path: "/", place: "settings" });
  });

  it("F117: Layout, Styles and Settings in the menu are links into the editor's list (phone bar too)", () => {
    const hrefs: Record<string, string> = Object.fromEntries(NAV_ITEMS.map((i) => [i.label, i.href]));
    expect(hrefs["Layout"]!).toBe("#/edit?path=%2F&mode=full&place=header");
    expect(hrefs["Styles"]!).toBe("#/edit?path=%2F&mode=full&place=look");
    expect(hrefs["Settings"]!).toBe("#/edit?path=%2F&mode=full&place=settings");
    // mode=full keeps a phone in the editor instead of quick edit.
    expect(prefersQuickEdit(390, hrefs["Settings"]!)).toBe(false);
    expect(placeFromHash(hrefs["Styles"]!)).toBe("look");
    expect(placeFromHash("#/edit?path=%2F&place=nope")).toBeNull();
  });

  it("F117: the editor opens on Your site at Site settings from the Settings link", async () => {
    location.hash = placeHref("settings");
    render(<App />);
    await screen.findByRole("button", { name: "Undo" }, { timeout: 5000 });
    const nav = screen.getByRole("navigation", { name: "Site" });
    expect(within(nav).getByRole("link", { name: "Settings" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("heading", { name: "Site settings" })).toBeTruthy();
  });

  it("the editor gets the narrow rail", async () => {
    location.hash = "#/edit?path=/";
    render(<App />);
    await screen.findByRole("button", { name: "Undo" }, { timeout: 5000 });
    expect(document.querySelector(".sn-shell-rail .sn-mode-rail")).not.toBeNull();
  });
});
