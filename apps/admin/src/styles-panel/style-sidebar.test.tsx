// @vitest-environment happy-dom
/** F111: the Style panel in the sidebar: changed dots and Reset, contrast beside every colour, "Show every element". */
import { checkContrast, defaultTokens, migrateChrome, sectionStyleIds, sectionStylesOf, type SiteChrome, type SiteTokens } from "@crust/blocks";
import { renderPage } from "@crust/render";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MyLayoutsProvider } from "../layouts/mine";
import { LinkedSectionsProvider } from "../linked/store";
import { SiteStyleContext, type SiteStyle } from "../sections/site-style";
import { changedColours, groupChanged, resetColour, resetGroup } from "./changes";
import { StylesPanelContext, type StylesPanelState } from "./context";
import { SpecimenOverlay, SpecimenSwitch, setSpecimen, specimenOn, specimenPage } from "./Specimen";
import { StylesPanel } from "./StylesPanel";

beforeEach(() => void vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 }))));
afterEach(() => {
  cleanup();
  act(() => setSpecimen(false));
  vi.unstubAllGlobals();
});

const chrome: SiteChrome = migrateChrome({ name: "Studio" } as never, []);
const edited: SiteTokens = {
  ...defaultTokens,
  colors: { ...defaultTokens.colors, primary: "#ffee00" },
  radius: defaultTokens.radius + 6,
};

function setup(style: Partial<SiteStyle> = {}) {
  const s: SiteStyle = { tokens: defaultTokens, setTokens: vi.fn(), dirty: false, save: async () => "", discard: vi.fn(), ...style };
  const p = {
    site: { name: "Studio", language: "en" },
    details: { name: "Studio", language: "en", seo: {} },
    onDetailsChange: vi.fn(),
    detailsDirty: false,
    chrome,
    onChromeChange: vi.fn(),
    chromeDirty: false,
    pages: [],
    address: "https://example.com",
    onAddressChange: vi.fn(),
    addressDirty: false,
    templateLoader: async () => null,
    githubOn: false,
    save: vi.fn(async () => "Saved."),
    discard: vi.fn(),
  } as unknown as StylesPanelState;
  render(
    <MyLayoutsProvider githubOn={false}>
      <LinkedSectionsProvider githubOn={false}>
        <SiteStyleContext.Provider value={s}>
          <StylesPanelContext.Provider value={p}>
            <StylesPanel />
          </StylesPanelContext.Provider>
        </SiteStyleContext.Provider>
      </LinkedSectionsProvider>
    </MyLayoutsProvider>,
  );
  return s;
}

describe("style-sidebar: what changed", () => {
  it("finds the changed groups and colours against what is saved", () => {
    expect(groupChanged(edited, defaultTokens, "colours")).toBe(true);
    expect(groupChanged(edited, defaultTokens, "spacing")).toBe(true);
    expect(groupChanged(edited, defaultTokens, "type")).toBe(false);
    expect(groupChanged(edited, undefined, "colours")).toBe(false);
    expect(changedColours(edited, defaultTokens)).toEqual(["primary"]);
    // Case alone is not a change.
    expect(changedColours({ ...defaultTokens, colors: { ...defaultTokens.colors, text: defaultTokens.colors.text.toUpperCase() } }, defaultTokens)).toEqual([]);
  });

  it("resets one group or one colour and leaves the rest of the draft", () => {
    const back = resetGroup(edited, defaultTokens, "spacing");
    expect(back.radius).toBe(defaultTokens.radius);
    expect(back.colors.primary).toBe("#ffee00");
    const typed: SiteTokens = { ...edited, style: { ...edited.style, buttonShape: "pill", typeScale: "dramatic" } as unknown as SiteTokens["style"] };
    const buttons = resetGroup(typed, defaultTokens, "buttons");
    expect(buttons.style?.buttonShape).toBe(defaultTokens.style?.buttonShape);
    expect((buttons.style as Record<string, unknown>).typeScale).toBe("dramatic");
    expect(resetColour(edited, defaultTokens, "primary").colors).toEqual(defaultTokens.colors);
  });

  it("counts Main button under Buttons and puts it back with Buttons' Reset", () => {
    const looks = sectionStylesOf(defaultTokens);
    const other = looks.background.button === "outline" ? "soft" : "outline";
    const main: SiteTokens = { ...edited, sectionStyles: { ...looks, background: { ...looks.background, button: other }, surface: { ...looks.surface, button: other } } };
    expect(groupChanged(main, defaultTokens, "buttons")).toBe(true);
    const back = resetGroup(main, defaultTokens, "buttons");
    expect(groupChanged(back, defaultTokens, "buttons")).toBe(false);
    expect(groupChanged(back, defaultTokens, "section-styles")).toBe(false);
    expect(back.colors.primary).toBe("#ffee00");
    // Only the shape changed: Reset leaves the section styles alone.
    const shaped: SiteTokens = { ...defaultTokens, style: { ...defaultTokens.style, buttonShape: "pill" } };
    expect(resetGroup(shaped, defaultTokens, "buttons").sectionStyles).toBe(defaultTokens.sectionStyles);
  });

  it("does not mark Colours as changed for upper case alone", () => {
    const upper: SiteTokens = { ...defaultTokens, colors: { ...defaultTokens.colors, primary: defaultTokens.colors.primary.toUpperCase() } };
    expect(groupChanged(upper, defaultTokens, "colours")).toBe(false);
  });
});

describe("style-sidebar: the panel", () => {
  it("marks a changed group with a dot that is also said, and offers Reset for it", () => {
    const s = setup({ tokens: edited, saved: defaultTokens });
    const colours = screen.getByRole("button", { name: /^Colours/ });
    expect(colours.textContent).toMatch(/, changed/);
    expect(screen.getByRole("button", { name: /^Type/ }).textContent).not.toMatch(/changed/);
    expect(screen.queryByRole("button", { name: "Reset Type" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reset Spacing and shape" }));
    const next = (s.setTokens as ReturnType<typeof vi.fn>).mock.calls[0]![0] as SiteTokens;
    expect(next.radius).toBe(defaultTokens.radius);
    expect(next.colors.primary).toBe("#ffee00");
    expect(screen.getAllByRole("status")[0]!.textContent).toContain("Spacing and shape put back to what is saved.");
  });

  it("marks nothing when nothing is saved to compare with", () => {
    setup({ tokens: edited });
    expect(screen.queryByRole("button", { name: /^Reset/ })).toBeNull();
  });

  it("shows contrast results beside every colour, with the ratio and Pass or Fails in words", () => {
    setup({ tokens: edited, saved: defaultTokens });
    fireEvent.click(screen.getByRole("button", { name: /^Colours/ }));
    const results = checkContrast(edited.colors);
    const primary = screen.getByRole("list", { name: "Contrast for Primary" });
    const mine = results.filter((r) => r.fg === "primary" || r.bg === "primary");
    expect(within(primary).getAllByRole("listitem")).toHaveLength(mine.length);
    const fails = mine.find((r) => !r.passes)!;
    expect(within(primary).getByText(fails.label).parentElement?.textContent).toContain(`${fails.ratio.toFixed(1)}:1 Fails`);
    expect(screen.getByRole("list", { name: "Contrast for Text" }).textContent).toContain("Pass");
  });

  it("resets one colour from beside it", () => {
    const s = setup({ tokens: edited, saved: defaultTokens });
    fireEvent.click(screen.getByRole("button", { name: /^Colours/ }));
    expect(screen.getByText(`Changed from ${defaultTokens.colors.primary}`)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reset Primary" }));
    expect(((s.setTokens as ReturnType<typeof vi.fn>).mock.calls[0]![0] as SiteTokens).colors).toEqual(defaultTokens.colors);
  });
});

describe("style-sidebar: Show every element", () => {
  it("is a toggle button that marks the page and turns off when the panel closes", () => {
    const { unmount } = render(<SpecimenSwitch />);
    const sw = screen.getByRole("button", { name: "Show every element" });
    expect(sw.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(sw);
    expect(sw.getAttribute("aria-pressed")).toBe("true");
    expect(document.documentElement.hasAttribute("data-specimen")).toBe(true);
    unmount();
    expect(specimenOn()).toBe(false);
    expect(document.documentElement.hasAttribute("data-specimen")).toBe(false);
  });

  it("draws one section per section style, with every heading level, text, a link, buttons and cards", () => {
    const html = renderPage({ name: "Studio", language: "en", baseUrl: "https://example.com", header: chrome.header, footer: chrome.footer, tokens: defaultTokens } as never, specimenPage(), "");
    expect((specimenPage().puck.content as unknown[]).length).toBe(sectionStyleIds.length);
    for (const tag of ["<h1", "<h2", "<h3", "<h4"]) expect(html).toContain(tag);
    expect(html).toContain("link in the text");
    expect(html).toContain("Primary button");
    expect(html).toContain("Secondary button");
    expect(html).toContain("Another card");
    expect(html).not.toContain("<script");
  });

  it("covers the canvas with the specimen, in a frame that runs no scripts, until Back to the page", async () => {
    const canvas = document.createElement("div");
    canvas.className = "Puck";
    canvas.innerHTML = '<div class="_PuckCanvas_abc"></div>';
    document.body.append(canvas);
    render(<SpecimenOverlay site={{ name: "Studio", language: "en", baseUrl: "https://example.com", header: chrome.header, footer: chrome.footer } as never} tokens={defaultTokens} />);
    expect(screen.queryByTitle("Every element in your styles")).toBeNull();
    await act(async () => setSpecimen(true));
    const frame = screen.getByTitle("Every element in your styles");
    expect(frame.getAttribute("sandbox")).toBe("");
    expect(frame.getAttribute("srcdoc")).toContain("Every element in your styles");
    expect(canvas.querySelector(".sp-specimen")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Back to the page" }));
    expect(screen.queryByTitle("Every element in your styles")).toBeNull();
    canvas.remove();
  });
});
