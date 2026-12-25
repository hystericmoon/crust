// Visits every room of the admin on the bench, at desktop and phone width, light and dark, takes a picture of each,
// and reports page errors, failed requests, sideways scrolling and serious axe issues.
// Usage: npx tsx scripts/e2e/tour.ts <outDir>
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { startBench } from "./bench";

const out = process.argv[2] ?? "dist/tour";
await mkdir(out, { recursive: true });
const axe = await readFile(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const ROOMS: [string, string][] = [
  ["dashboard", "/#/"], ["pages", "/#/pages"], ["posts", "/#/posts"], ["photos", "/#/media"], ["design", "/#/design"], ["design-colours", "/#/design?part=colours"],
  ["design-fonts", "/#/design?part=fonts"], ["design-buttons", "/#/design?part=buttons"], ["design-header", "/#/design?part=site-header"],
  ["design-footer", "/#/design?part=footer"], ["design-special", "/#/design?part=special-pages"], ["settings", "/#/settings"], ["templates", "/#/templates"],
  ["edit-home", "/#/edit?path=/"], ["edit-about", "/#/edit?path=/about"], ["post", "/#/post?slug=northfield-sold-out"],
  ["design-post", "/#/design?kind=post"], ["design-404", "/#/design?kind=notFound"], ["publish", "/#/?focus=publish"],
];
const bench = await startBench();
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium" });
let problems = 0;
const say = (where: string, what: string) => (problems++, console.log(`${where}: ${what}`));
// Chrome says this about every sandboxed preview; the previews are meant not to run scripts.
const NOISE = /Blocked script execution in 'about:srcdoc'/;
type Combo = { size: "desktop" | "phone"; colorScheme: "light" | "dark" };
async function visit({ size, colorScheme }: Combo) {
  const viewport = size === "desktop" ? { width: 1440, height: 900 } : { width: 390, height: 844 };
  const context = await browser.newContext({ viewport, colorScheme, reducedMotion: "reduce", ...(size === "phone" ? { hasTouch: true, isMobile: true } : {}) });
  for (const [name, hash] of ROOMS) {
    const page = await context.newPage();
    const where = `${name} ${size} ${colorScheme}`;
    page.on("pageerror", (e) => say(where, `page error: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && !NOISE.test(m.text()) && say(where, `console: ${m.text().slice(0, 300)}`));
    page.on("response", (r) => r.status() >= 400 && say(where, `${r.status()} ${new URL(r.url()).pathname}`));
    await page.goto(bench.url + hash);
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => undefined);
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(out, `${name}-${size}-${colorScheme}.png`) });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (wide > 0) say(where, `scrolls sideways by ${wide}px`);
    await page.evaluate(axe);
    const bad = await page.evaluate(async () => {
      // @ts-expect-error axe is added above
      const r = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] });
      return r.violations.map((v: { id: string; impact: string; nodes: { target: string[] }[] }) => `${v.id} (${v.impact}) at ${v.nodes.slice(0, 2).map((x) => x.target.join(" ")).join(" | ")}`);
    });
    for (const b of bad) say(where, `axe ${b}`);
    await page.close();
  }
  await context.close();
}
const combos: Combo[] = [
  { size: "desktop", colorScheme: "light" }, { size: "desktop", colorScheme: "dark" },
  { size: "phone", colorScheme: "light" }, { size: "phone", colorScheme: "dark" },
];
await Promise.all(combos.map(visit));
const odd = new Set(bench.log.map((l) => l.path).filter((p) => /^(UNKNOWN|NO-COOKIE) /.test(p)));
for (const path of odd) say("bench", path);
await browser.close();
await bench.close();
console.log(problems ? `${problems} problem(s)` : "No problems found");
