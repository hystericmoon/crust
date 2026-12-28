/** The cRust home page (home/page, written by hand), its inner pages (scripts/home-pages.mjs) and the workflow that publishes it. */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parse } from "yaml";
import { SECURITY_HEADERS } from "./site-headers.mjs";

const PAGE = "home/page";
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
  it("has one h1, headings in order, and a Download button", () => {
    const levels = [...html.matchAll(/<h([1-6])/g)].map((m) => m[1]);
    expect(levels[0]).toBe("1");
    expect(levels.slice(1).every((l) => l === "2")).toBe(true);
    expect(html).toContain('href="/download/">Download cRust</a>');
  });

  it("only links to its own pages and parts of itself", () => {
    const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]!);
    expect(links.length).toBeGreaterThan(8);
    for (const href of links) {
      if (href.startsWith("#")) expect(html, href).toContain(`id="${href.slice(1)}"`);
      else expect(href).toMatch(/^\/((templates|help|licence|download|templates\/showcase)\/)?$/);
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
  it("can be paused from the footer (owner, 2026-12-25), and starts still for people who asked for less motion", () => {
    expect(html.slice(html.indexOf("<footer"))).toMatch(/<button[^>]*id="motion"[^>]*>Pause motion</);
    expect(html.slice(0, html.indexOf("<footer"))).not.toContain("Pause motion");
    expect(readFileSync(`${PAGE}/motion.js`, "utf8")).toContain("moving: !still.matches");
    expect(readFileSync(`${PAGE}/worlds.js`, "utf8")).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain(".still *,");
  });
});

describe("home page: the moving background", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** The page's own script, in a browser whose graphics are `renderer` (null: no WebGL). */
  async function open(renderer: string | null) {
    const asked: string[] = [], lost = vi.fn(), later: (() => void)[] = [];
    const probe = {
      RENDERER: 1, getParameter: (n: number) => (n === 1 ? "WebKit WebGL" : renderer),
      getExtension: (n: string) => (n === "WEBGL_lose_context" ? { loseContext: lost } : { UNMASKED_RENDERER_WEBGL: 2 }),
    };
    vi.stubGlobal("window", {});
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("requestAnimationFrame", (f: () => void) => later.push(f));
    vi.stubGlobal("setTimeout", (f: () => void) => later.push(f));
    vi.stubGlobal("document", { createElement: () => ({ getContext: () => (renderer === null ? null : probe) }) });
    // @ts-expect-error A plain script for the page, without types.
    const { makeWorld } = await import("../home/page/worlds.js");
    const canvas = { hidden: false, getContext: () => { asked.push("webgl"); return null; } };
    const world = makeWorld(canvas as never, 0, undefined);
    const before = asked.length;
    while (later.length) later.shift()!();
    return { world, canvas, asked, before, lost };
  }

  it("never starts without a graphics card, and the page can still ask it things", async () => {
    for (const r of [null, "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)", "llvmpipe (LLVM 15.0.7, 256 bits)", "Microsoft Basic Render Driver"]) {
      const { world, canvas, asked, lost } = await open(r);
      expect(asked, String(r)).toEqual([]);
      expect(canvas.hidden).toBe(true);
      expect(lost).toHaveBeenCalledTimes(r === null ? 0 : 1);
      world.go(1, 0.5, 0); world.stop(); world.start(); world.show(false);
    }
  });

  it("starts on a real one, but only after the first paint, and gives the test context back", async () => {
    for (const r of ["Apple GPU", "Adreno (TM) 740", "Mali-G78", "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)"]) {
      const { asked, before, lost } = await open(r);
      expect(before, r).toBe(0);
      expect(asked, r).toEqual(["webgl"]);
      expect(lost).toHaveBeenCalledTimes(1);
    }
  });

  it("lies over a still picture of the same look, wide and tall, for every template", () => {
    for (const { id } of JSON.parse(readFileSync("store/list.json", "utf8")).templates) {
      for (const size of ["wide", "tall"]) expect(existsSync(`${PAGE}/img/world-${id}-${size}.webp`), `${id}: run node scripts/home-stills.mjs ${id}`).toBe(true);
    }
    for (const { id } of looks) expect(css).toContain(`--wide:url(img/world-${id}-wide.webp);--tall:url(img/world-${id}-tall.webp)`);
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
    const asked = [...built.replaceAll(/href="\/[a-z]*\/?"/g, "").replace(/<pre>[\s\S]*?<\/pre>/g, "").matchAll(/(?:src|href)="((?!https?:|#)[^"?]+)/g), ...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]!);
    expect(asked.length).toBeGreaterThan(10);
    for (const f of asked) expect(existsSync(join(out, f)), f).toBe(true);
    for (const id of js.slice(js.indexOf("const SITES")).split("\n")[0]!.match(/"\w+"/g)!) expect(existsSync(join(out, `img/site-${id.slice(1, -1)}.webp`)), id).toBe(true);
    expect(existsSync(join(out, "img/share.jpg"))).toBe(true);
  });

  const pages = (readdirSync(out, { recursive: true }) as string[]).filter((f) => f.endsWith(".html"));
  const read = (f: string) => readFileSync(join(out, f), "utf8");
  const store = JSON.parse(readFileSync("store/list.json", "utf8")).templates as { id: string }[];

  it("has a page for every template in the store's list, linked from the list", () => {
    expect(pages).toHaveLength(store.length + 6);
    for (const { id } of store) {
      expect(read("templates/index.html"), id).toContain(`href="/templates/${id}/"`);
      expect(read(`templates/${id}/index.html`), id).toContain(`https://crust-store.hahostudio.id/demos/${id}/`);
      expect(read("sitemap.xml"), id).toContain(`/templates/${id}/</loc>`);
    }
  });

  it("every inner page has one h1, headings in order, its own title, and links and files that exist", () => {
    expect(new Set(pages.map((f) => /<title>(.*?)<\/title>/.exec(read(f))![1])).size).toBe(pages.length);
    for (const f of pages.filter((p) => p !== "index.html")) {
      const page = read(f);
      const levels = [...page.matchAll(/<h([1-6])/g)].map((m) => Number(m[1]));
      expect(levels.filter((l) => l === 1), f).toHaveLength(1);
      levels.reduce((before, l) => (expect(l, f).toBeLessThanOrEqual(before + 1), l), 0);
      for (const [, to] of page.matchAll(/(?:src|href)="(\/[^"?]*)[^"]*"|url\((\/[^)]+)\)/g)) {
        if (!to) continue;
        const [path, id] = to.split("#");
        const file = path!.endsWith("/") ? `${path}index.html` : path!;
        expect(existsSync(join(out, file)), `${f}: ${to}`).toBe(true);
        if (id) expect(read(file), to).toContain(`id="${id}"`);
      }
      expect(page, f).not.toMatch(/\bCrust\b(?!_)/);
      for (const [tag] of page.matchAll(/<img [^>]*>/g)) expect(tag).toMatch(/ alt="/);
    }
  });

  it("names its own address and nothing at pages.dev, and sends the security headers", () => {
    const own = "https://crust.hahostudio.id";
    for (const f of pages) {
      const page = read(f);
      expect(page, f).toContain(`<link rel="canonical" href="${own}/`);
      expect(page, f).toContain(`<meta property="og:url" content="${own}/`);
      for (const tag of ['property="og:site_name" content="cRust"', 'property="og:type" content="website"', 'name="twitter:card" content="summary_large_image"']) expect(page, f).toContain(tag);
      expect(page, f).not.toContain("pages.dev");
    }
    const block = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(read("index.html"))![1]!);
    expect(block).toMatchObject({ "@type": "WebSite", name: "cRust", url: `${own}/`, publisher: { name: "Haho Studio", url: "https://hahostudio.id/" } });
    expect(read("robots.txt")).toContain(`Sitemap: ${own}/sitemap.xml`);
    const listed = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]!);
    expect(listed).toHaveLength(pages.length - 1);
    for (const l of listed) expect(l.startsWith(`${own}/`), l).toBe(true);
    const headers = read("_headers");
    expect(headers.startsWith("/*\n")).toBe(true);
    for (const h of [...SECURITY_HEADERS, "Content-Security-Policy: default-src 'self'"]) expect(headers).toContain(`  ${h}`);
    // Cloudflare adds its visitor counter to any page without "no-transform"; the rule above blocks it with a console error.
    for (const path of ["/", "/*/"]) expect(headers).toContain(`\n${path}\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n`);
    for (const l of listed) expect(l.endsWith("/"), l).toBe(true);
  });

  it("offers the installers of the app's current version", () => {
    const { version } = JSON.parse(readFileSync("crates/crust-desktop/tauri.conf.json", "utf8"));
    for (const end of ["universal.dmg", "x64-setup.exe", "amd64.AppImage", "amd64.deb"]) expect(read("download/index.html")).toContain(`/v${version}/Crust_${version}_${end}"`);
  });

  it("stays light: no picture over 200 KB", () => {
    for (const f of (readdirSync(`${PAGE}/img`, { recursive: true }) as string[]).filter((n) => n.includes("."))) expect(statSync(`${PAGE}/img/${f}`).size, f).toBeLessThan(200_000);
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
    const check = steps[at("Accessibility check (stops the publish on serious issues)")]!.run!;
    expect(check).toContain("--still");
    for (let n = 1; n < looks.length; n++) expect(check).toContain(`/?look=${n}`);
    for (const s of steps) expect(s.run ?? "").not.toMatch(/\$\{\{/);
  });

  it("looks for something only this page has when it checks the live address", () => {
    expect(steps.find((s) => s.name === "Check the live page")?.run).toContain(`id="world"`);
    expect(html).toContain('id="world"');
  });
});
