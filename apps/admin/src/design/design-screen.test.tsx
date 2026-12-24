// @vitest-environment happy-dom
/** F144: the Design screen: the rows, one open at a time, the page beside it, focus, and what a bad value does. */
import { checkContrast, defaultTokens, migrateChrome, sectionStyleIds, type SiteTokens } from "@crust/blocks";
import { renderPage } from "@crust/render";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { timeline } from "../undo/timeline";
import { openDesign, partStatus, saveNow, saveStatus, settle, testSite } from "./harness.test-helper";
import { specimenPage } from "./specimen";

beforeEach(() => void vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 }))));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  timeline.clear();
  localStorage.clear();
  location.hash = "";
});

const edited: SiteTokens = { ...defaultTokens, colors: { ...defaultTokens.colors, primary: "#ffee00" }, radius: defaultTokens.radius + 6 };
const field = (id: string) => document.getElementById(id) as HTMLInputElement;
const type = (id: string, value: string) => fireEvent.change(field(id), { target: { value } });
const expanded = (name: RegExp) => screen.getByRole("button", { name }).getAttribute("aria-expanded");
const frame = () => screen.getByTitle(/^Preview: /, { selector: "iframe" } as never) as HTMLIFrameElement;

describe("design: the list", () => {
  it("has one h1 and the rows in two halves, each saying what it holds", async () => {
    openDesign();
    await settle();
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Design"]);
    const rows = within(screen.getByRole("navigation", { name: "Design" })).getAllByRole("link");
    expect(rows.map((a) => a.querySelector("strong")!.textContent)).toEqual(["Ready-made styles", "Colours", "Fonts", "Buttons and shapes", "Header, menu and footer", "Special pages", "Shared sections", "Templates"]);
    expect(rows.map((a) => a.getAttribute("href"))).toEqual(["styles", "colours", "fonts", "shapes", "header", "special-pages", "shared", "templates"].map((p) => `#/design?part=${p}`));
    for (const a of rows) expect(a.querySelector(".ds-row-note")!.textContent!.length).toBeGreaterThan(5);
    expect(saveStatus()).toBe("All changes saved");
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["The look of every page", "Used in several places"]);
    // The site menu decides about focus on arrival.
    expect(document.activeElement).toBe(document.body);
  });

  it("says in words which rows changed and how many colour pairs are hard to read", () => {
    openDesign(undefined, { tokens: edited, saved: defaultTokens });
    const fails = checkContrast(edited.colors).filter((r) => !r.passes).length;
    expect(fails).toBeGreaterThan(1);
    expect(screen.getByRole("link", { name: /^Colours/ }).textContent).toMatch(new RegExp(`changed.*${fails} pairs are hard to read`));
    expect(screen.getByRole("link", { name: /^Buttons and shapes/ }).textContent).toContain("changed");
    expect(screen.getByRole("link", { name: /^Fonts/ }).textContent).not.toContain("changed");
  });
});

describe("design: a row", () => {
  it("opens in place of the list with focus on its name, and going back returns to the row", async () => {
    const { go } = openDesign();
    await settle();
    await go("colours");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "Colours" }));
    expect(screen.queryByRole("navigation", { name: "Design" })).toBeNull();
    expect(screen.getByLabelText("Pick Primary colour")).toBeTruthy();
    expect(screen.getByRole("link", { name: "All design" }).getAttribute("href")).toBe("#/design");
    await go();
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /^Colours/ }));
  });

  it("Buttons and shapes holds its groups closed, and opens one at a time", () => {
    openDesign("shapes");
    for (const n of [/^Buttons/, /^Cards/, /^Links/, /^Spacing and corners/, /^Motion/]) expect(expanded(n)).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: /^Motion/ }));
    expect(screen.getByRole("radio", { name: "Subtle" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Spacing and corners/ }));
    expect(expanded(/^Motion/)).toBe("false");
    for (const id of ["radius", "maxWidth", "spacing-md"]) expect(field(id)).toBeTruthy();
  });

  it("an address can open one group, or put the keyboard in one field", async () => {
    const { go } = openDesign("cards");
    await settle();
    expect(expanded(/^Cards/)).toBe("true");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Cards/ }));
    await go("footer", "footer.text");
    expect((document.activeElement as HTMLElement).dataset.chromeField).toBe("footer.text");
    await go("colours", "color-text");
    expect(document.activeElement).toBe(field("color-text"));
  });

  it("applies a ready-made style, and stops saying so once it is undone (F138)", () => {
    const design = openDesign("styles");
    fireEvent.click(screen.getByRole("button", { name: /^Clinic/ }));
    expect(design.tokens().colors.primary).toBe("#1559D6");
    expect(partStatus()).toMatch(/^Clinic, Clear applied\. Undo brings back/);
  });

  it("uses only app tokens for colour, and headings in order", () => {
    openDesign("section-styles");
    const levels = screen.getAllByRole("heading").map((h) => Number(h.tagName[1]));
    levels.forEach((l, i) => expect(l - (levels[i - 1] ?? 0)).toBeLessThanOrEqual(1));
    for (const file of ["design/design.css", "styles-panel/styles-panel.css"]) {
      expect(readFileSync(`apps/admin/src/${file}`, "utf8"), file).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
    }
  });
});

describe("design: colours", () => {
  it("shows contrast beside every colour in words, and fixes a failing pair in one click", () => {
    openDesign("colours");
    type("color-muted", "#A1A1AA");
    const muted = screen.getByRole("list", { name: "Contrast for Muted text" });
    expect(muted.textContent).toContain("Fails");
    expect(screen.getByRole("list", { name: "Contrast for Text" }).textContent).toContain("Pass");
    expect(field("color-muted").getAttribute("aria-describedby")).toContain("color-muted-contrast");
    const panel = screen.getByRole("region", { name: "Contrast checks" });
    expect(within(panel).getByText(/2 of 7 pairs fail AA/)).toBeTruthy();
    fireEvent.click(within(panel).getAllByRole("button", { name: /^Use #[0-9A-F]{6} for Muted text$/ })[0]!);
    expect(within(panel).getByText(/All 7 pairs pass AA/)).toBeTruthy();
    expect(field("color-muted").value).toBe("#6F6F7B");
    expect(partStatus()).toBe("Muted text set to #6F6F7B.");
  });

  it("explains when no shade of the text colour can work", () => {
    openDesign("colours", { tokens: { ...defaultTokens, colors: { ...defaultTokens.colors, background: "#333333", muted: "#A1A1AA" } } });
    expect(screen.getByText(/No shade of Muted text works here\. Change Surface instead\./)).toBeTruthy();
  });

  it("puts back one colour, the whole row, or a group, and leaves the rest", async () => {
    const design = openDesign("colours", { tokens: edited, saved: defaultTokens });
    expect(screen.getByText(`Changed from ${defaultTokens.colors.primary}`)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reset Primary" }));
    expect(design.tokens()).toEqual({ ...edited, colors: defaultTokens.colors });
    expect(screen.queryByRole("button", { name: /^Reset/ })).toBeNull();
    await design.go("shapes");
    fireEvent.click(screen.getByRole("button", { name: "Reset Spacing and corners" }));
    expect(design.tokens().radius).toBe(defaultTokens.radius);
    expect(partStatus()).toBe("Spacing and corners put back to what is saved.");
  });
});

describe("design: saving", () => {
  it("won't save a bad value while its field shows, and isn't stuck once the row is closed", async () => {
    const { onSave, go, tokens } = openDesign("colours");
    type("color-primary", "blue");
    expect(field("color-primary").getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Use a hex colour like #4338CA.")).toBeTruthy();
    await saveNow();
    expect(onSave).not.toHaveBeenCalled();
    expect(saveStatus()).toBe("Not saved. Fix the field marked in red first.");
    // The last good colour stands, so there is nothing left to fix.
    expect(tokens().colors.primary).toBe(defaultTokens.colors.primary);
    await go("spacing");
    type("radius", "200");
    expect(screen.getByText("Use a number from 0 to 64 px.")).toBeTruthy();
    await saveNow();
    expect(onSave).not.toHaveBeenCalled();
    type("radius", "3");
    type("spacing-md", "0.25");
    expect(screen.getByText(/Each step should be larger than the one before/)).toBeTruthy();
    await saveNow();
    expect(onSave.mock.lastCall![0].radius).toBe(3);
    expect(saveStatus()).toBe("Saved.");
  });

  it("discards after asking", () => {
    const design = openDesign("colours");
    type("color-primary", "#0F766E");
    window.confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(design.tokens().colors.primary).toBe("#0F766E");
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(design.tokens().colors).toEqual(defaultTokens.colors);
    expect(saveStatus()).toBe("Changes discarded.");
  });
});

describe("design: the page beside it", () => {
  const pages = [{ path: "/", title: "Home" }, { path: "/about", title: "About" }];

  it("shows Home with the unsaved changes on it, in a frame that runs no scripts", async () => {
    openDesign("colours", { pages });
    await settle();
    type("color-primary", "#0F766E");
    await settle();
    expect(frame().getAttribute("srcdoc")).toContain("--cr-color-primary: #0F766E;");
    expect(frame().getAttribute("srcdoc")).toContain(">Hello</h1>");
    expect(frame().getAttribute("sandbox")).toBe("allow-same-origin");
    expect(within(screen.getByRole("group", { name: "Preview width" })).getAllByRole("button").map((b) => b.textContent)).toEqual(["Desktop", "Tablet", "Phone"]);
    expect(screen.getByRole("link", { name: "Edit this page" }).getAttribute("href")).toBe("#/edit?path=%2F");
    // It scrolls, so the keyboard can reach it.
    expect(document.getElementById("st-preview-pane")!.tabIndex).toBe(0);
  });

  it("gives full-screen sections a screen's height, so the frame doesn't grow with them", async () => {
    openDesign();
    await settle();
    expect(frame().getAttribute("srcdoc")).toContain(".cr-height-full{min-height:800px!important}");
    fireEvent.click(screen.getByRole("button", { name: "Phone" }));
    expect(frame().getAttribute("srcdoc")).toContain(".cr-height-full{min-height:812px!important}");
  });

  it("shows another page or every element", async () => {
    openDesign(undefined, { pages });
    await settle();
    const pick = screen.getByLabelText("Show in the preview");
    fireEvent.change(pick, { target: { value: "*" } });
    await settle();
    expect(frame().title).toBe("Preview: Every element");
    expect(screen.queryByRole("link", { name: "Edit this page" })).toBeNull();
  });

  it("shows every element for a site without a Home page", async () => {
    openDesign(undefined, { loadPage: async () => null });
    await settle();
    expect(frame().title).toBe("Preview: Every element");
  });

  it("folds on small screens, and starts folded on a phone", async () => {
    openDesign();
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Hide preview" }));
    expect(screen.getByRole("button", { name: "Show preview" }).getAttribute("aria-expanded")).toBe("false");
    cleanup();
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("599px"), media: q, addEventListener() {}, removeEventListener() {} }));
    openDesign();
    await settle();
    expect(screen.getByRole("button", { name: "Show preview" }).getAttribute("aria-expanded")).toBe("false");
  });

  it("the specimen has a section per section style, every heading level, text, a link, buttons and cards", () => {
    const html = renderPage({ ...testSite, ...migrateChrome(testSite, []) }, specimenPage(), "");
    expect((specimenPage().puck.content as unknown[]).length).toBe(sectionStyleIds.length);
    for (const part of ["<h1", "<h2", "<h3", "<h4", "link in the text", "Primary button", "Secondary button", "Another card"]) expect(html).toContain(part);
    expect(html).not.toContain("<script");
  });
});

it("design: every row is in the builder's accessibility scan", () => {
  const scan = readFileSync("scripts/check-builder-a11y.mjs", "utf8");
  for (const part of ["styles", "colours", "fonts", "shapes", "site-header", "footer"]) expect(scan).toContain(`#/design?part=${part}`);
});
