// @vitest-environment happy-dom
import { defaultTokens, type SiteTokens } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { openDesign } from "../design/harness.test-helper";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

let design: ReturnType<typeof openDesign>;
function setup(initial: SiteTokens = defaultTokens) {
  design = openDesign("fonts", { tokens: initial });
  return within(screen.getByRole("region", { name: "Fonts" }));
}
const pick = (card: ReturnType<typeof setup>, group: string, option: string) =>
  act(() => {
    fireEvent.click(within(card.getByRole("radiogroup", { name: group })).getByRole("radio", { name: option }));
  });

describe("type-styles in Design (F071)", () => {
  it("offers Light to Heavy and the new tighter spacings for headings", () => {
    const card = setup();
    const names = (group: string) => within(card.getByRole("radiogroup", { name: group })).getAllByRole("radio").map((r) => r.getAttribute("aria-label") ?? r.textContent);
    expect(names("Heading weight").join(" ")).toMatch(/Light.*Regular.*Medium.*Semibold.*Bold.*Heavy/);
    expect(names("Heading letter spacing").join(" ")).toMatch(/Tightest.*Tighter.*Tight.*Snug.*Normal.*Wide/);
  });

  it("sets the Display weight and spacing; unset, they show the heading's", () => {
    const card = setup({ ...defaultTokens, style: { headingWeight: 600 } });
    const checked = (group: string) => within(card.getByRole("radiogroup", { name: group })).getByRole("radio", { checked: true });
    expect(checked("Display heading weight").textContent).toContain("Semibold");
    pick(card, "Display heading weight", "Light");
    pick(card, "Display heading letter spacing", "Tightest");
    expect(design.tokens().style).toMatchObject({ headingWeight: 600, displayWeight: 300, displayTracking: "tightest" });
  });

  it("picks how small labels look", () => {
    const card = setup();
    pick(card, "Small labels", "Chip");
    expect(design.tokens().style?.labelStyle).toBe("chip");
    expect(card.getByText(/Mono and Chip use Geist Mono/)).toBeTruthy();
  });
});
