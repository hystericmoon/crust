// @vitest-environment happy-dom
/** F108: the page drawn in the sidebar (nested boxes, a keyboard tree, find both ways, change dots). */
import { readFileSync } from "node:fs";
import type { Config, Data } from "@puckeditor/core";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { setAppFrame } from "../app-frame/AppTopBar";
import { resetPageFirst } from "../page-first/store";
import { changedSections, drawPage, hintOf, parentOf, plainHint, spokenName, walkOrder } from "./tree";

vi.mock("../api-client", async (orig) => ({
  ...(await orig<typeof import("../api-client")>()),
  getStatus: async () => ({ ok: false, notConfigured: true, error: "Not switched on yet." }),
}));
vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

const slot = { type: "slot" as const };
const config = {
  components: {
    Section: { label: "Section", fields: { content: slot }, render: () => null },
    Columns: { label: "Columns", fields: { count: { type: "number" }, col1: slot, col2: slot, col3: slot }, render: () => null },
    Heading: { label: "Heading", fields: { text: { type: "text" } }, render: () => null },
    Text: { label: "Text", fields: { text: { type: "textarea" } }, render: () => null },
  },
} as unknown as Config;

const page = (): Data =>
  ({
    root: { props: {} },
    content: [
      {
        type: "Section",
        props: {
          id: "s1",
          content: [
            { type: "Heading", props: { id: "h1", text: "Build <em>fast</em> sites" } },
            {
              type: "Columns",
              props: {
                id: "c1",
                count: 2,
                col1: [{ type: "Text", props: { id: "t1", text: "<p>Left</p>" } }],
                col2: [],
                col3: [{ type: "Text", props: { id: "t9", text: "hidden third column" } }],
              },
            },
          ],
        },
      },
      { type: "Heading", props: { id: "h2", text: "Second" } },
    ],
  }) as unknown as Data;

describe("F108 drawing the page", () => {
  it("draws sections, columns side by side (only the shown ones) and elements inside", () => {
    const [section, second] = drawPage(page(), config);
    expect(section).toMatchObject({ key: "s1", kind: "section", label: "Section", level: 1 });
    expect(second).toMatchObject({ key: "h2", kind: "section", label: "Heading", hint: "Second" });
    const [heading, columns] = section!.children;
    expect(heading).toMatchObject({ kind: "element", hint: "Build fast sites", level: 2 });
    expect(columns).toMatchObject({ kind: "columns", cols: 2, level: 2 });
    expect(columns!.children.map((c) => [c.key, c.kind, c.label, c.blockId])).toEqual([
      ["c1:col1", "column", "Column 1", "c1"],
      ["c1:col2", "column", "Column 2", "c1"],
    ]);
    expect(columns!.children[0]!.children[0]).toMatchObject({ key: "t1", hint: "Left", level: 4 });
  });

  it("gives each box a few plain words from its block", () => {
    expect(plainHint("<p>Hello&nbsp;<b>there</b></p>")).toBe("Hello there");
    expect(plainHint("x".repeat(60))).toHaveLength(48);
    expect(plainHint(42)).toBe("");
    expect(hintOf({ type: "Button", props: { id: "b", label: "Book now" } })).toBe("Book now");
  });

  it("walks boxes in reading order and skips what is folded", () => {
    const nodes = drawPage(page(), config);
    expect(walkOrder(nodes, new Set()).map((n) => n.key)).toEqual(["s1", "h1", "c1", "c1:col1", "t1", "c1:col2", "h2"]);
    expect(walkOrder(nodes, new Set(["c1"])).map((n) => n.key)).toEqual(["s1", "h1", "c1", "h2"]);
    expect(walkOrder(nodes, new Set(["s1"])).map((n) => n.key)).toEqual(["s1", "h2"]);
  });

  it("knows each box's parent", () => {
    const nodes = drawPage(page(), config);
    expect(parentOf(nodes, "t1")?.key).toBe("c1:col1");
    expect(parentOf(nodes, "c1:col1")?.key).toBe("c1");
    expect(parentOf(nodes, "s1")).toBeNull();
  });

  it("marks sections that are new or changed since the page was opened", () => {
    const before = page();
    const now = page();
    (now.content[1]!.props as { text: string }).text = "Changed";
    now.content.push({ type: "Heading", props: { id: "h3", text: "New" } } as never);
    expect([...changedSections(before, now)]).toEqual(["h2", "h3"]);
    expect(changedSections(undefined, now).size).toBe(0);
    const moved = page();
    moved.content.reverse();
    expect([...changedSections(before, moved)].sort()).toEqual(["h2", "s1"]);
  });

  it("says what each box is, with columns and changes in words", () => {
    const [section] = drawPage(page(), config);
    expect(spokenName(section!.children[1]!, false)).toBe("Columns, 2 columns");
    expect(spokenName(section!.children[0]!, true)).toBe("Heading Build fast sites, changed");
  });
});

describe("F108 in the builder", () => {
  beforeEach(() => {
    localStorage.clear();
    resetPageFirst();
    setAppFrame({ siteName: "Harbour Studio", desktop: false, pending: null });
  });
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
    location.hash = "";
  });

  /** A box's spoken name: its row's own words (the row is the tree item). */
  const nameOf = (el: HTMLElement) => el.textContent ?? "";

  it("names each box by its visible words (WCAG 2.5.3)", async () => {
    const tree = await openTree();
    for (const item of within(tree).getAllByRole("treeitem")) {
      // The row holds only its own words; its children sit in the group it owns.
      expect(item.querySelector("[role=treeitem]")).toBeNull();
      const shown = [...item.querySelectorAll(".pd-label, .pd-hint")].map((s) => s.textContent).join(" ");
      expect(item.textContent!.startsWith(shown)).toBe(true);
      expect(item.hasAttribute("aria-label")).toBe(false);
      if (item.getAttribute("aria-expanded") === "true") expect(document.getElementById(item.getAttribute("aria-owns")!)?.getAttribute("role")).toBe("group");
    }
  }, 20_000);

  const openTree = async () => {
    location.hash = "#/edit?path=/";
    render(<App />);
    return screen.findByRole("tree", { name: "The page, top to bottom" }, { timeout: 8000 });
  };

  it("opens on This page with the page drawn as a tree, one box reachable by Tab", async () => {
    const tree = await openTree();
    const items = within(tree).getAllByRole("treeitem");
    expect(items.length).toBeGreaterThan(1);
    expect(items.filter((i) => i.tabIndex === 0)).toHaveLength(1);
    expect(items[0]!.getAttribute("aria-level")).toBe("1");
  }, 20_000);

  it("walks with the arrows and selects with Enter, which opens the block's settings", async () => {
    const tree = await openTree();
    const [first] = within(tree).getAllByRole("treeitem");
    first!.focus();
    fireEvent.keyDown(first!, { key: "ArrowDown" });
    await waitFor(() => expect(document.activeElement?.getAttribute("aria-level")).toBe("2"));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    await waitFor(() => expect(document.activeElement).toBe(first));
    fireEvent.keyDown(first!, { key: "ArrowLeft" });
    await waitFor(() => expect(first!.getAttribute("aria-expanded")).toBe("false"));
    fireEvent.keyDown(first!, { key: "Enter" });
    expect(await screen.findByRole("navigation", { name: "Path" })).toBeTruthy();
  }, 20_000);

  it("moves a section with Alt+Down, keeps focus on it and marks it changed", async () => {
    const tree = await openTree();
    const before = within(tree).getAllByRole("treeitem").filter((i) => i.getAttribute("aria-level") === "1");
    const name = nameOf(before[0]!);
    before[0]!.focus();
    fireEvent.keyDown(before[0]!, { key: "ArrowDown", altKey: true });
    await waitFor(() => {
      const after = within(tree).getAllByRole("treeitem").filter((i) => i.getAttribute("aria-level") === "1");
      expect(nameOf(after[1]!)).toMatch(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    });
    await waitFor(() => expect(document.activeElement?.getAttribute("aria-level")).toBe("1"));
    expect(nameOf(document.activeElement as HTMLElement)).toMatch(/, changed$/);
    expect(document.activeElement?.querySelector(".pd-dot")).toBeTruthy();
  }, 20_000);

  const sections = (tree: HTMLElement) => within(tree).getAllByRole("treeitem").filter((i) => i.getAttribute("aria-level") === "1");

  it("Undo pressed right after a change takes back that change", async () => {
    const tree = await openTree();
    await new Promise((ok) => setTimeout(ok, 400)); // the page as opened is in the history
    const ids = () => sections(tree).map((i) => i.dataset.key);
    const before = ids();
    fireEvent.keyDown(sections(tree)[0]!, { key: "ArrowDown", altKey: true });
    await waitFor(() => expect(ids()).not.toEqual(before));
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(ids()).toEqual(before));
  }, 20_000);

  it("Delete removes the box the keyboard is on, whichever block was selected, and keeps the keyboard in the drawing", async () => {
    const tree = await openTree();
    const [first, second] = sections(tree).map((i) => i.dataset.key!);
    const count = sections(tree).length;
    const row = (key: string) => tree.querySelector<HTMLElement>(`[data-key="${key}"]`);
    row(first!)!.focus();
    fireEvent.keyDown(row(first!)!, { key: "ArrowDown", altKey: true }); // selects or moves the first
    await waitFor(() => expect(sections(tree)[1]!.dataset.key).toBe(first));
    row(second!)!.focus();
    fireEvent.keyDown(row(second!)!, { key: "Delete" });
    await waitFor(() => expect(row(second!)).toBeNull());
    expect(row(first!)).toBeTruthy();
    expect(sections(tree)).toHaveLength(count - 1);
    await waitFor(() => expect(document.activeElement?.getAttribute("role")).toBe("treeitem"));
  }, 20_000);
});

describe("F108 wiring and look", () => {
  const rail = readFileSync("apps/admin/src/app-frame/rail.tsx", "utf8");
  const css = readFileSync("apps/admin/src/page-drawing/page-drawing.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const app = readFileSync("apps/admin/src/App.tsx", "utf8");

  it("replaces Puck's outline in This page", () => {
    expect(rail).toMatch(/<PageDrawing \/>/);
    expect(rail).not.toMatch(/outlinePlugin/);
  });

  it("opens both editors on This page", () => {
    expect(app.match(/plugin: \{ current: [^}]*"this-page"/g)).toHaveLength(2);
  });

  it("outlines the found block on the canvas and the box in sodium, and keeps the blue focus ring", () => {
    expect(css).toMatch(/\[data-crust-find\] \{ outline: 3px solid var\(--app-sun-line\)/);
    expect(css).toMatch(/\.pd-item\.is-found \{ border-color: var\(--app-sun-line\)/);
    expect(css).toMatch(/\.pd-row:focus-visible \{ outline: 3px solid var\(--app-acc\)/);
  });

  it("columns sit side by side; rows are 44px on touch", () => {
    expect(css).toMatch(/\.pd-cols \{ grid-template-columns: repeat\(var\(--pd-cols, 2\), minmax\(0, 1fr\)\)/);
    expect(css).toMatch(/@media \(pointer: coarse\) \{\s*\.pd-row \{ min-height: 44px; \}/);
  });
});
