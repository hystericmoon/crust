import type { ComponentData } from "@puckeditor/core";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { config, type Components } from "./config";
import { defaultTokens } from "./tokens";
import { findSectionLayout } from "./layouts";
import { motionCss } from "./motion";
import { blockName, markableFields } from "./placeholders";
import { needsShowpiecesCss, SHOWPIECES_CSS, wordsCopy } from "./showpieces";

type Render = (props: Record<string, unknown>) => ReactNode;
function html(name: keyof Components, props: Record<string, unknown> = {}) {
  const block = config.components[name];
  const render = block.render as unknown as Render;
  return renderToStaticMarkup(<>{render({ id: `${name}-1`, ...block.defaultProps, ...props, puck: { isEditing: false } })}</>);
}
const withMotion = (motion: string) => ({ ...defaultTokens, style: { ...defaultTokens.style, motion } as typeof defaultTokens.style });
const built = (id: string): [ComponentData] => findSectionLayout(id)!.build() as [ComponentData];
const blocksIn = (items: ComponentData[]): ComponentData[] =>
  items.flatMap((b) => [b, ...blocksIn(Object.values(b.props).filter(Array.isArray).flat().filter((x): x is ComponentData => !!x && typeof x === "object" && "type" in x))]);

describe("F103 showpieces: in the builder", () => {
  it("lists Image reveal and Moving words in a Showpieces group, with plain names", () => {
    expect(config.categories?.showpieces).toEqual({ title: "Showpieces", components: ["ImageReveal", "MovingWords", "SidewaysGallery", "PinnedStory"] });
    expect(config.components.ImageReveal.label).toBe("Image reveal");
    expect(config.components.MovingWords.label).toBe("Moving words");
    expect(blockName("ImageReveal")).toBe("Image reveal");
    expect(blockName("MovingWords")).toBe("Moving words");
  });

  it("the reveal's photo is a placeholder to replace, like other photos", () => {
    expect(markableFields.ImageReveal).toContainEqual(expect.objectContaining({ field: "src", kind: "photo" }));
  });

  it("has four ready-made sections under Showpieces in Add section", () => {
    for (const id of ["show-hero-full", "show-hero-video", "show-reveal", "show-words"]) expect(findSectionLayout(id)?.category).toBe("Showpieces");
  });
});

describe("F103 hero (a full-screen Section)", () => {
  it("fills the screen, carries the header, has a photo, an H1 and light parallax", () => {
    const [s] = built("show-hero-full");
    expect(s.type).toBe("Section");
    expect(s.props).toMatchObject({ height: "full", headerOver: true, parallax: true, bgKind: "photo", valign: "bottom" });
    expect(String(s.props.imageSrc)).not.toBe("");
    expect(blocksIn([s]).some((b) => b.type === "Heading" && b.props.level === "h1")).toBe(true);
  });

  it("the video hero keeps a still photo first and waits for a clip", () => {
    const [s] = built("show-hero-video");
    expect(s.props).toMatchObject({ bgKind: "video", videoSrc: "", height: "full", headerOver: true });
    expect(String(s.props.imageSrc)).not.toBe("");
    expect(s.props.tint).toBe("strong");
  });

  it("eases the first section's photo back only as the visitor scrolls away (exit range), inside the motion guards", () => {
    expect(motionCss(defaultTokens)).toBe("");
    const css = motionCss(withMotion("subtle"));
    const rule = css.slice(css.indexOf("#content > section.cr-section.cr-parallax:first-of-type > .cr-section-media"));
    expect(rule).toMatch(/animation: cr-hero-ease linear both; animation-timeline: view\(\); animation-range: exit 0% exit 100%;/);
    // Only inside "no preference" for motion and where the browser links animation to scrolling.
    expect(css.indexOf("@media (prefers-reduced-motion: no-preference)")).toBeLessThan(css.indexOf("cr-hero-ease linear"));
    expect(css.indexOf("@supports (animation-timeline: view())")).toBeLessThan(css.indexOf("cr-hero-ease linear"));
    expect(motionCss(withMotion("lively"))).toContain("translateY(16%) scale(1.08)");
  });
});

describe("F103 Image reveal", () => {
  it("shows the whole photo with its description and caption", () => {
    const out = html("ImageReveal", { src: "/p.jpg", alt: "A hut on a pass", caption: "Day three.", shape: "tall" });
    expect(out).toContain('<figure class="cr-reveal cr-reveal-tall">');
    expect(out).toContain('alt="A hut on a pass"');
    expect(out).toContain("<figcaption>Day three.</figcaption>");
  });

  it("leaves a missing description out so the publish check flags it", () => {
    expect(html("ImageReveal", { src: "/p.jpg", alt: "  " })).not.toContain("alt=");
  });

  it("asks for a photo when there is none, and never publishes an unsafe address", () => {
    expect(html("ImageReveal")).toContain("Choose a photo");
    expect(html("ImageReveal", { src: "javascript:alert(1)", alt: "x" })).not.toContain("javascript:");
    expect(html("ImageReveal", { shape: "weird", src: "/p.jpg" })).toContain("cr-reveal-wide");
  });

  it("is never hidden at rest: the still CSS has no clip, and the opening clip starts as a framed card, not empty", () => {
    expect(SHOWPIECES_CSS).not.toMatch(/clip-path|opacity|animation/);
    const css = motionCss(withMotion("lively"));
    expect(css).toMatch(/@keyframes cr-reveal-open \{ from \{ clip-path: inset\(7\.2% 12% /);
    expect(css).toContain("animation-range: entry 0% cover 50%");
    // The reveal and the words have their own motion: the usual entrance and photo fade leave them alone.
    expect(css).toContain(".cr-reveal, .cr-words");
    expect(css).toContain(".cr-section img:not(.cr-section-media, .cr-reveal-media, .cr-sideways-media, .cr-story-photo, .cr-logos img)");
  });
});

describe("F103 Moving words", () => {
  it("is read once: the repeats that fill the moving line are drawn by CSS, not written in the page", () => {
    const out = html("MovingWords", { text: "Slow travel <b>", size: "big", direction: "right" });
    expect(out).toContain('class="cr-words cr-words-big cr-words-right"');
    // The words appear once as text; the repeats live only in an attribute the moving CSS draws.
    expect(out).toContain('<p class="cr-words-line" data-copy=" · Slow travel &lt;b&gt; · Slow travel &lt;b&gt;">Slow travel &lt;b&gt;</p>');
    expect(wordsCopy("A")).toBe(" · A · A");
    // Drawn with empty alternative text, so screen readers and contrast checks skip them.
    expect(motionCss(withMotion("subtle"))).toContain('.cr-words-line::after { content: attr(data-copy) / ""; }');
  });

  it("asks for words when empty", () => {
    expect(html("MovingWords", { text: "  " })).toContain("Type a short line of words");
  });

  it("wraps and stays still unless motion is on and allowed; moves only with the scroll", () => {
    // Still: no repeats, no nowrap, no animation.
    expect(SHOWPIECES_CSS).not.toContain("attr(data-copy)");
    expect(SHOWPIECES_CSS).not.toContain("nowrap");
    const css = motionCss(withMotion("subtle"));
    const supports = css.indexOf("@supports (animation-timeline: view())");
    expect(css.indexOf("white-space: nowrap")).toBeGreaterThan(supports);
    expect(css).toContain("animation-timeline: --cr-words; animation-range: cover;");
    // Scroll-linked, never a timed loop that would need a pause button (WCAG 2.2.2).
    const words = css.slice(css.indexOf("F103: one line"), css.indexOf(".cr-words-line::after"));
    expect(words).not.toMatch(/infinite|\d+(\.\d+)?s linear/);
  });
});

describe("F103 CSS on published pages", () => {
  it("is added only to pages that show a reveal or moving words", () => {
    expect(needsShowpiecesCss(html("ImageReveal", { src: "/p.jpg", alt: "x" }))).toBe(true);
    expect(needsShowpiecesCss(html("MovingWords"))).toBe(true);
    expect(needsShowpiecesCss('<div class="cr-section">')).toBe(false);
    expect(needsShowpiecesCss('<div class="cr-wordsmith">')).toBe(false);
  });
});
