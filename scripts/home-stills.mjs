// Draws the still pictures that lie under the moving backgrounds (home/page/img/world-*.webp), from the real thing in worlds.js.
// Run it after changing a world or adding a template: node scripts/home-stills.mjs [template id ...]
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { templates } from "./home-pages.mjs";
import { serve } from "./serve-static.mjs";

const out = join(mkdtempSync(join(tmpdir(), "crust-stills-")), "site");
if (spawnSync("node", ["scripts/build-home.mjs", out], { stdio: "inherit" }).status) process.exit(1);
const site = await serve(out);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const wanted = process.argv.slice(2);
for (const [size, width, height] of [["wide", 1600, 900], ["tall", 720, 1520]]) {
  // Reduced motion: the background draws one frame, the same one it starts from when it moves.
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  // This machine may have no graphics card; say it has one, or the page rightly keeps the still picture.
  await context.addInitScript(() => {
    const ask = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function (what) { return what === 0x9246 ? "A real card" : ask.call(this, what); };
  });
  const page = await context.newPage();
  for (const { id } of templates()) {
    if (wanted.length && !wanted.includes(id)) continue;
    await page.goto(`${site.url}/templates/${id}/`);
    await page.waitForSelector("html.live", { state: "attached", timeout: 60_000 });
    await page.addStyleTag({ content: "body>:not(#world){visibility:hidden!important}" });
    const shot = (await page.screenshot()).toString("base64");
    const webp = await page.evaluate(async ({ shot, width, height }) => {
      const picture = new Image();
      picture.src = `data:image/png;base64,${shot}`;
      await picture.decode();
      const canvas = Object.assign(document.createElement("canvas"), { width, height });
      const draw = canvas.getContext("2d");
      draw.imageSmoothingQuality = "high";
      draw.drawImage(picture, 0, 0, width, height);
      // High quality: lower ones leave blocks in the pale and dark areas.
      return canvas.toDataURL("image/webp", 0.92).split(",")[1];
    }, { shot, width, height });
    writeFileSync(`home/page/img/world-${id}-${size}.webp`, Buffer.from(webp, "base64"));
    console.log(`${id} ${size}: ${Math.round((webp.length * 0.75) / 1024)} KB`);
  }
  await context.close();
}
await browser.close();
await site.close();
