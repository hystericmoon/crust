// Draws every cRust logo file from one place: node brand/build.mjs (writes brand/logo/).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

export const LIME = "#D2FF3C", BLACK = "#11140A", WHITE = "#FFFFFF";
/** Four quarters on a square of `size`, `gap` apart: c is the two on the left, R the two on the right. */
export function quarters(size, gap, at = 0) {
  const q = (size - gap) / 2, r = q / 2, a = at, b = at + q, c = b + gap, d = at + size;
  return `M${b} ${a}v${q}H${a}A${q} ${q} 0 0 1 ${b} ${a}zM${b} ${d}V${c}H${a}A${q} ${q} 0 0 0 ${b} ${d}zM${c} ${a}h${r}a${r} ${r} 0 0 1 0 ${q}H${c}zM${c} ${c}A${q} ${q} 0 0 1 ${d} ${d}H${c}z`;
}
const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}">${body}</svg>\n`;
/** "cRust" in Geist SemiBold (SIL OFL 1.1), as outlines: capital height 100, starting at x 5.5. */
const WORD = "M42.51 101.69Q31.3 101.69 23 96.85Q14.7 92 10.11 83.14Q5.52 74.28 5.52 62.39Q5.52 50.51 10.11 41.72Q14.7 32.93 23 28.01Q31.3 23.1 42.51 23.1Q52.06 23.1 59.56 26.46Q67.07 29.83 71.77 36.14Q76.48 42.45 77.63 51.44L58.99 52.39Q57.89 45.21 53.46 41.48Q49.04 37.75 42.51 37.75Q33.8 37.75 28.99 44.27Q24.17 50.79 24.17 62.39Q24.17 74.06 28.99 80.58Q33.8 87.1 42.51 87.1Q49.1 87.1 53.55 83.24Q58 79.38 58.99 71.44L77.63 72.28Q76.54 81.27 71.89 87.87Q67.24 94.48 59.73 98.08Q52.23 101.69 42.51 101.69ZM85.21 100V0H127.04Q137.89 0 145.8 3.66Q153.72 7.32 158.04 14.07Q162.37 20.82 162.37 30Q162.37 36.87 159.39 42.21Q156.42 47.55 151.44 50.82Q146.45 54.08 140.37 54.76L139.75 53.44Q149.47 53.44 154.72 57.75Q159.97 62.06 160.7 71.07L163.3 100H144.68L142.59 73.75Q142.14 67.83 138.75 65.01Q135.35 62.2 127.41 62.2H103.52V100ZM103.52 46.25H125.94Q134.2 46.25 138.84 42.31Q143.49 38.37 143.49 31.13Q143.49 23.75 138.76 19.85Q134.03 15.94 125.01 15.94H103.52ZM197.89 101.69Q186.42 101.69 179.79 94.15Q173.15 86.62 173.15 73.21V24.79H191.18V68.79Q191.18 78.23 194.3 82.63Q197.41 87.04 203.92 87.04Q211.21 87.04 215.27 82.18Q219.32 77.32 219.32 68.06V24.79H237.35V100H220.79L220.39 79.35L222.73 80.06Q220.93 90.68 214.59 96.18Q208.25 101.69 197.89 101.69ZM280.06 101.69Q268.54 101.69 261 98.42Q253.46 95.15 249.56 89.42Q245.66 83.69 245.1 76.31L263.52 75.52Q264.54 81.38 268.3 84.66Q272.06 87.94 280.11 87.94Q286.42 87.94 289.79 85.87Q293.15 83.8 293.15 79.44Q293.15 76.87 291.96 75.18Q290.76 73.49 287.3 72.21Q283.83 70.93 277.13 69.75Q265.75 67.72 259.3 64.82Q252.85 61.92 250.23 57.55Q247.61 53.18 247.61 46.82Q247.61 36.25 255.7 29.68Q263.8 23.1 279.46 23.1Q290.34 23.1 297.28 26.52Q304.23 29.94 307.8 35.69Q311.38 41.44 311.97 48.39L293.72 49.24Q293.55 45.72 291.97 42.9Q290.39 40.08 287.3 38.46Q284.2 36.85 279.18 36.85Q272.79 36.85 269.52 39.41Q266.25 41.97 266.25 46.14Q266.25 49.18 267.56 51.14Q268.87 53.1 272.13 54.32Q275.38 55.55 280.96 56.45Q292.56 58.17 299.32 61.1Q306.08 64.03 308.94 68.46Q311.8 72.9 311.8 79.21Q311.8 90 303.17 95.85Q294.54 101.69 280.06 101.69ZM349.66 100Q338.45 100 333.17 94.82Q327.89 89.63 327.89 78.48V7.15H345.92V76.73Q345.92 82.03 348.2 84.03Q350.48 86.03 355.18 86.03H365.77V100ZM316.11 38.76V24.79H365.77V38.76Z";
const WORD_LEFT = 5.52, WORD_WIDTH = 360.25;
/** The mark and the name: the mark is as tall as the capital R. */
export function lockup(fill, word = fill) {
  const at = 100 + 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -2 ${Math.ceil(at + WORD_WIDTH)} 104"><path fill="${fill}" d="${quarters(100, 8)}"/><path fill="${word}" transform="translate(${(at - WORD_LEFT).toFixed(2)})" d="${WORD}"/></svg>\n`;
}
/** From 24 pixels up. */
export const mark = (fill) => svg(100, `<path fill="${fill}" d="${quarters(100, 8)}"/>`);
/** Under 24 pixels: wider cuts, on whole pixels at 16. */
export const smallMark = (fill) => svg(16, `<path fill="${fill}" d="${quarters(14, 2, 1)}"/>`);
export const icon = (bg, fill, radius = 23) => svg(100, `<rect width="100" height="100" rx="${radius}" fill="${bg}"/><path fill="${fill}" d="${quarters(60, 5, 20)}"/>`);
export const smallIcon = (bg, fill) => svg(16, `<rect width="16" height="16" rx="3.5" fill="${bg}"/><path fill="${fill}" d="${quarters(12, 2, 2)}"/>`);

const out = join(dirname(fileURLToPath(import.meta.url)), "logo");
const files = {
  "mark-black.svg": mark(BLACK), "mark-lime.svg": mark(LIME), "mark-white.svg": mark(WHITE),
  "mark-small-black.svg": smallMark(BLACK), "mark-small-lime.svg": smallMark(LIME),
  "logo-black.svg": lockup(BLACK), "logo-white.svg": lockup(WHITE), "logo-lime.svg": lockup(LIME), "logo-on-dark.svg": lockup(LIME, WHITE),
  "icon.svg": icon(LIME, BLACK), "icon-dark.svg": icon(BLACK, LIME), "icon-small.svg": smallIcon(LIME, BLACK),
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(out, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(out, name), text);
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch();
  for (const n of [16, 32, 48, 180, 192, 512, 1024]) {
    const page = await browser.newPage({ viewport: { width: n, height: n } });
    await page.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${n < 48 ? files["icon-small.svg"] : files["icon.svg"]}`);
    await page.screenshot({ path: join(out, `icon-${n}.png`), omitBackground: true });
    await page.close();
  }
  await browser.close();
}
