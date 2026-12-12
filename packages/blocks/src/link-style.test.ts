import { describe, expect, it } from "vitest";
import { AA, contrastRatio } from "./contrast";
import { mixHex } from "./section-styles";
import { applyLook, styleLooks } from "./style-library";
import { HIGHLIGHT_SHARE, highlightShare, styleOptionsCss } from "./style-options";
import { defaultTokens, type SiteTokens } from "./tokens";

const highlight = (t: SiteTokens, scope = "") => styleOptionsCss({ ...t, style: { ...t.style, linkStyle: "highlight" } }, scope);
const journal = styleLooks.find((l) => l.id === "journal")!;

/** The tint a highlighted link gets: the card's text colour at HIGHLIGHT_SHARE% over the card's own colour. */
const tint = (ink: string, bg: string, link: string) => mixHex(ink, bg, highlightShare(link, ink, bg) / 100);

describe("link-style: highlight takes the card's tint (F122)", () => {
  it("on the default background it is the text colour at low alpha", () => {
    const css = highlight(defaultTokens);
    expect(css).toContain(`--cr-link-bg: color-mix(in srgb, var(--cr-color-text) ${HIGHLIGHT_SHARE}%, transparent);`);
    expect(css).not.toContain("currentColor");
  });

  it("stays see-through, so a tinted card shows through it", () => {
    const css = highlight(defaultTokens);
    expect(css).toMatch(/\.cr-bg-surface \{ --cr-link-bg: color-mix\(in srgb, var\(--cr-color-text\) \d+%, transparent\)/);
    expect(css).toMatch(/\.cr-bg-primary \{ --cr-link-bg: color-mix\(in srgb, var\(--cr-color-onPrimary\)/);
    expect(css).toMatch(/\.cr-style-dark \{ --cr-link-bg: color-mix\(in srgb, var\(--cr-sec-ink\)/);
    // card rules come after section rules so the innermost surface wins
    expect(css.indexOf(".cr-bg-surface")).toBeGreaterThan(css.indexOf(".cr-style-dark"));
  });

  it("the other link styles are untouched", () => {
    const css = styleOptionsCss({ ...defaultTokens, style: { ...defaultTokens.style, linkStyle: "thick" } });
    expect(css).toContain("--cr-link-bg: none;");
    expect(css).not.toContain("--cr-sec-ink");
  });

  it("scopes its rules in the editor preview", () => {
    expect(highlight(defaultTokens, ".preview")).toContain(".preview .cr-bg-surface { --cr-link-bg");
  });

  it("backs the tint off on a card where the link colour would stop reading", () => {
    // Link colour only just reads on the card: any tint at all would push it under 4.5:1.
    expect(highlightShare("#767676", "#000000", "#FFFFFF")).toBe(0);
    expect(highlightShare("#1A1A1A", "#1A1A1A", "#F6D44C")).toBe(HIGHLIGHT_SHARE);
  });

  it("on a yellow card the tint is a shade of that yellow, not grey", () => {
    const t = tint("#1A1A1A", "#F6D44C", "#1A1A1A");
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16)) as [number, number, number];
    expect(r).toBeGreaterThan(b * 2);
    expect(g).toBeGreaterThan(b * 2);
    expect(contrastRatio("#1A1A1A", t)).toBeGreaterThanOrEqual(AA);
  });

  it("link text keeps 4.5:1 on its tint across every look, on every card background", () => {
    for (const l of styleLooks) {
      for (const v of l.variations) {
        const c = applyLook(defaultTokens, l, v).colors;
        for (const [bg, ink, link] of [
          [c.background, c.text, c.primary],
          [c.surface, c.text, c.primary],
          [c.primary, c.onPrimary, c.onPrimary],
        ] as const) {
          if (contrastRatio(link, bg) < AA) continue; // the colours themselves already fail; not this feature's job
          expect(contrastRatio(link, tint(ink, bg, link)), `${l.name} ${v.name}`).toBeGreaterThanOrEqual(AA);
        }
      }
    }
  });

  it("Journal (a highlight look) keeps body text readable on its tint", () => {
    for (const v of journal.variations) {
      const c = applyLook(defaultTokens, journal, v).colors;
      for (const bg of [c.background, c.surface]) expect(contrastRatio(c.text, tint(c.text, bg, c.text))).toBeGreaterThanOrEqual(AA);
    }
  });
});
