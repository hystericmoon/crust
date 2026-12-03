import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { config, type Components } from "./config";
import { defaultTokens } from "./tokens";
import { motionCss } from "./motion";
import { needsShowpiecesCss, SHOWPIECES_CSS } from "./showpieces";
import { SIDEWAYS_PINNED_CSS, sidewaysLimits, storyLimits } from "./sideways-pinned";

type Render = (props: Record<string, unknown>) => ReactNode;
function html(name: keyof Components, props: Record<string, unknown> = {}, isEditing = false) {
  const block = config.components[name];
  const render = block.render as unknown as Render;
  return renderToStaticMarkup(<>{render({ id: `${name}-1`, ...block.defaultProps, ...props, puck: { isEditing } })}</>);
}
const withMotion = (motion: string) => ({ ...defaultTokens, style: { ...defaultTokens.style, motion } as typeof defaultTokens.style });
const photo = (n: number, extra: Record<string, unknown> = {}) => ({ src: `/p${n}.jpg`, alt: `Photo ${n}`, caption: "", ...extra });
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

describe("F104 Sideways gallery", () => {
  it("renders a list with one item per photo that has a source, and sets --cr-n", () => {
    const out = html("SidewaysGallery", { images: [photo(1), photo(2), photo(3)] });
    expect(out).toContain('<ul class="cr-sideways-track" role="list">');
    expect(count(out, /<li>/g)).toBe(3);
    expect(out).toContain("--cr-n:3");
  });

  it("drops photos without a source on the page, but shows placeholders in the builder", () => {
    const images = [photo(1), { src: "", alt: "", caption: "" }, photo(3), { src: "  ", alt: "", caption: "" }];
    const live = html("SidewaysGallery", { images });
    expect(count(live, /<li>/g)).toBe(2);
    expect(live).not.toContain("Choose a photo");
    expect(live).toContain("--cr-n:2");
    const editing = html("SidewaysGallery", { images }, true);
    expect(count(editing, /<li>/g)).toBe(4);
    expect(count(editing, /Choose a photo/g)).toBe(2);
    expect(editing).toContain("--cr-n:4");
  });

  it("takes at most 12 photos", () => {
    expect(sidewaysLimits.max).toBe(12);
    const images = Array.from({ length: 15 }, (_, i) => photo(i + 1));
    const out = html("SidewaysGallery", { images });
    expect(count(out, /<li>/g)).toBe(12);
    expect(out).toContain("--cr-n:12");
  });

  it("leaves a missing description out, trims a present one", () => {
    const out = html("SidewaysGallery", { images: [photo(1, { alt: "  " }), photo(2, { alt: "  A hut  " }), photo(3, { alt: undefined })] });
    expect(count(out, /alt=/g)).toBe(1);
    expect(out).toContain('alt="A hut"');
  });

  it("shows a caption only when it has words", () => {
    const out = html("SidewaysGallery", { images: [photo(1, { caption: "  Day one " }), photo(2, { caption: "   " }), photo(3)] });
    expect(count(out, /<figcaption>/g)).toBe(1);
    expect(out).toContain("<figcaption>Day one</figcaption>");
  });

  it("falls back to wide for an unknown shape, and honours tall", () => {
    const images = [photo(1), photo(2), photo(3)];
    expect(html("SidewaysGallery", { images, shape: "weird" })).toContain('class="cr-sideways cr-sideways-wide"');
    expect(html("SidewaysGallery", { images, shape: "tall" })).toContain('class="cr-sideways cr-sideways-tall"');
  });

  it("asks for photos when the list is empty", () => {
    const out = html("SidewaysGallery", { images: [] });
    expect(out).toContain("Add photos to the sideways gallery");
    expect(out).not.toContain("cr-sideways-track");
    expect(html("SidewaysGallery", { images: "nope" })).toContain("Add photos");
  });

  it("never publishes an unsafe address", () => {
    const out = html("SidewaysGallery", { images: [photo(1, { src: "javascript:alert(1)" }), photo(2), photo(3)] });
    expect(out).not.toContain("javascript:");
  });
});

describe("F104 Pinned story", () => {
  const steps = [
    { title: "One", text: "First." },
    { title: "Two", text: "Second." },
  ];

  it("puts the photo first, then an ordered list of steps", () => {
    const out = html("PinnedStory", { src: "/p.jpg", alt: "A lake", steps });
    expect(out.indexOf("cr-story-photo")).toBeGreaterThan(-1);
    expect(out.indexOf("cr-story-photo")).toBeLessThan(out.indexOf('<ol class="cr-story-steps" role="list">'));
    expect(count(out, /<li class="cr-story-step">/g)).toBe(2);
    expect(out).toContain('alt="A lake"');
  });

  it("uses the chosen title level, and h3 for anything invalid", () => {
    for (const level of ["h2", "h3", "h4"]) expect(html("PinnedStory", { steps, titleLevel: level })).toContain(`<${level}>One</${level}>`);
    const bad = html("PinnedStory", { steps, titleLevel: "script" });
    expect(bad).toContain("<h3>One</h3>");
    expect(bad).not.toContain("<script");
  });

  it("drops empty steps and takes at most 6", () => {
    const withEmpty = html("PinnedStory", { steps: [...steps, { title: " ", text: "" }] });
    expect(count(withEmpty, /cr-story-step"/g)).toBe(2);
    expect(storyLimits.max).toBe(6);
    const many = Array.from({ length: 9 }, (_, i) => ({ title: `S${i}`, text: "t" }));
    expect(count(html("PinnedStory", { steps: many }), /cr-story-step"/g)).toBe(6);
  });

  it("asks for a photo when there is none, and never publishes an unsafe address", () => {
    expect(html("PinnedStory", { src: "", steps })).toContain("Choose a photo");
    const out = html("PinnedStory", { src: "javascript:alert(1)", alt: "x", steps });
    expect(out).not.toContain("javascript:");
  });

  it("leaves a missing description out, trims a present one", () => {
    expect(html("PinnedStory", { src: "/p.jpg", alt: "  ", steps })).not.toContain("alt=");
    expect(html("PinnedStory", { src: "/p.jpg", alt: " A lake ", steps })).toContain('alt="A lake"');
  });

  it("falls back to left for an unknown side", () => {
    expect(html("PinnedStory", { steps, side: "middle" })).toContain('class="cr-story cr-story-left"');
    expect(html("PinnedStory", { steps, side: "right" })).toContain('class="cr-story cr-story-right"');
  });

  it("escapes the words", () => {
    const out = html("PinnedStory", { steps: [{ title: "<i>t</i>", text: "<b>x</b>" }] });
    expect(out).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(out).toContain("&lt;i&gt;t&lt;/i&gt;");
    expect(out).not.toContain("<b>");
  });

  it("asks for a step when there are none", () => {
    expect(html("PinnedStory", { steps: [] })).toContain("Add a step of words");
  });
});

describe("F104 CSS on published pages", () => {
  it("is added only to pages that show these blocks", () => {
    expect(needsShowpiecesCss('<div class="cr-sideways cr-sideways-wide">')).toBe(true);
    expect(needsShowpiecesCss('<div class="cr-story cr-story-left">')).toBe(true);
    expect(needsShowpiecesCss('<div class="cr-storyline">')).toBe(false);
    expect(needsShowpiecesCss('<div class="cr-sidewaysx">')).toBe(false);
  });

  it("is part of the showpieces CSS", () => {
    expect(SHOWPIECES_CSS).toContain(SIDEWAYS_PINNED_CSS);
  });

  it("the still version never pins or moves", () => {
    expect(SIDEWAYS_PINNED_CSS).not.toContain("position: sticky");
    expect(SIDEWAYS_PINNED_CSS).not.toContain("animation");
  });

  it("keeps each photo's shape: a library photo's height attribute never stretches it", () => {
    // Library photos carry width and height attributes; without height: auto the height attribute wins over aspect-ratio.
    expect(SIDEWAYS_PINNED_CSS).toMatch(/\.cr-sideways-media[^{]*\{[^}]*height: auto; aspect-ratio: 4 \/ 3/);
    expect(SIDEWAYS_PINNED_CSS).toMatch(/\.cr-story-photo[^{]*\{[^}]*height: auto; aspect-ratio: 16 \/ 9/);
  });
});

describe("F104 motion", () => {
  it("is empty with Motion off", () => {
    expect(motionCss(withMotion("off"))).toBe("");
  });

  it.each(["subtle", "lively"])("%s: scroll-linked, pinned, inside the motion guards", (level) => {
    const css = motionCss(withMotion(level));
    const noPref = css.indexOf("@media (prefers-reduced-motion: no-preference)");
    const supports = css.indexOf("@supports (animation-timeline: view())");
    expect(noPref).toBeGreaterThan(-1);
    expect(supports).toBeGreaterThan(noPref);
    for (const part of ["cr-sideways-slide", "position: sticky", "animation-timeline: --cr-sideways"]) {
      expect(css).toContain(part);
      expect(css.indexOf(part)).toBeGreaterThan(supports);
    }
    expect(css.indexOf("@keyframes cr-sideways-slide")).toBeGreaterThan(supports);
  });

  it("lively scrolls less per photo than subtle", () => {
    expect(motionCss(withMotion("subtle"))).toContain("var(--cr-n, 4) * 50vh");
    expect(motionCss(withMotion("lively"))).toContain("var(--cr-n, 4) * 40vh");
    expect(motionCss(withMotion("lively"))).not.toContain("* 50vh");
  });

  it("the usual entrance and photo fade leave these blocks alone", () => {
    const css = motionCss(withMotion("subtle"));
    expect(css).toContain(".cr-reveal, .cr-words, .cr-sideways, .cr-story");
    expect(css).toContain(".cr-section img:not(.cr-section-media, .cr-reveal-media, .cr-sideways-media, .cr-story-photo, .cr-logos img)");
  });
});

describe("F104 in the builder", () => {
  it("has both blocks, listed under Showpieces", () => {
    expect(config.components.SidewaysGallery).toBeDefined();
    expect(config.components.PinnedStory).toBeDefined();
    expect(config.categories?.showpieces?.components).toEqual(expect.arrayContaining(["SidewaysGallery", "PinnedStory"]));
  });
});
