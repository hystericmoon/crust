// @vitest-environment happy-dom
/** F112 part A: one add-section gallery with a kind filter, Mine, and where it lands (after the selected section, top, bottom). */
import { config, type SavedLayout } from "@crust/blocks";
import type { ComponentData, Config, Data } from "@puckeditor/core";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findById } from "../keyboard/moves";
import { LayoutInserters } from "../layouts/LayoutGallery";
import { openLayoutGallery } from "../layouts/library";
import { takeReturn, clearReturn } from "../page-drawing/return";
import { AddGallery } from "./AddGallery";
import { placeIndex, startPlacement } from "./place";

const announce = vi.hoisted(() => vi.fn());
vi.mock("../keyboard/KeyboardEditing", async (orig) => ({ ...(await orig<typeof import("../keyboard/KeyboardEditing")>()), announce }));

const saved = vi.hoisted(() => ({ layouts: [] as unknown[] }));
vi.mock("../layouts/mine", async (orig) => {
  const real = await orig<typeof import("../layouts/mine")>();
  return {
    ...real,
    useMyLayouts: () => ({
      layouts: saved.layouts,
      loadError: null,
      where: "your site",
      reload: () => undefined,
      save: async () => null,
      rename: async () => null,
      remove: async () => null,
    }),
  };
});

vi.mock("@puckeditor/core", async (orig) => ({
  ...(await orig<typeof import("@puckeditor/core")>()),
  useGetPuck: () => () => fake,
  createUsePuck: () => (selector: (s: unknown) => unknown) => selector({ appState: { data }, config: cfg, selectedItem: fake.selectedItem }),
}));

const cfg = config as unknown as Config;
const block = (type: string, id: string, text?: string): ComponentData => ({
  type,
  props: { ...(cfg.components[type]?.defaultProps ?? {}), id, ...(text ? { text } : {}) },
});
const section = (id: string, heading: string): ComponentData => ({
  type: "Section",
  props: { ...(cfg.components.Section?.defaultProps ?? {}), id, content: [block("Heading", `${id}-h`, heading)] },
});
let data: Data;
let selected: string | null;
const dispatch = vi.fn();
const fake = {
  get appState() {
    return { data, ui: { itemSelector: null } };
  },
  config: cfg,
  dispatch,
  get selectedItem() {
    return selected ? (findById(data, selected)?.item ?? null) : null;
  },
  getItemById: (id: string) => findById(data, id)?.item,
  getSelectorForId: (id: string) => {
    const at = findById(data, id);
    return at ? { index: at.index, zone: at.zone } : undefined;
  },
};

const mineSection: SavedLayout = { id: "my-band", name: "My band", kind: "section", savedAt: "2026-12-01T10:00:00Z", content: [section("x", "Band")] };
const minePage: SavedLayout = { id: "my-page", name: "My landing", kind: "page", savedAt: "2026-12-02T10:00:00Z", content: [section("y", "One"), section("z", "Two")] };

beforeEach(() => {
  data = { root: { props: {} }, content: [section("hero", "Welcome"), section("about", "About us"), section("end", "Say hello")] };
  selected = null;
  saved.layouts = [];
  dispatch.mockReset();
  dispatch.mockImplementation((a: { type: string; data?: Data }) => {
    if (a.type === "setData" && a.data) data = a.data;
  });
  announce.mockReset();
  clearReturn();
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

const frames = () => act(async () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r())))));
const openAt = async (index: number | null = null) => {
  render(<AddGallery />);
  await act(async () => openLayoutGallery(index));
};
const dialog = () => document.querySelector<HTMLDialogElement>(".ag-dialog")!;
const pickFirst = () => fireEvent.click(dialog().querySelector("button.lg-card-button")!);
const addButton = () => within(dialog()).getByRole("button", { name: /^Add|^Use this design/ }) as HTMLButtonElement;
const inserted = () => dispatch.mock.calls.find(([a]) => a.type === "setData")?.[0] as { data: Data; recordHistory: boolean } | undefined;
const ids = (content: ComponentData[]) => content.map((c) => String(c.props.id));
const putIt = () => screen.getByRole("radiogroup", { name: "Put it" });

describe("the add-section gallery", () => {
  it("has a name, Layouts / Mine / Linked tabs, a search and one kind list (a radio group, not a wall of buttons)", async () => {
    await openAt();
    expect(screen.getByRole("heading", { name: "Add a section" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Layouts" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: /^Mine/ })).toBeTruthy();
    expect(screen.getByRole("radio", { name: /^Linked/ })).toBeTruthy();
    expect(screen.getByRole("searchbox", { name: "Search layouts" })).toBeTruthy();
    const kinds = screen.getByRole("radiogroup", { name: "Kind of section" });
    const radios = within(kinds).getAllByRole("radio");
    expect(radios[0]!.textContent).toMatch(/^All sections \(\d+\)$/);
    expect(radios.at(-1)!.textContent).toMatch(/^Whole pages \(\d+\)$/);
    // One Tab stop for the whole list.
    expect(radios.filter((r) => r.tabIndex === 0)).toHaveLength(1);
    expect(screen.getByRole("region", { name: "Kind" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Layouts" })).toBeTruthy();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("filters by kind (click or arrow keys) and by search", async () => {
    await openAt();
    const kinds = screen.getByRole("radiogroup", { name: "Kind of section" });
    fireEvent.click(within(kinds).getByRole("radio", { name: /^Hero \(/ }));
    const metas = [...dialog().querySelectorAll(".lg-card-meta")].map((m) => m.textContent);
    expect(metas.length).toBeGreaterThan(0);
    expect(new Set(metas)).toEqual(new Set(["Hero"]));
    expect(dialog().querySelector(".lg-count")!.textContent).toMatch(/in Hero$/);
    fireEvent.keyDown(kinds, { key: "ArrowDown" });
    expect(within(kinds).getByRole("radio", { checked: true }).textContent).toMatch(/^Showpieces/);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search layouts" }), { target: { value: "zzzzzz" } });
    expect(screen.getByText(/No layouts match/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show all" }));
    expect(within(kinds).getByRole("radio", { checked: true }).textContent).toMatch(/^All sections/);
  });

  it("Whole pages shows page layouts and says it adds all their sections", async () => {
    await openAt();
    fireEvent.click(screen.getByRole("radio", { name: /^Whole pages/ }));
    expect(screen.getByText(/adds all its sections at once/)).toBeTruthy();
    expect(dialog().querySelector(".lg-grid.is-pages")).toBeTruthy();
  });

  it("Mine lists your saved layouts, filters sections from whole pages, and adds a copy", async () => {
    saved.layouts = [mineSection, minePage];
    await openAt();
    fireEvent.click(screen.getByRole("radio", { name: "Mine (2)" }));
    expect(screen.getByRole("region", { name: "Your saved layouts" })).toBeTruthy();
    const names = () => [...dialog().querySelectorAll(".lg-card-name")].map((n) => n.textContent);
    expect(names().sort()).toEqual(["My band", "My landing"]);
    const what = screen.getByRole("radiogroup", { name: "What you saved" });
    fireEvent.click(within(what).getByRole("radio", { name: "Whole pages" }));
    expect(names()).toEqual(["My landing"]);
    fireEvent.click(within(what).getByRole("radio", { name: "Sections" }));
    expect(names()).toEqual(["My band"]);
    pickFirst();
    fireEvent.click(addButton());
    const content = inserted()!.data.content;
    expect(content).toHaveLength(4);
    expect(content[3]!.props.id).not.toBe("x");
    expect(announce.mock.calls[0]![0]).toMatch(/^Added your layout “My band”/);
  });

  it("Mine says what to do when nothing is saved", async () => {
    await openAt();
    fireEvent.click(screen.getByRole("radio", { name: "Mine" }));
    expect(dialog().textContent).toMatch(/Nothing saved yet/);
  });
});

describe("where it lands", () => {
  it("defaults to after the selected section, and adds it there", async () => {
    selected = "hero-h";
    await openAt();
    const after = within(putIt()).getByRole("radio", { name: "After “Welcome”" });
    expect(after.getAttribute("aria-checked")).toBe("true");
    expect(document.getElementById("ag-where")!.textContent).toMatch(/^Adds between “Welcome” and “About us”/);
    pickFirst();
    fireEvent.click(addButton());
    const content = ids(inserted()!.data.content);
    expect(content[0]).toBe("hero");
    expect(content.slice(-2)).toEqual(["about", "end"]);
    expect(content).toHaveLength(4);
  });

  it("At the top puts it first", async () => {
    selected = "about";
    await openAt();
    fireEvent.click(within(putIt()).getByRole("radio", { name: "At the top" }));
    pickFirst();
    fireEvent.click(addButton());
    const content = ids(inserted()!.data.content);
    expect(content.slice(1)).toEqual(["hero", "about", "end"]);
    expect(announce.mock.calls[0]![0]).toMatch(/It is at the top of the page\./);
  });

  it("At the bottom puts it last", async () => {
    selected = "hero";
    await openAt();
    fireEvent.click(within(putIt()).getByRole("radio", { name: "At the bottom" }));
    pickFirst();
    fireEvent.click(addButton());
    const content = ids(inserted()!.data.content);
    expect(content.slice(0, 3)).toEqual(["hero", "about", "end"]);
    expect(content).toHaveLength(4);
    expect(announce.mock.calls[0]![0]).toMatch(/It is at the bottom of the page\./);
  });

  it("with nothing selected, it starts at the bottom and offers no 'After'", async () => {
    await openAt();
    const radios = within(putIt()).getAllByRole("radio");
    expect(radios.map((r) => r.textContent)).toEqual(["At the top", "At the bottom"]);
    expect(within(putIt()).getByRole("radio", { checked: true }).textContent).toBe("At the bottom");
  });

  it("the last box visited in the page drawing counts as the selected section", async () => {
    document.body.insertAdjacentHTML("beforeend", `<div class="pd-tree" role="tree"><div role="treeitem" tabindex="0" data-key="about">About</div></div>`);
    render(<AddGallery />);
    act(() => document.querySelector<HTMLElement>('[data-key="about"]')!.focus());
    await act(async () => openLayoutGallery(null));
    expect(within(putIt()).getByRole("radio", { checked: true }).textContent).toBe("After “About us”");
  });

  it("a + spot on the canvas opens with that place chosen", async () => {
    document.body.innerHTML = `<div data-puck-dropzone="root:default-zone"><div data-puck-component="Section"></div><div data-puck-component="Section"></div><div data-puck-component="Section"></div></div>`;
    const box = document.createElement("div");
    document.body.append(box);
    render(<LayoutInserters document={document} />);
    render(<AddGallery />, { container: box });
    await frames();
    await act(async () => fireEvent.click(document.querySelectorAll<HTMLButtonElement>(".lg-insert")[1]!));
    expect(within(putIt()).getByRole("radio", { checked: true }).textContent).toBe("After “Welcome”");
  });

  it("works out the index for each choice", () => {
    const content = data.content as ComponentData[];
    expect(startPlacement(content, null, "about-h")).toEqual({ place: "after", anchor: "about" });
    expect(startPlacement(content, null, "end")).toEqual({ place: "bottom", anchor: null });
    expect(startPlacement(content, 0, null)).toEqual({ place: "top", anchor: null });
    expect(startPlacement(content, 3, "hero")).toEqual({ place: "bottom", anchor: "hero" });
    expect(placeIndex(content, { place: "after", anchor: "hero" })).toBe(1);
    expect(placeIndex(content, { place: "top", anchor: "hero" })).toBe(0);
    expect(placeIndex(content, { place: "bottom", anchor: "hero" })).toBe(3);
    expect(placeIndex(content, { place: "after", anchor: "gone" })).toBe(3);
  });

  it("an empty page needs no choice", async () => {
    data = { root: { props: {} }, content: [] };
    await openAt();
    expect(screen.queryByRole("radiogroup", { name: "Put it" })).toBeNull();
    expect(screen.getByText("It goes on this empty page.")).toBeTruthy();
  });
});

describe("after adding", () => {
  it("is one Undo step, closes, shows the page drawing with the keyboard on the new box, and says so", async () => {
    selected = "hero";
    await openAt();
    pickFirst();
    expect(addButton().disabled).toBe(false);
    fireEvent.click(addButton());
    const set = inserted()!;
    expect(set.recordHistory).toBe(true);
    const newId = String(set.data.content[1]!.props.id);
    expect(dialog().hasAttribute("open")).toBe(false);
    // The settings close and This page shows, so the drawing (not the settings) has the new box.
    const ui = dispatch.mock.calls.find(([a]) => a.type === "setUi")![0].ui;
    expect(ui).toMatchObject({ itemSelector: null, plugin: { current: "this-page" }, leftSideBarVisible: true });
    expect(takeReturn()).toBe(newId);
    // The drawing draws the new box; the keyboard lands on it.
    document.body.insertAdjacentHTML("beforeend", `<div class="pd-tree" role="tree"><div role="treeitem" tabindex="-1" data-key="${newId}">New</div></div>`);
    await frames();
    expect(document.activeElement?.getAttribute("data-key")).toBe(newId);
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce.mock.calls[0]![0]).toMatch(/^Added .+ It is after “Welcome”\. Enter opens its settings\.$/);
  });

  it("with no page drawing on screen, selects the new section on the canvas instead", async () => {
    await openAt();
    pickFirst();
    fireEvent.click(addButton());
    const newId = String(inserted()!.data.content[3]!.props.id);
    await frames();
    const selects = dispatch.mock.calls.filter(([a]) => a.type === "setUi" && a.ui.itemSelector);
    expect(selects).toHaveLength(1);
    expect(selects[0]![0].ui.itemSelector).toEqual({ index: 3, zone: "root:default-zone" });
    expect(takeReturn()).toBeNull();
    expect(newId).toBeTruthy();
  });

  it("Add stays off until a picture is chosen; choosing does not add", async () => {
    await openAt();
    expect(addButton().disabled).toBe(true);
    pickFirst();
    expect(inserted()).toBeUndefined();
    expect(screen.getByText(/^Chosen: /)).toBeTruthy();
  });
});
