// @vitest-environment happy-dom
/** F138: one Undo for the page, header, footer, menu and styles. */
import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { applyLook, defaultFooter, defaultHeader, defaultTokens, styleLooks, type SiteChrome, type SiteTokens } from "@crust/blocks";
import type { Config, Data } from "@puckeditor/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { describePage, describeSite, patchChrome, type SiteSnapshot } from "./describe";
import { undoKey } from "./OneUndo";
import { BURST, createTimeline, timeline, type SiteStep } from "./timeline";

vi.mock("../api-client", async (orig) => ({
  ...(await orig<typeof import("../api-client")>()),
  getStatus: async () => ({ ok: false, notConfigured: true, error: "Not switched on yet." }),
}));
vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

afterEach(() => {
  cleanup();
  timeline.clear();
  localStorage.clear();
  document.body.innerHTML = "";
  location.hash = "";
});

const chrome: SiteChrome = { header: defaultHeader("Harbour", [{ path: "/", title: "Home" }, { path: "/about", title: "About" }]), footer: defaultFooter };
const base: SiteSnapshot = { tokens: defaultTokens, chrome };
const colour = (role: keyof SiteTokens["colors"], value: string, from = base): SiteSnapshot => ({ ...from, tokens: { ...from.tokens, colors: { ...from.tokens.colors, [role]: value } } });
const menu = (links: SiteChrome["header"]["menu"], from = base): SiteSnapshot => ({ ...from, chrome: { ...from.chrome, header: { ...from.chrome.header, menu: links } } });

/** A timeline with a clock to move and a list of what it carried out. */
function setup() {
  let time = 0;
  const t = createTimeline(() => time);
  const done: string[] = [];
  t.onPage((id, d) => (done.push(`${d} page ${id}`), true));
  t.onSite((s: SiteStep, d) => void done.push(`${d} ${s.label}`));
  return { t, done, wait: (ms: number) => (time += ms) };
}

describe("undo: the order", () => {
  it("takes back the last thing first, wherever it was done, and brings it back in order", () => {
    const { t, done, wait } = setup();
    t.recordPage("h1", "Heading, Text");
    wait(5000);
    const linked = menu([...chrome.header.menu, { label: "Shop", href: "/shop" }]);
    t.recordSite(base, linked);
    wait(5000);
    t.recordSite(linked, colour("primary", "#112233", linked));
    t.recordPage("h2", "new Card");
    for (let i = 0; i < 4; i++) expect(t.undo()).toBe(true);
    expect(t.undo()).toBe(false);
    for (let i = 0; i < 4; i++) expect(t.redo()).toBe(true);
    expect(t.redo()).toBe(false);
    expect(done).toEqual(["undo page h2", "undo Primary colour", "undo new menu link", "undo page h1", "redo page h1", "redo new menu link", "redo Primary colour", "redo page h2"]);
  });

  it("a new change after Undo ends Redo and its message", () => {
    const { t } = setup();
    t.recordPage("h1", "Heading");
    t.undo();
    expect(t.get().note).toMatchObject({ direction: "undo", label: "Heading" });
    t.recordSite(base, colour("text", "#000000"));
    expect(t.get().note).toBeNull();
    expect(t.redo()).toBe(false);
    expect(t.get().steps.map((s) => s.label)).toEqual(["Text colour"]);
  });

  it("makes a burst on one thing one step, and a pause or another thing a new one", () => {
    const { t, wait } = setup();
    const [a, b, c] = [colour("primary", "#111111"), colour("primary", "#222222"), colour("primary", "#333333")];
    t.recordSite(base, a);
    wait(300);
    t.recordSite(a, b);
    expect(t.get().steps).toHaveLength(1);
    expect((t.get().steps[0] as SiteStep).before).toBe(base);
    expect((t.get().steps[0] as SiteStep).after).toBe(b);
    wait(BURST + 1);
    t.recordSite(b, c);
    wait(300);
    t.recordSite(c, colour("text", "#000000", c));
    expect(t.get().steps).toHaveLength(3);
  });

  it("does not join a change to one that was undone and redone", () => {
    const { t, wait } = setup();
    const a = colour("primary", "#111111");
    t.recordSite(base, a);
    wait(100);
    t.undo();
    t.redo();
    wait(100);
    t.recordSite(a, colour("primary", "#222222"));
    expect(t.get().steps).toHaveLength(2);
  });

  it("leaves no step when nothing changed, or when it was typed and taken out again", () => {
    const { t, wait } = setup();
    t.recordSite(base, { ...base });
    t.recordSite(base, colour("primary", "#111111"));
    wait(200);
    t.recordSite(colour("primary", "#111111"), base);
    expect(t.get().steps).toHaveLength(0);
  });

  it("counts one press that changes colours and header as one step", () => {
    const { t, wait } = setup();
    const a = colour("primary", "#111111");
    t.recordSite(base, a);
    wait(5);
    t.recordSite(a, { ...a, chrome: { ...chrome, header: { ...chrome.header, sticky: true } } });
    expect(t.get().steps.map((s) => s.label)).toEqual(["styles, header and footer"]);
  });

  it("drops the page's steps when the page closes and keeps the site's, on the right side of Undo", () => {
    const { t } = setup();
    t.recordPage("h1", "Heading");
    t.recordSite(base, colour("primary", "#111111"));
    t.recordPage("h2", "Text");
    t.undo();
    t.undo();
    t.dropPage();
    expect(t.get()).toMatchObject({ at: 0, note: null });
    expect(t.get().steps.map((s) => s.label)).toEqual(["Primary colour"]);
    expect(t.redo()).toBe(true);
  });

  it("counts each message, so the same words twice are read out twice", () => {
    const { t, wait } = setup();
    const a = colour("primary", "#111111");
    t.recordSite(base, a);
    wait(BURST + 1);
    t.recordSite(a, colour("primary", "#222222"));
    t.undo();
    const first = t.get().note!;
    t.undo();
    expect(t.get().note!.label).toBe(first.label);
    expect(t.get().note!.count).toBeGreaterThan(first.count);
  });
});

describe("undo: naming the change", () => {
  it("names styles, a Style library card, header, footer and menu changes", () => {
    expect(describeSite(base, colour("onPrimary", "#eeeeee"))!.label).toBe("Text on primary colour");
    expect(describeSite(base, { ...base, tokens: { ...defaultTokens, radius: 2 } })!.label).toBe("corner radius");
    const look = styleLooks[1]!;
    expect(describeSite(base, { ...base, tokens: applyLook(defaultTokens, look, look.variations[0]!) })!.label).toBe(`${look.name} ${look.variations[0]!.name} style`);
    expect(describeSite(base, menu(chrome.header.menu.slice(1)))!.label).toBe("removed menu link");
    expect(describeSite(base, menu([...chrome.header.menu].reverse()))!.label).toBe("menu");
    expect(describeSite(base, { ...base, chrome: { ...chrome, footer: { ...chrome.footer, text: "Hi" } } })!.label).toBe("footer text");
  });

  it("puts back only what the step changed", () => {
    const from = { ...chrome, header: { ...chrome.header, sticky: true, search: true } };
    const later = { ...from, footer: { ...from.footer, text: "Newer" } };
    const back = patchChrome(later, from, chrome);
    expect(back.header.sticky).toBe(false);
    expect("search" in back.header).toBe(false);
    expect(back.footer.text).toBe("Newer");
  });

  const config = { components: { Heading: { label: "Heading", fields: { text: { type: "text", label: "Text" } } }, Section: { label: "Section" } } } as unknown as Config;
  const heading = (id: string, text = "Hi") => ({ type: "Heading", props: { id, text } });
  const page = (...content: unknown[]) => ({ root: { props: {} }, content }) as unknown as Data;
  const section = (...inside: unknown[]) => ({ type: "Section", props: { id: "s", content: inside } });

  it("names page changes: edited, new, deleted, moved, settings", () => {
    expect(describePage(page(heading("a")), page(heading("a")), config)).toBeNull();
    expect(describePage(page(heading("a")), page(heading("a", "Yo")), config)).toBe("Heading, Text");
    expect(describePage(page(), page(section(heading("a"))), config)).toBe("new Section");
    expect(describePage(page(section(heading("a"))), page(section()), config)).toBe("deleted Heading");
    expect(describePage(page(heading("a"), heading("b")), page(heading("b"), heading("a")), config)).toBe("moved block");
    expect(describePage(page(section(), heading("a")), page(section(heading("a"))), config)).toBe("moved Heading");
    expect(describePage(page(), { ...page(), root: { props: { title: "New" } } } as Data, config)).toBe("page settings");
  });
});

describe("undo: the keys", () => {
  const press = (el: Element, init: KeyboardEventInit) => {
    const e = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
    el.addEventListener("keydown", (ev) => undoKey(ev as KeyboardEvent), { once: true });
    el.dispatchEvent(e);
    return e.defaultPrevented;
  };
  it("works in a settings field, and leaves text typed on the page, dialogs and search to their own undo", () => {
    document.body.innerHTML = `<input id="f"><input id="q" type="search"><dialog open><input id="d"></dialog><div contenteditable="true"><p id="e">x</p></div>`;
    const at = (id: string) => document.getElementById(id)!;
    expect(press(at("f"), { key: "z", ctrlKey: true })).toBe(true);
    expect(press(at("f"), { key: "Z", metaKey: true, shiftKey: true })).toBe(true);
    expect(press(at("f"), { key: "y", ctrlKey: true })).toBe(true);
    expect(press(at("f"), { key: "z" })).toBe(false);
    for (const id of ["q", "d", "e"]) expect(press(at(id), { key: "z", ctrlKey: true })).toBe(false);
  });
});

// Each opens the whole editor, which takes over 5 seconds on a slow machine (as in page-drawing.test.tsx).
describe("undo: on the Design screen and in the builder", { timeout: 20_000 }, () => {
  const primary = () => document.getElementById("color-primary") as HTMLInputElement;
  const openStyles = async () => {
    location.hash = "#/design?part=colours";
    render(<App />);
    await screen.findByRole("heading", { level: 2, name: "Colours" }, { timeout: 8000 });
  };

  it("undoes a colour from the top bar, says so, keeps the focus, and Redo in the message brings it back", async () => {
    await openStyles();
    const was = primary().value;
    const undo = screen.getByRole("button", { name: "Undo" });
    expect(undo.getAttribute("aria-disabled")).toBe("true");
    fireEvent.change(primary(), { target: { value: "#112233" } });
    expect(undo.getAttribute("aria-disabled")).toBe("false");
    expect(undo.title).toContain("Undo: Primary colour");
    undo.focus();
    fireEvent.click(undo);
    expect(primary().value).toBe(was);
    expect(document.activeElement).toBe(undo);
    const message = screen.getByText("Undid: Primary colour");
    expect(message.closest("[role='status']")).toBeTruthy();
    expect(message.closest("[role='status']")!.querySelector("button")).toBeNull();
    const redo = message.closest(".un-note")!.querySelector<HTMLButtonElement>(".un-button")!;
    expect(redo.textContent).toBe("Redo");
    fireEvent.click(redo);
    expect(primary().value.toLowerCase()).toBe("#112233");
    expect(screen.getByText("Redid: Primary colour")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText(/^Redid/)).toBeNull();
    expect(document.activeElement).toBe(undo);
  });

  it("gives the canvas the styles again when they return to an earlier value (Puck skips a copy it has seen)", async () => {
    location.hash = "#/edit?path=%2F&mode=full";
    render(<App />);
    await screen.findByRole("button", { name: "Undo" }, { timeout: 8000 });
    const now = () => document.querySelector("style[data-crust-tokens]")!;
    const first = now().outerHTML;
    const css = now().textContent;
    await act(async () => void (location.hash = "#/design?part=colours"));
    await screen.findByRole("heading", { level: 2, name: "Colours" }, { timeout: 8000 });
    fireEvent.change(primary(), { target: { value: "#112233" } });
    await act(async () => void (location.hash = "#/edit?path=%2F&mode=full"));
    await waitFor(() => expect(now()).toBeTruthy(), { timeout: 8000 });
    expect(now().textContent).not.toBe(css);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(now().textContent).toBe(css);
    expect(now().outerHTML).not.toBe(first);
  });

  it("the message has no time limit", async () => {
    await openStyles();
    fireEvent.change(primary(), { target: { value: "#112233" } });
    vi.useFakeTimers();
    try {
      fireEvent.keyDown(primary(), { key: "z", ctrlKey: true });
      act(() => void vi.advanceTimersByTime(10 * 60_000));
      expect(screen.getByText("Undid: Primary colour")).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("brings discarded changes back", async () => {
    await openStyles();
    fireEvent.change(primary(), { target: { value: "#112233" } });
    window.confirm = () => true;
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(primary().value.toLowerCase()).not.toBe("#112233");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(primary().value.toLowerCase()).toBe("#112233"));
    expect(screen.getByText("Undid: discarding your changes")).toBeTruthy();
  });

  it("its buttons are 44px on touch screens", () => {
    const css = readFileSync("apps/admin/src/undo/undo.css", "utf8");
    expect(css).toMatch(/pointer: coarse[^{]*\{\s*\.un-button \{ min-width: 44px; min-height: 44px; \}/);
  });
});
