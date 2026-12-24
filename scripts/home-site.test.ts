/** The Crust home page (home/page, written by hand) and the workflow that publishes it. */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

const PAGE = "home/page";
const DOWNLOADS = "https://crust-downloads.pages.dev";
const html = readFileSync(`${PAGE}/index.html`, "utf8");
const css = readFileSync(`${PAGE}/page.css`, "utf8");
const js = readFileSync(`${PAGE}/page.js`, "utf8");

const luminance = (hex: string) => {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** The six looks as the page's script lists them. */
const looks = [...js.matchAll(/\{ id: "(\w+)".*?paper: "(#\w+)", ink: "(#\w+)", main: "(#\w+)", on: "(#\w+)"/g)].map(([, id, paper, ink, main, on]) => ({ id: id!, paper: paper!, ink: ink!, main: main!, on: on! }));

describe("home page: words and links", () => {
  it("has one h1, headings in order, and a Download button to the downloads site", () => {
    const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => m[1]);
    expect(levels[0]).toBe("1");
    expect(levels.slice(1).every((l) => l === "2")).toBe(true);
    expect(html).toContain(`href="${DOWNLOADS}">Download cRust</a>`);
  });

  it("only links to Crust's own sites and to parts of itself", () => {
    const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]!);
    expect(links.length).toBeGreaterThan(8);
    for (const href of links) {
      if (href.startsWith("#")) expect(html, href).toContain(`id="${href.slice(1)}"`);
      else expect(href).toMatch(/^https:\/\/crust-(store|downloads|showcase)\.pages\.dev(\/|$)/);
    }
  });

  it("describes every picture, or hides it as decoration", () => {
    for (const [tag] of html.matchAll(/<img [^>]*>/g)) expect(tag).toMatch(/ alt="/);
  });
});

describe("home page: the six looks", () => {
  it("has a picture of the editor and of the phone for each one", () => {
    expect(looks).toHaveLength(6);
    for (const { id } of looks) for (const f of [`editor-${id}`, `editor-${id}-900`, `phone-${id}`]) expect(existsSync(`${PAGE}/img/${f}.webp`), f).toBe(true);
  });

  it("keeps words and buttons readable in every one (WCAG AA), with the same colours in the styles", () => {
    looks.forEach((l, n) => {
      expect(contrast(l.paper, l.ink), l.id).toBeGreaterThan(7);
      expect(contrast(l.main, l.on), l.id).toBeGreaterThan(4.5);
      const rule = n === 0 ? css.slice(css.indexOf(":root{")) : css.slice(css.indexOf(`[data-look="${n}"]`));
      const own = rule.slice(0, rule.indexOf("}"));
      expect(own).toContain(`--paper:${l.paper};`);
      expect(own).toContain(`--ink:${l.ink};`);
      expect(own).toContain(`--main:${l.main};`);
      expect(contrast(l.paper, /--soft:(#\w+)/.exec(own)![1]!), l.id).toBeGreaterThan(4.5);
    });
  });
});

describe("home page: motion", () => {
  it("can be paused, and starts still for people who asked for less motion", () => {
    expect(html).toMatch(/<button[^>]*id="pause"/);
    expect(js).toContain("let moving = !still.matches");
    expect(readFileSync(`${PAGE}/worlds.js`, "utf8")).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain(".still *,");
  });
});

describe("home page: files", () => {
  const out = join(mkdtempSync(join(tmpdir(), "crust-home-")), "site");
  const run = spawnSync("node", ["scripts/build-home.mjs", out], { encoding: "utf8" });

  it("builds to a folder where every file it asks for exists, at its own version", () => {
    expect(run.status, run.stderr).toBe(0);
    const built = readFileSync(join(out, "index.html"), "utf8");
    expect(built).toMatch(/page\.css\?v=\w{10}"/);
    expect(built).toMatch(/page\.js\?v=\w{10}"/);
    expect(readFileSync(join(out, "page.js"), "utf8")).toMatch(/worlds\.js\?v=\w{10}"/);
    // Not the sample code printed on the page.
    const asked = [...built.replace(/<pre>[\s\S]*?<\/pre>/g, "").matchAll(/(?:src|href)="((?!https?:|#)[^"?]+)/g), ...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]!);
    expect(asked.length).toBeGreaterThan(10);
    for (const f of asked) expect(existsSync(join(out, f)), f).toBe(true);
    for (const id of js.slice(js.indexOf("const SITES")).split("\n")[0]!.match(/"\w+"/g)!) expect(existsSync(join(out, `img/site-${id.slice(1, -1)}.webp`)), id).toBe(true);
    expect(existsSync(join(out, "img/share.jpg"))).toBe(true);
  });

  it("stays light: no picture over 200 KB", () => {
    for (const f of readdirSync(`${PAGE}/img`)) expect(statSync(`${PAGE}/img/${f}`).size, f).toBeLessThan(200_000);
  });

  it("only uses fonts Crust already ships, with their licence", () => {
    for (const f of readdirSync(`${PAGE}/fonts`)) expect(existsSync(`packages/blocks/fonts/${f}`), f).toBe(true);
    expect(existsSync(`${PAGE}/fonts/LICENSE.txt`)).toBe(true);
  });
});

describe("home page: the Publish home workflow", () => {
  const workflow = parse(readFileSync(".github/workflows/publish-home.yml", "utf8"));
  const steps: { name?: string; run?: string }[] = workflow.jobs.publish.steps;

  it("is started by hand only, and read-only on the repository", () => {
    expect(Object.keys(workflow.on)).toEqual(["workflow_dispatch"]);
    expect(workflow.permissions).toEqual({ contents: "read" });
  });

  it("builds, runs the accessibility check, then deploys, as the local script does", () => {
    const at = (name: string) => steps.findIndex((s) => s.name === name);
    expect(at("Build the page")).toBeGreaterThan(-1);
    expect(at("Build the page")).toBeLessThan(at("Accessibility check (stops the publish on serious issues)"));
    expect(at("Accessibility check (stops the publish on serious issues)")).toBeLessThan(at("Deploy to Cloudflare Pages"));
    expect(JSON.parse(readFileSync("package.json", "utf8")).scripts["publish:home"]).toBe(steps[at("Build the page")]!.run);
    for (const s of steps) expect(s.run ?? "").not.toMatch(/\$\{\{/);
  });

  it("looks for something only this page has when it checks the live address", () => {
    expect(steps.find((s) => s.name === "Check the live page")?.run).toContain(`id="world"`);
    expect(html).toContain('id="world"');
  });
});
