// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defaultTokens } from "@crust/blocks";
import { afterEach, describe, expect, it } from "vitest";
import { loadSavedTokens, saveTokens, TOKENS_KEY } from "../tokens-store";

afterEach(() => localStorage.clear());

describe("saved tokens (settings)", () => {
  it("round-trips through browser storage and ignores invalid data", () => {
    expect(loadSavedTokens(defaultTokens)).toBe(defaultTokens);
    const custom = { ...defaultTokens, radius: 2 };
    expect(saveTokens(custom)).toBe(true);
    expect(loadSavedTokens(defaultTokens)).toEqual(custom);
    localStorage.setItem(TOKENS_KEY, JSON.stringify({ ...defaultTokens, radius: "x" }));
    expect(loadSavedTokens(defaultTokens)).toBe(defaultTokens);
    localStorage.setItem(TOKENS_KEY, "{not json");
    expect(loadSavedTokens(defaultTokens)).toBe(defaultTokens);
  });
});

it("gives the colourway dots a 44px tall tap area on narrow screens (F072)", () => {
  const css = readFileSync(join(__dirname, "settings.css"), "utf8");
  expect(css).toMatch(/@media \(max-width: 899px\) \{ \.st-cw::after \{[^}]*inset: -10px -4px/);
});
