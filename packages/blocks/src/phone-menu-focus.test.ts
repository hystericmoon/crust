// F130: what the template audit found in the shared CSS stays fixed.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
const rule = (selector: string) => css.split("\n").find((l) => l.startsWith(selector)) ?? "";

describe("template audit fixes (F130)", () => {
  it("the open phone menu steps aside while the keyboard is on the page (WCAG 2.4.11)", () => {
    expect(css).toContain("body:has(:is(main, .cr-site-footer) :focus-visible:not(input, textarea, select)) .cr-nav-phone[open] > .cr-nav { display: none; }");
    // Text fields only where there's a mouse, or Menu couldn't open on a phone while a field has focus.
    expect(css).toMatch(/@media \(hover: hover\) \{\s+body:has\(:is\(main, \.cr-site-footer\) :focus-visible\) \.cr-nav-phone\[open\] > \.cr-nav \{ display: none; \}/);
  });

  it("Send and Search keep the button border that outlined looks rely on", () => {
    for (const s of ['.cr-form button[type="submit"]', ".cr-search-row button"]) {
      expect(rule(s)).not.toBe("");
      expect(rule(s)).not.toContain("border: 0");
    }
  });
});
