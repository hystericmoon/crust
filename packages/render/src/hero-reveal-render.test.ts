import { defaultTokens, findSectionLayout, type Page, type Site } from "@crust/blocks";
import { describe, expect, it } from "vitest";
import { renderPage } from "./render";
import { withoutMenuScript } from "./menu-script.test-helper";

const site = (motion?: string): Site => ({
  name: "Fieldnote",
  baseUrl: "https://fieldnote.test",
  language: "en",
  tokens: motion ? { ...defaultTokens, style: { ...defaultTokens.style, motion } as Site["tokens"]["style"] } : defaultTokens,
});
const pageWith = (...ids: string[]): Page => ({
  path: "/",
  title: "Home",
  description: "Trips",
  puck: { root: { props: {} }, content: ids.flatMap((id) => findSectionLayout(id)!.build()) },
});

describe("F103 published", () => {
  it("adds the showpieces CSS only to pages that show one, and never a script for them", () => {
    const plain = renderPage(site("subtle"), pageWith("show-hero-full"), "");
    expect(plain).not.toContain(".cr-reveal-tall");
    const html = renderPage(site("subtle"), pageWith("show-hero-full", "show-reveal", "show-words"), "");
    expect(html).toContain(".cr-reveal-tall");
    expect(html).toContain('class="cr-words cr-words-giant cr-words-left"');
    expect(html).toContain("cr-hero-ease");
    expect(withoutMenuScript(html)).not.toContain("<script");
  });

  it("with Motion off the same page is still: no scroll effects at all", () => {
    const html = renderPage(site(), pageWith("show-hero-full", "show-reveal", "show-words"), "");
    expect(html).not.toContain("cr-hero-ease");
    expect(html).not.toContain("cr-reveal-open");
    expect(html).not.toContain("cr-words-left{");
    expect(html).not.toContain("attr(data-copy)");
  });

  it("the hero's H1 is the page's only H1 and the header sits on its photo", () => {
    const html = renderPage(site("subtle"), pageWith("show-hero-full", "show-words"), "");
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain("cr-header-over");
  });

  it("the video hero ships no video until a clip is pasted: the photo shows", () => {
    const html = renderPage(site("subtle"), pageWith("show-hero-video"), "");
    expect(html).not.toContain("<video");
    expect(html).toContain("cr-section-media");
  });
});
