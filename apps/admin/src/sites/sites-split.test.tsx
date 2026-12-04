// @vitest-environment happy-dom
/**
 * F113 (Milestone 12, stage 7): All sites, Templates and the welcome screen in the Sidebar studio split. The list on
 * the left; the chosen site or template on the right; arrows move, Enter (or a click) opens; every earlier action
 * is still there.
 */
import { config, defaultTokens, makeTemplate, migrateChrome, readTemplate, type Template, type TemplateSource } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { launchDesktop } from "../desktop/desktop";
import { setDesktopContent } from "../desktop/content";
import { FirstRun } from "../first-run/FirstRun";
import { setFirstRunContext } from "../first-run/first-run";
import type { GallerySource } from "../templates/sources";
import { TemplatesScreen } from "../templates/TemplatesScreen";
import { TemplatesBrowse } from "./AllSitesViews";
import { fakeApp } from "./fake-app";
import { setSitesInvoke, type SiteSummary, type SitesApi } from "./sites";
import { SitesScreen } from "./SitesScreen";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  setDesktopContent(null);
  setSitesInvoke(null);
  setFirstRunContext(null);
  localStorage.clear();
  location.hash = "";
});

const flush = () => act(async () => {});

function fakeApi(): SitesApi {
  const sites: SiteSummary[] = [
    { id: "Harbour", name: "Harbour Studio", pages: 8, edited: Date.UTC(2026, 10, 20, 9, 30), open: true },
    { id: "Bakery", name: "Bakery Lumière", pages: 1, edited: Date.UTC(2026, 10, 2), open: false },
    { id: "Signal", name: "Signal & Co", pages: 3, edited: null, open: false },
  ];
  return {
    list: vi.fn(async () => sites),
    deleted: vi.fn(async () => []),
    create: vi.fn(async (name: string) => name),
    rename: vi.fn(async (_s: SiteSummary, name: string) => name),
    duplicate: vi.fn(async (_s: SiteSummary, name: string) => name),
    remove: vi.fn(async () => "Harbour"),
    restore: vi.fn(async () => "Bakery"),
    open: vi.fn(async () => {}),
  };
}

/** The right side: the region that isn't a list card. */
const view = () => document.querySelector<HTMLElement>(".sx-view")!;

function pngBase64(width: number, height: number) {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(b.buffer).setUint32(16, width);
  new DataView(b.buffer).setUint32(20, height);
  return btoa(String.fromCharCode(...b));
}

async function starter(name: string, siteName: string): Promise<Template> {
  const site = { name: siteName, language: "en" };
  const heading = { type: "Heading", props: { id: "h", text: `${name} home`, level: "h1", align: "left" } };
  const source: TemplateSource = {
    site,
    tokens: defaultTokens,
    chrome: migrateChrome({ ...site }, [{ path: "/", title: "Home" }]),
    pages: [{ path: "/", title: "Home", description: "Welcome.", puck: { root: { props: {} }, content: [heading] } }],
    sections: [],
    layouts: [],
    blog: { title: "Journal", intro: "" },
    posts: [],
    media: [{ file: "a.png", alt: "A photo", width: 1600, height: 900 }],
  };
  const { template } = await makeTemplate({ name, description: `${name}, calm and plain.` }, source, async () => pngBase64(1600, 900));
  return readTemplate(JSON.stringify(template), config.components).template!;
}

let harbour: Template;
let signal: Template;
beforeAll(async () => {
  harbour = await starter("Harbour", "Harbour Studio");
  signal = await starter("Signal", "Signal & Co");
});
const sources = (): GallerySource[] => [
  { id: "harbour", load: async () => ({ template: harbour, problems: [] }) },
  { id: "signal", load: async () => ({ template: signal, problems: [] }) },
];

describe("F113: All sites in the split", () => {
  it("lists the sites on the left and shows the open one on the right", async () => {
    render(<SitesScreen api={fakeApi()} />);
    await flush();
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    const right = screen.getByRole("region", { name: "Harbour Studio" });
    expect(right).toBe(view());
    expect(within(right).getByText("8 pages")).toBeTruthy();
    expect(within(right).getByText("Documents/Crust/Harbour")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Harbour Studio" }).getAttribute("aria-current")).toBe("true");
  });

  it("arrow keys move through the sites, and the right side follows", async () => {
    render(<SitesScreen api={fakeApi()} />);
    await flush();
    const first = screen.getByRole("button", { name: "Harbour Studio" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    const bakery = screen.getByRole("button", { name: "Bakery Lumière" });
    expect(document.activeElement).toBe(bakery);
    expect(screen.getByRole("region", { name: "Bakery Lumière" })).toBe(view());
    expect(bakery.getAttribute("aria-current")).toBe("true");
    expect(first.getAttribute("aria-current")).toBeNull();
    fireEvent.keyDown(bakery, { key: "End" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Signal & Co" }));
    expect(within(view()).getByText("Not saved yet")).toBeTruthy();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Signal & Co" }));
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: "ArrowUp" });
    expect(document.activeElement).toBe(first);
  });

  it("pointing at a site shows it after a short pause", async () => {
    render(<SitesScreen api={fakeApi()} />);
    await flush();
    vi.useFakeTimers();
    const row = screen.getByRole("button", { name: "Signal & Co" }).closest("li")!;
    fireEvent.pointerEnter(row);
    expect(screen.getByRole("region", { name: "Harbour Studio" })).toBeTruthy();
    act(() => void vi.advanceTimersByTime(300));
    expect(screen.getByRole("region", { name: "Signal & Co" })).toBe(view());
    expect(row.className).toContain("sx-on");
  });

  it("Open on the right opens the site on show", async () => {
    const api = fakeApi();
    render(<SitesScreen api={api} />);
    await flush();
    const bakery = screen.getByRole("button", { name: "Bakery Lumière" });
    fireEvent.focus(bakery);
    fireEvent.click(within(view()).getByRole("button", { name: "Open Bakery Lumière" }));
    await flush();
    expect(api.open).toHaveBeenCalledWith("Bakery");
  });

  it("keeps every action: New site, and Open, Rename, Duplicate and Delete on each row", async () => {
    render(<SitesScreen api={fakeApi()} />);
    await flush();
    expect(screen.getByRole("button", { name: "New site" })).toBeTruthy();
    const [, bakery] = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(within(bakery!).getByRole("button", { name: /^Open site.*Bakery Lumière$/ })).toBeTruthy();
    for (const action of ["Rename Bakery Lumière", "Duplicate Bakery Lumière", "Delete Bakery Lumière"])
      expect(within(bakery!).getByRole("button", { name: action })).toBeTruthy();
    // Moving to a row's buttons with Tab shows that site too.
    fireEvent.focus(within(bakery!).getByRole("button", { name: "Rename Bakery Lumière" }));
    expect(screen.getByRole("region", { name: "Bakery Lumière" })).toBe(view());
    fireEvent.click(within(bakery!).getByRole("button", { name: "Delete Bakery Lumière" }));
    expect(screen.getByRole("dialog", { name: "Delete “Bakery Lumière”?" })).toBeTruthy();
  });
});

describe("F113: Templates in the split", () => {
  it("the all-sites Templates list shows the chosen template full size; arrows and clicks choose", async () => {
    render(<TemplatesBrowse sources={sources()} />);
    await flush();
    await flush();
    const right = screen.getByRole("region", { name: "Harbour" });
    expect(right.querySelector("iframe")!.getAttribute("title")).toBe("Harbour: Home page, desktop width");
    const first = screen.getByRole("button", { name: /^Harbour/ });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Signal/ }));
    expect(view().querySelector("iframe")!.getAttribute("title")).toBe("Signal: Home page, desktop width");
    fireEvent.click(first);
    expect(screen.getByRole("region", { name: "Harbour" })).toBe(view());
    // Browsing only: nothing here applies a template.
    expect(screen.queryByRole("button", { name: /apply|use this/i })).toBeNull();
  });

  it("the template gallery previews on the right; Enter or a click still opens the template's pages", async () => {
    render(<TemplatesScreen siteName="Bakery" githubOn={false} currentSite={async () => ({ name: "Bakery", pages: [], media: 0 }) as never} sources={sources()} premium={async () => ({ kind: "offline" })} />);
    await flush();
    await flush();
    expect(screen.getByRole("region", { name: "Harbour" })).toBe(view());
    const list = screen.getByRole("list", { name: "Templates" });
    const harbourCard = within(list).getByRole("button", { name: /^Harbour/ });
    harbourCard.focus();
    fireEvent.keyDown(harbourCard, { key: "ArrowDown" });
    const signalCard = within(list).getByRole("button", { name: /^Signal/ });
    expect(document.activeElement).toBe(signalCard);
    expect(screen.getByRole("region", { name: "Signal" })).toBe(view());
    expect(signalCard.getAttribute("aria-current")).toBe("true");
    // The file opener is still there.
    expect(screen.getByLabelText(/Open a template file/)).toBeTruthy();
    fireEvent.click(within(view()).getByRole("button", { name: /^Look through its pages.*Signal/ }));
    expect(screen.getByRole("heading", { level: 1, name: "Signal" })).toBe(document.activeElement);
    expect(screen.getByRole("button", { name: "Use this template" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "All templates" }));
    fireEvent.click(screen.getByRole("button", { name: /^Harbour/ }));
    expect(screen.getByRole("heading", { level: 1, name: "Harbour" })).toBeTruthy();
  });
});

describe("F113: the welcome screen", () => {
  it("shows three numbered steps beside the template list, and the chosen start full size", async () => {
    const launched = await launchDesktop(fakeApp().invoke);
    if (!("firstRun" in launched)) throw new Error("expected the welcome screen");
    render(<FirstRun context={launched.firstRun} sources={sources()} onDone={vi.fn()} />);
    await flush();
    await flush();
    expect(screen.getByRole("group", { name: "1. Start from" })).toBeTruthy();
    expect(screen.getByLabelText("2. Your site’s name")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "3. Start editing" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Harbour" }).querySelector("iframe")!.getAttribute("title")).toBe("Harbour: Home page, desktop width");
    fireEvent.click(screen.getByRole("radio", { name: /Signal/ }));
    expect(screen.getByRole("region", { name: "Signal" })).toBe(view());
    fireEvent.click(screen.getByRole("radio", { name: /Blank/ }));
    expect(within(screen.getByRole("region", { name: "Blank" })).getByText(/An empty page/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Make my site" })).toBeTruthy();
  });
});

describe("F113: the split's layout", () => {
  const css = readFileSync("apps/admin/src/sites/split.css", "utf8");
  it("is the editor sidebar's width on a desktop window, and one column (list first) below 900px", () => {
    expect(css).toMatch(/@media \(min-width: 900px\) \{\s*\.st\.sx \{[^}]*grid-template-columns: var\(--st-side, 380px\) minmax\(0, 1fr\)/);
    expect(css).toMatch(/grid-template-areas: "head view" "side view"/);
  });
  it("marks the choice with a bar as well as sodium, never colour alone", () => {
    expect(css).toMatch(/\.sx \.sx-on \{[^}]*background: var\(--app-sun-soft\)[^}]*box-shadow: inset 4px 0 0 var\(--app-sun-line\)/);
  });
});
