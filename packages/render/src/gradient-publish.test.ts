import { assertGradientsRead, defaultTokens, gradientFindings, gradientProblem, gradientReads, resolveSectionStyle, sectionStyleIds, colorRoles, type SiteTokens } from "@crust/blocks";
import { describe, expect, it } from "vitest";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { readSiteContent, renderSite, type ContentSource } from "./site";
import { gradientGroup } from "./template-strict";
import { templateFromContent } from "./content-template";

const folder: ContentSource = { read: (p) => readFile(join("content", p), "utf8").catch(() => null), list: (sub) => readdir(join("content", sub)).catch(() => [] as string[]) };
const block = (type: string, props: Record<string, unknown>) => ({ type, props: { id: type.toLowerCase(), ...props } });
const gradientSection = (background: string, to: string) => block("Section", { background, paddingY: "lg", bgKind: "gradient", gradient: { to, direction: "down" }, content: [block("Heading", { text: "Hi", level: "h1" })] });

/** A (style, end colour) pair that reads and one that doesn't, for the default colours. */
const pairs = sectionStyleIds.flatMap((s) => colorRoles.map((to) => ({ s, to, reads: gradientReads(defaultTokens, s, to) })));
const good = pairs.find((p) => p.reads)!;
const bad = pairs.find((p) => !p.reads)!;

describe("gradient check at publish (F121)", () => {
  it("has both a reading and a failing gradient to test with", () => {
    expect(good).toBeTruthy();
    expect(bad).toBeTruthy();
  });

  it("finds nothing when the gradient reads", () => {
    expect(gradientFindings(defaultTokens, [gradientSection(good.s, good.to)], 'Page "Home"')).toEqual([]);
    expect(() => assertGradientsRead(defaultTokens, [gradientSection(good.s, good.to)], 'Page "Home"')).not.toThrow();
  });

  it("names the page and section, the contrast and how to fix it", () => {
    const content = [block("Section", { background: "background", content: [] }), block("Section", { background: "background", content: [] }), gradientSection(bad.s, bad.to)];
    const [f] = gradientFindings(defaultTokens, content, 'Page "About"');
    expect(f!.message).toMatch(/^Page "About", section 3 \(Gradient\): .+ is \d\.\d:1; it needs (4\.5|3):1\. Pick .+ in Section → Background\.$/);
    expect(f!.problem).toEqual(gradientProblem(defaultTokens, bad.s as never, bad.to as never));
  });

  it("agrees with the builder's own check (gradientReads)", () => {
    for (const p of pairs) expect(gradientFindings(defaultTokens, [gradientSection(p.s, p.to)], "x").length > 0).toBe(!p.reads);
  });

  it("finds a gradient inside a column and numbers it by its top-level section", () => {
    const nested = block("Section", { background: "background", content: [block("Columns", { columns: [gradientSection(bad.s, bad.to)] })] });
    expect(gradientFindings(defaultTokens, [nested], 'Page "Home"')[0]!.where).toBe('Page "Home", section 1 (Gradient)');
  });

  it("catches a colour change: the same gradient reads before and fails after", () => {
    const style = "dark";
    const to = colorRoles.find((r) => gradientReads(defaultTokens, style, r) && defaultTokens.colors[r].toUpperCase() !== resolveSectionStyle(defaultTokens, style).bg.toUpperCase())!;
    expect(to).toBeTruthy();
    const content = [gradientSection(style, to)];
    expect(gradientFindings(defaultTokens, content, "p")).toEqual([]);
    // The owner changes that site colour to the colour of the section's own words.
    const changed: SiteTokens = { ...defaultTokens, colors: { ...defaultTokens.colors, [to]: resolveSectionStyle(defaultTokens, style).ink } };
    expect(gradientFindings(changed, content, "p").length).toBe(1);
  });

  it("stops renderSite with the message, and the template check shows the same message", async () => {
    const content = await readSiteContent(folder);
    const first = content.pages[0]!;
    const broken = { ...content, pages: [{ ...first, page: { ...first.page, puck: { ...first.page.puck, content: [...first.page.puck.content, gradientSection(bad.s, bad.to)] } } }, ...content.pages.slice(1)] };
    const n = first.page.puck.content.length + 1;
    expect(() => renderSite(broken as never, "")).toThrow(new RegExp(`Page "${first.page.title}", section ${n} \\(Gradient\\): .* Section → Background\\.`));
    const { template } = await templateFromContent("content");
    const t = { ...template, pages: broken.pages.map(({ page }) => page) } as never;
    const item = gradientGroup(t).items[0]!;
    expect(item.status).toBe("fail");
    expect(item.detail![0]).toMatch(/section \d+ \(Gradient\)/);
  });

  it("content/ renders (every gradient in it reads)", async () => {
    const content = await readSiteContent(folder);
    expect(() => renderSite(content, "")).not.toThrow();
  });
});
