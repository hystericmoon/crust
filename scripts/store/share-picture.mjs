// Draws store/og-image.png (1200 × 630), the picture shown when a store link is shared:
// node scripts/store/share-picture.mjs. Run it again after new template pictures.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { BLACK, LIME, lockup } from "../../brand/build.mjs";

const data = (file, type) => `data:${type};base64,${readFileSync(file).toString("base64")}`;
const shot = (id, left, top) => `<img src="${data(`store/content/media/${id}-home-desktop.jpg`, "image/jpeg")}" style="left:${left}px;top:${top}px">`;
const html = `<style>
@font-face{font-family:Geist;src:url(${data("packages/blocks/fonts/geist-latin.woff2", "font/woff2")});font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:${LIME};color:${BLACK};font-family:Geist}
.logo{position:absolute;left:64px;top:64px;width:190px}
h1{position:absolute;left:64px;top:232px;font-size:84px;line-height:.98;letter-spacing:-.045em;font-weight:560}
p{position:absolute;left:64px;bottom:64px;font-size:27px;line-height:1.35;letter-spacing:-.01em}
img{position:absolute;width:300px;height:375px;object-fit:cover;object-position:top;border-radius:10px}
</style><div class="logo">${lockup(BLACK)}</div>
<h1>Whole<br>websites to<br>start from.</h1><p>Free templates for cRust</p>
${shot("harbour", 560, 64)}${shot("bistro", 560, 463)}${shot("portfolio", 884, -150)}${shot("signal", 884, 249)}`;

const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "store/og-image.png" });
await browser.close();
