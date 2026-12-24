/** F111: what differs from the saved look, and Reset for one group or one colour. */
import { defaultTokens, sectionStylesOf, type SiteTokens } from "@crust/blocks";
import { describe, expect, it } from "vitest";
import { changedColours, groupChanged, resetColour, resetGroup } from "./changes";

const edited: SiteTokens = {
  ...defaultTokens,
  colors: { ...defaultTokens.colors, primary: "#ffee00" },
  radius: defaultTokens.radius + 6,
};

describe("styles: what changed", () => {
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
