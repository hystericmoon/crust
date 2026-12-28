/**
 * What the published store needs besides its pages: the security headers, the browser tab icon, the
 * picture shown when a link is shared, and the block that tells search engines whose site it is. Runs after crust-publish and before the
 * demos are added (a demo is a template's own site and keeps its own tags).
 * Usage: tsx scripts/store/finish.ts <store site folder>
 */
import { copyFile, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { headersFile, PAGES_AS_THEY_ARE, websiteJsonLd } from "../site-headers.mjs";
import { ROOT } from "./load";
import { DEMOS_DIR } from "./demos";
import { SHARE_IMAGE, STORE_URL } from "./model";

/** Adds the cRust icon, twitter:image beside og:image, and on the first page the WebSite block. */
export function finishPage(html: string, path: string): string {
  const image = /<meta property="og:image" content="([^"]*)">\n/.exec(html);
  let out = image ? html.replace(image[0], () => `${image[0]}<meta name="twitter:image" content="${image[1]}">\n`) : html;
  out = out.replace("</head>", () => `<link rel="icon" href="/icon.svg" type="image/svg+xml">\n</head>`);
  if (path === "index.html") out = out.replace("</head>", () => `${websiteJsonLd("cRust Store", STORE_URL)}\n</head>`);
  return out;
}

export async function finishStore(dir: string): Promise<number> {
  const pages = ((await readdir(dir, { recursive: true })) as string[]).map((p) => p.replaceAll("\\", "/")).filter((p) => p.endsWith(".html") && !p.startsWith(`${DEMOS_DIR}/`));
  for (const path of pages) await writeFile(join(dir, path), finishPage(await readFile(join(dir, path), "utf8"), path));
  await copyFile(join(ROOT, "store", SHARE_IMAGE), join(dir, SHARE_IMAGE));
  await copyFile(join(ROOT, "brand/logo/icon-small.svg"), join(dir, "icon.svg"));
  await writeFile(join(dir, "_headers"), headersFile([], PAGES_AS_THEY_ARE));
  return pages.length;
}

if (process.argv[1]?.endsWith("finish.ts")) {
  const dir = process.argv[2] ?? "dist/store";
  console.log(`✓ store finished: security headers, sharing picture and tags on ${await finishStore(dir)} pages`);
}
