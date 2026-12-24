// @vitest-environment happy-dom
/** F092: the Styles panel: order, and nothing lost from the old Site settings screen. */
import { defaultTokens, migrateChrome, type SiteChrome } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { railPlugins } from "../app-frame/rail";
import { MyLayoutsProvider } from "../layouts/mine";
import { LinkedSectionsProvider } from "../linked/store";
import { SiteStyleContext, type SiteStyle } from "../sections/site-style";
import { groups } from "../settings/SiteSettings";
import { bundledLoader } from "../templates/collect";
import { StylesPanelContext, type StylesPanelState } from "./context";
import { timeline } from "../undo/timeline";
import { StylesPanel } from "./StylesPanel";

beforeEach(() => void vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 }))));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const chrome: SiteChrome = migrateChrome({ name: "Studio" } as never, []);
function setup(over: Partial<StylesPanelState> = {}, style: Partial<SiteStyle> = {}, ui: React.ReactElement = <StylesPanel />) {
  const s: SiteStyle = { tokens: defaultTokens, setTokens: vi.fn(), dirty: false, save: async () => "", discard: vi.fn(), ...style };
  const p: StylesPanelState = {
    site: { name: "Studio <b>Nine</b>", language: "en" },
    details: { name: "Studio <b>Nine</b>", language: "en", seo: {} },
    onDetailsChange: vi.fn(),
    detailsDirty: false,
    chrome,
    onChromeChange: vi.fn(),
    chromeDirty: false,
    keepSampleWords: vi.fn(),
    pages: [],
    address: "https://example.com",
    onAddressChange: vi.fn(),
    addressDirty: false,
    templateLoader: bundledLoader,
    githubOn: false,
    save: vi.fn(async () => "Site settings saved."),
    discard: vi.fn(),
    ...over,
  };
  render(
    <MyLayoutsProvider githubOn={false}>
      <LinkedSectionsProvider githubOn={false}>
        <SiteStyleContext.Provider value={s}>
          <StylesPanelContext.Provider value={p}>{ui}</StylesPanelContext.Provider>
        </SiteStyleContext.Provider>
      </LinkedSectionsProvider>
    </MyLayoutsProvider>,
  );
  return { s, p };
}
const open = (name: RegExp | string) => fireEvent.click(screen.getByRole("button", { name }));

describe("styles-panel: the panel", () => {
  it("has one Styles heading (A112), then Fine-tune, then Header & footer", () => {
    setup();
    expect(screen.getAllByRole("heading", { name: "Styles" })).toHaveLength(1);
    const heads = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(heads).toEqual(["Fine-tune", "Header & footer"]);
    const order = (a: string, b: string) =>
      screen.getByRole("heading", { level: 3, name: a }).compareDocumentPosition(screen.getByRole("heading", { level: 3, name: b })) & Node.DOCUMENT_POSITION_FOLLOWING;
    expect(order("Fine-tune", "Header & footer")).toBeTruthy();
  });

  it("lists every Fine-tune group and the header and footer, one open at a time", () => {
    setup();
    for (const n of ["Colours", "Type", "Buttons", "Cards", "Links", "Spacing and shape", "Motion", "Section styles", "Header and menu", "Footer"]) {
      expect(screen.getByRole("button", { name: new RegExp(`^${n}`) }).getAttribute("aria-expanded")).toBe("false");
    }
    open(/^Colours/);
    expect(screen.getByRole("button", { name: /^Colours/ }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByLabelText("Pick Primary colour")).toBeTruthy();
    open(/^Motion/);
    expect(screen.getByRole("button", { name: /^Colours/ }).getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("radio", { name: "Subtle" })).toBeTruthy();
  });

  it("keeps the old controls: colours edit tokens, spacing and radius are there, header and footer edit the chrome", () => {
    const { s } = setup();
    open(/^Colours/);
    fireEvent.change(document.getElementById("color-primary") as HTMLInputElement, { target: { value: "#112233" } });
    expect(s.setTokens).toHaveBeenCalled();
    open(/^Spacing and shape/);
    expect(document.getElementById("radius")).toBeTruthy();
    expect(document.getElementById("maxWidth")).toBeTruthy();
    expect(document.getElementById("spacing-md")).toBeTruthy();
    open(/^Header and menu/);
    expect(screen.getByText(/Shown at the top of every page/)).toBeTruthy();
    open(/^Footer/);
    expect(screen.getByText(/Shown at the bottom of every page/)).toBeTruthy();
  });

  it("applies a style card and points to the one Undo (F138)", () => {
    const { s } = setup();
    const card = document.querySelectorAll<HTMLElement>(".st-look")[1]!;
    fireEvent.click(card);
    expect(s.setTokens).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/applied\. Undo brings back the look you had\./)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Undo style/ })).toBeNull();
    // Once undone, the panel no longer says the look is applied.
    const letGo = timeline.onSite(() => {});
    act(() => {
      timeline.recordSite({ tokens: defaultTokens, chrome }, { tokens: { ...defaultTokens, colors: { ...defaultTokens.colors, primary: "#112233" } }, chrome });
      timeline.undo();
    });
    expect(screen.queryByText(/brings back the look you had/)).toBeNull();
    letGo();
    timeline.clear();
  });

  it("saves and discards through the screen's own functions; Save is blocked on a bad field", async () => {
    const { p } = setup({}, { dirty: true });
    expect(screen.getByText("Unsaved changes")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(p.save).toHaveBeenCalledTimes(1);
    window.confirm = vi.fn(() => true);
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(p.discard).toHaveBeenCalled();
    open(/^Spacing and shape/);
    fireEvent.change(document.getElementById("radius") as HTMLInputElement, { target: { value: "9999" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save" })));
    expect(p.save).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Fix the field marked in red/)).toBeTruthy();
  });
});

describe("styles-panel: nothing from Site settings is lost", () => {
  it("every old group is in the panel or on the Settings screen", () => {
    const inPanel = ["presets", "colours", "typography", "buttons", "cards", "links", "motion", "section-styles", "header", "footer", "spacing", "shape"];
    const onScreen = ["theme-pack", "template", "address"];
    expect(groups.map((g) => g.id).sort()).toEqual([...inPanel, ...onScreen].sort());
  });

  it("Your site shows the Styles panel, one place at a time, and F143: no settings or people any more", () => {
    const plugins = railPlugins({ pages: () => [], hrefFor: () => "#", stylesPanel: () => <p>STYLES</p> });
    const Site = plugins.find((p) => p.name === "your-site")!.render!;
    render(<Site />);
    expect(screen.queryByRole("button", { name: /^(Site settings|People)/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Styles/ }));
    expect(screen.getByText("STYLES")).toBeTruthy();
    expect(screen.queryByText("Open styles")).toBeNull();
  });

  it("uses only app tokens for colour", () => {
    const css = readFileSync("apps/admin/src/styles-panel/styles-panel.css", "utf8");
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
  });
});
