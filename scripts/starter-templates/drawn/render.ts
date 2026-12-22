/**
 * Draws the made-up pictures of the Launch and Portfolio templates (original
 * work made for Crust) and writes them into ../photos/. Run from the
 * repository root, then `npm run build:starters`:
 *
 *   npx tsx scripts/starter-templates/drawn/render.ts          # all
 *   npx tsx scripts/starter-templates/drawn/render.ts celadon  # names containing "celadon"
 *
 * Portfolio: still lifes rendered by studio.js from portfolio.js.
 * Launch: app screens, plain HTML in launch.js, screenshotted.
 * Only the fonts in packages/blocks/fonts are used.
 */
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core") as typeof import("playwright-core");

const here = dirname(fileURLToPath(import.meta.url));
const photos = join(here, "../photos");
const fontDir = join(here, "../../../packages/blocks/fonts");

const FONTS: [family: string, file: string, weight: string, style?: string][] = [
  ["Geist", "geist-latin", "100 900"],
  ["Geist Mono", "geist-mono-latin", "100 900"],
  ["Cormorant Garamond", "cormorant-garamond-latin", "300 700"],
  ["Cormorant Garamond", "cormorant-garamond-latin-italic", "300 700", "italic"],
  ["Fraunces", "fraunces-latin", "100 900"],
  ["Fraunces", "fraunces-latin-italic", "100 900", "italic"],
  ["Bricolage Grotesque", "bricolage-grotesque-latin", "200 800"],
  ["Jost", "jost-latin", "100 900"],
  ["DM Serif Display", "dm-serif-display-400-latin", "400"],
  ["DM Serif Display", "dm-serif-display-400-latin-italic", "400", "italic"],
];

async function fontCss(): Promise<string> {
  const faces = FONTS.map(async ([family, file, weight, style]) => {
    const data = (await readFile(join(fontDir, `${file}.woff2`))).toString("base64");
    return `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style ?? "normal"};src:url(data:font/woff2;base64,${data}) format("woff2")}`;
  });
  return (await Promise.all(faces)).join("\n");
}

const only = process.argv[2] ?? "";
const css = await fontCss();
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium" });

async function newPage(width: number, height: number, script: string[]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${css}\nhtml,body{margin:0;padding:0}</style><body></body>`);
  for (const file of script) await page.addScriptTag({ content: await readFile(join(here, file), "utf8") });
  await page.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
  return page;
}

async function save(dir: string, name: string, bytes: Buffer) {
  await mkdir(join(photos, dir), { recursive: true });
  await writeFile(join(photos, dir, `${name}.jpg`), bytes);
  console.log(`✓ photos/${dir}/${name}.jpg (${Math.round(bytes.length / 1024)} KB)`);
}

try {
  // Launch: app screens as HTML.
  const app = await newPage(1920, 1920, ["launch.js"]);
  const screens = await app.evaluate(() => Object.entries((window as unknown as { screens: Record<string, [number, number]> }).screens).map(([n, [w, h]]) => [n, w, h] as const));
  for (const [name, w, h] of screens.filter(([n]) => n.includes(only))) {
    await app.setViewportSize({ width: w, height: h });
    await app.evaluate((n) => (window as unknown as { show: (n: string) => void }).show(n), name);
    await app.evaluate(() => document.fonts.ready);
    await save("launch", name, await app.screenshot({ type: "jpeg", quality: 90 }));
  }
  await app.close();

  // Portfolio: still lifes, one at a time (each takes a while).
  const studio = await newPage(800, 600, ["studio.js", "portfolio.js"]);
  const names = await studio.evaluate(() => Object.keys((window as unknown as { pictures: object }).pictures));
  for (const name of names.filter((n) => n.includes(only))) {
    const url = await studio.evaluate((n) => {
      const g = window as unknown as {
        studio: { render: (c: HTMLCanvasElement, s: unknown) => void; reseed: (s: number) => void };
        pictures: Record<string, [number, number, () => unknown]>;
      };
      const [w, h, scene] = g.pictures[n]!;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      g.studio.reseed(7 + n.length * 131);
      g.studio.render(canvas, scene());
      return canvas.toDataURL("image/jpeg", 0.88);
    }, name);
    await save("portfolio", name, Buffer.from(url.split(",")[1]!, "base64"));
  }
  await studio.close();
} finally {
  await browser.close();
}
