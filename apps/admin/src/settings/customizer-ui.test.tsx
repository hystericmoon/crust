// @vitest-environment happy-dom
import { applyLook, defaultTokens, findLook, type SiteTokens } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { openDesign, partStatus } from "../design/harness.test-helper";
import type { DesignGroup } from "../app-frame/SiteNav";
import { groupForElement } from "./pick";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

let design: ReturnType<typeof openDesign>;
const setup = (group: DesignGroup, tokens: SiteTokens = defaultTokens) => void (design = openDesign(group, { tokens }));

describe("customizer: a click on the preview", () => {
  it("knows which group styles each part of the page", () => {
    document.body.innerHTML = `<header class="cr-site-header"><a id="n">Menu</a></header><a class="cr-button"><span id="b">Go</span></a><div class="cr-card"><p id="c">x</p><a class="cr-card-link" id="l">More</a></div><h2 class="cr-heading" id="h">Hi</h2><p id="p">t</p>`;
    const group = (id: string) => groupForElement(document.getElementById(id)!);
    expect(["n", "b", "c", "l", "h", "p"].map(group)).toEqual(["site-header", "buttons", "cards", "links", "fonts", null]);
    document.body.innerHTML = "";
  });
});

describe("customizer: the new options", () => {
  it("sets heading sizes, weight and spacing", () => {
    setup("fonts");
    const sizes = screen.getByRole("radiogroup", { name: "Heading sizes" });
    expect(within(sizes).getByRole("radio", { name: "Balanced" }).getAttribute("aria-checked")).toBe("true");
    act(() => fireEvent.click(within(sizes).getByRole("radio", { name: "Dramatic" })));
    act(() => fireEvent.click(within(screen.getByRole("radiogroup", { name: "Heading weight" })).getByRole("radio", { name: "Heavy" })));
    act(() => fireEvent.click(within(screen.getByRole("radiogroup", { name: "Heading letter spacing" })).getByRole("radio", { name: "Tight" })));
    expect(design.tokens().style).toEqual({ typeScale: "dramatic", headingWeight: 800, headingTracking: "tight" });
  });

  it("arrow keys move between choices", () => {
    setup("cards");
    const group = screen.getByRole("radiogroup", { name: "Card style" });
    act(() => fireEvent.keyDown(within(group).getByRole("radio", { name: "Flat" }), { key: "ArrowRight" }));
    expect(design.tokens().style?.cardStyle).toBe("outline");
  });

  it("Main button sets Page and Muted sections together; Primary and Dark keep theirs", () => {
    setup("buttons");
    act(() => fireEvent.click(within(screen.getByRole("radiogroup", { name: "Button shape" })).getByRole("radio", { name: "Pill" })));
    act(() => fireEvent.click(within(screen.getByRole("radiogroup", { name: "Main button" })).getByRole("radio", { name: "Soft" })));
    expect(design.tokens().style?.buttonShape).toBe("pill");
    expect(design.tokens().sectionStyles).toMatchObject({ background: { button: "soft" }, surface: { button: "soft" }, primary: { button: "inverse" }, dark: { button: "inverse" } });
  });

  it("says when Page and Muted differ, and keeps the choice reachable by Tab", () => {
    setup("buttons", { ...defaultTokens, sectionStyles: { background: { bg: "background", button: "solid" }, surface: { bg: "surface", button: "outline" }, primary: { bg: "primary", button: "inverse" }, dark: { bg: "text", button: "inverse" } } });
    expect(screen.getByText(/use different button looks now/)).toBeTruthy();
    const radios = within(screen.getByRole("radiogroup", { name: "Main button" })).getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "false", "false"]);
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1]);
  });

  it("links stay underlined: the help says why", () => {
    setup("links");
    expect(screen.getByText(/never rely on colour alone/)).toBeTruthy();
    act(() => fireEvent.click(screen.getByRole("radio", { name: "Highlight" })));
    expect(design.tokens().style?.linkStyle).toBe("highlight");
  });
});

describe("customizer: style library (F072)", () => {
  it("applies the whole look", () => {
    setup("styles");
    act(() => fireEvent.click(screen.getByRole("button", { name: /^Studio/ })));
    const studio = findLook("studio")!;
    expect(design.tokens().colors).toEqual(studio.variations[0]!.colors);
    expect(design.tokens().style?.buttonShape).toBe("square");
    expect(design.tokens().radius).toBe(4);
    expect(screen.getByRole("button", { name: /^Studio/ }).getAttribute("aria-pressed")).toBe("true");
  });

  it("shows all 18 looks with their colourways, the current one checked", () => {
    const night = findLook("atelier")!;
    setup("styles", applyLook(defaultTokens, night, night.variations[2]));
    const list = screen.getByRole("region", { name: "Ready-made styles" });
    expect(within(list).getAllByRole("button").filter((b) => b.hasAttribute("aria-pressed"))).toHaveLength(18);
    expect(within(list).getByRole("button", { name: /^Atelier/ }).getAttribute("aria-pressed")).toBe("true");
    const dots = within(list).getByRole("radiogroup", { name: "Atelier colourway" });
    expect(within(dots).getAllByRole("radio").map((r) => r.getAttribute("aria-label"))).toEqual(["Stone", "Clay", "Night"]);
    expect(within(dots).getByRole("radio", { name: "Night" }).getAttribute("aria-checked")).toBe("true");
  });

  it("switches colourway in place", () => {
    setup("styles");
    const dots = screen.getByRole("radiogroup", { name: "Bistro colourway" });
    act(() => fireEvent.click(within(dots).getByRole("radio", { name: "Espresso" })));
    expect(design.tokens().colors).toEqual(findLook("bistro")!.variations[2]!.colors);
    expect(partStatus()).toMatch(/^Bistro, Espresso applied/);
  });
});

