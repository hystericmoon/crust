// F130: the phone fixes from the template audit (header button, figures, tables, spacing).
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { statsFitRow } from "./blocks-v3";
import { BLOCKS_V3_CSS } from "./blocks-v3-css";
import { SiteHeaderView, type SiteHeader } from "./chrome";
import { defaultHeader } from "./chrome-model";
import { HEADER_V2_CSS } from "./header-v2-css";

const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
const base = defaultHeader("Alder Row", []);
const header = (over: Partial<SiteHeader>): SiteHeader => ({ ...base, menu: [{ label: "About", href: "/about" }], cta: { label: "Book a visit", href: "/book" }, ...over });
const render = (h: SiteHeader) => renderToStaticMarkup(<>{SiteHeaderView({ header: h, path: "/" })}</>);
const count = (s: string, needle: string) => s.split(needle).length - 1;
const phoneMenu = (s: string) => s.slice(s.indexOf("<details class=\"cr-nav-phone"));

describe("the header button on phones", () => {
  for (const layout of ["classic", "centred", "left", "stacked", "split"] as const) {
    it(`${layout}: sits beside Menu, once in the wide menu and once for phones, never inside the menu`, () => {
      const out = render(header({ layout }));
      expect(count(out, "Book a visit")).toBe(2);
      expect(count(out, "cr-header-cta-phone")).toBe(1);
      expect(phoneMenu(out)).not.toContain("Book a visit");
      expect(out.indexOf("cr-header-cta-phone")).toBeLessThan(out.indexOf("<details class=\"cr-nav-phone"));
    });
  }
  it("button layout has one copy, shown at every width", () => {
    expect(count(render(header({ layout: "button" })), "Book a visit")).toBe(1);
    expect(HEADER_V2_CSS).not.toContain(".cr-header-button .cr-header-inner > .cr-header-cta { display: none; }");
  });
  it("a site without a button gets nothing new, and a button alone needs no Menu", () => {
    expect(render(header({ cta: { label: "", href: "" } }))).not.toContain("cr-header-cta");
    expect(render(header({ menu: [], search: false }))).not.toContain("<details");
  });
  it("only one copy is shown at any width, and the open menu never hides the focused one", () => {
    expect(css).toContain(".cr-nav-phone, .cr-header-cta-phone { display: none; }");
    expect(css).toMatch(/@media \(max-width: 767\.98px\) \{\s+\.cr-nav-wide \{ display: none; \}[\s\S]*\.cr-header-cta-phone \{ display: inline-flex; \}/);
    expect(css).toContain(".cr-header-inner:has(> .cr-header-cta:focus-visible) .cr-nav-phone[open] > .cr-nav,");
  });
});

describe("three figures on a phone", () => {
  const s = (value: string, label = "a day") => ({ value, label, detail: "" });
  it("share a row only when they are short enough", () => {
    expect(statsFitRow([s("62"), s("£480"), s("7 days")])).toBe(true);
    expect(statsFitRow([s("62"), s("8")])).toBe(false);
    expect(statsFitRow([s("Wednesdays"), s("8"), s("9")])).toBe(false);
    expect(statsFitRow([s("8", "photographed internationally"), s("8"), s("9")])).toBe(false);
    expect(BLOCKS_V3_CSS).toContain(".cr-stats-short { grid-template-columns: repeat(3, minmax(0, 1fr)); }");
  });
});

describe("tables and lists on a phone", () => {
  it("stacks wide tables without repeating the column names to screen readers", () => {
    expect(BLOCKS_V3_CSS).toContain('content: attr(data-label); content: attr(data-label) / "";');
    expect(BLOCKS_V3_CSS).toContain(".cr-table-stack thead { position: absolute;");
  });
  it("keeps a latest posts list inside its section, and styles the All posts link like other links", () => {
    expect(css).toContain(".cr-section .cr-section.cr-latest-posts > .cr-container { max-width: none; padding-inline: 0; }");
    expect(css).toContain(".cr-rich a, .cr-latest-all a {");
    expect(css).toContain(".cr-page-column > .cr-latest-posts > .cr-container,");
    expect(css).toContain(".cr-picture > source { display: none; }");
  });
});
