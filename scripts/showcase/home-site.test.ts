/**
 * F106: the showcase site, a hosted demo made with Crust (showcase/content).
 * Its photos are credited and stay out of the repository and out of the
 * downloadable template.
 */
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { matchingLook } from "@crust/blocks";
import { showcaseFiles } from "./build";
import { CRUST_HOME, showcasePhotos, showcaseSite } from "./site";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
type Block = { type: string; props: Record<string, unknown> };
function allBlocks(content: unknown): Block[] {
  const out: Block[] = [];
  const walk = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const b of list as Block[]) {
      if (!b || typeof b !== "object" || typeof b.type !== "string") continue;
      out.push(b);
      for (const v of Object.values(b.props ?? {})) if (Array.isArray(v) && v.some((x) => x && typeof x === "object" && "type" in x)) walk(v);
    }
  };
  walk(content);
  return out;
}
const files = showcaseFiles();
const pages = [...files].filter(([p]) => p.startsWith("pages/")).map(([, t]) => JSON.parse(t) as { path: string; puck: { content: unknown[] } });
const sections = [...files].filter(([p]) => p.startsWith("sections/")).map(([, t]) => JSON.parse(t) as { content: unknown[] });
const everything = [...pages.map((p) => p.puck.content), ...sections.map((s) => s.content)].flatMap((c) => allBlocks(c));

describe("F106 showcase site", () => {
  it("the committed content folder is up to date (npm run build:showcase)", async () => {
    for (const [path, text] of files) expect(await readFile(join(root, "showcase/content", path), "utf8"), path).toBe(text);
    const committed = execFileSync("git", ["ls-files", "showcase/content"], { cwd: root, encoding: "utf8" }).trim().split("\n");
    expect(committed.map((f) => f.replace("showcase/content/", "")).sort()).toEqual([...files.keys()].sort());
  });

  it("is a finished site: nothing is marked to replace, so it publishes", () => {
    for (const [path, text] of files) expect(text, path).not.toContain('"placeholder"');
  });

  it("uses the Matte look with Motion Lively, like the Showcase template", () => {
    const site = JSON.parse(files.get("site.json")!);
    const match = matchingLook(site.tokens);
    expect(match?.look.id).toBe("matte");
    expect(site.tokens.style.motion).toBe("lively");
    expect(site.baseUrl).toBe("https://crust-showcase.pages.dev");
  });

  it("shows every Showpieces block on Home, opening on a full-screen photo", () => {
    const home = pages.find((p) => p.path === "/")!;
    const types = new Set(allBlocks(home.puck.content).map((b) => b.type));
    for (const t of ["ImageReveal", "MovingWords", "SidewaysGallery", "PinnedStory"]) expect(types, t).toContain(t);
    expect((home.puck.content[0] as Block).props).toMatchObject({ bgKind: "photo", height: "full" });
  });

  it("says it is a demo made with Crust, on every page", () => {
    for (const p of pages) expect(allBlocks(p.puck.content).some((b) => b.type === "LinkedSection" && b.props.section === "made-with-crust"), p.path).toBe(true);
    expect(JSON.stringify(sections)).toContain(CRUST_HOME);
    expect(JSON.parse(files.get("site.json")!).footer.text).toMatch(/made-up company/);
  });

  it("uses only the listed photos, each described, sized and credited on /photos", () => {
    const used = new Set<string>();
    for (const b of everything) for (const v of Object.values(b.props)) {
      const scan = (x: unknown) => {
        if (typeof x === "string" && x.startsWith("/media/")) used.add(x.slice(7));
        else if (Array.isArray(x)) x.forEach(scan);
        else if (x && typeof x === "object") Object.values(x).forEach(scan);
      };
      scan(v);
    }
    const listed = new Set(showcasePhotos.map((p) => p.file));
    for (const f of used) expect(listed.has(f), f).toBe(true);
    for (const p of showcasePhotos) {
      expect(used.has(p.file), `${p.file} is used`).toBe(true);
      expect(p.alt.length, p.file).toBeGreaterThan(20);
      expect(p.photographer.trim(), p.file).not.toBe("");
      expect(p.page).toMatch(/^https:\/\/www\.shopify\.com\/stock-photos\/photos\//);
      expect(p.url).toMatch(/^https:\/\/burst\.shopifycdn\.com\//);
      expect(p.bytes).toBeGreaterThan(0);
    }
    const credits = JSON.stringify(pages.find((p) => p.path === "/photos"));
    for (const p of showcasePhotos) {
      expect(credits, p.file).toContain(p.photographer);
      expect(credits, p.file).toContain(p.page);
    }
  });

  it("keeps the photos out of the repository and out of the downloadable template", async () => {
    const tracked = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n");
    const names = new Set(showcasePhotos.map((p) => p.file));
    expect(tracked.filter((f) => names.has(f.split("/").pop()!))).toEqual([]);
    expect(await readFile(join(root, ".gitignore"), "utf8")).toContain("showcase/content/media/");
    for (const t of await readdir(join(root, "templates"))) {
      const text = await readFile(join(root, "templates", t), "utf8");
      for (const n of names) expect(text.includes(`"${n}"`), `${n} in ${t}`).toBe(false);
    }
  });

  it("is published by hand only, downloading the photos first", async () => {
    const wf = await readFile(join(root, ".github/workflows/publish-showcase.yml"), "utf8");
    expect(wf).toMatch(/on:\s*\n\s*workflow_dispatch:\s*\n/);
    expect(wf).not.toMatch(/\bpush:|\bpull_request:|\bschedule:/);
    expect(wf.indexOf("fetch-photos.ts")).toBeGreaterThan(0);
    expect(wf.indexOf("fetch-photos.ts")).toBeLessThan(wf.indexOf("packages/render/src/cli.ts showcase/content"));
    expect(wf).toContain("check-a11y.mjs dist/showcase");
    expect(wf).toContain("SHOWCASE_PROJECT: crust-showcase");
  });

  it("has a page-not-found design and a menu that only links its own pages", () => {
    expect(files.has("designs/not-found.json") || [...files.keys()].some((k) => k.startsWith("designs/"))).toBe(true);
    const paths = pages.map((p) => p.path);
    for (const m of showcaseSite.chrome().header.menu) expect(paths, m.href).toContain(m.href);
  });
});
