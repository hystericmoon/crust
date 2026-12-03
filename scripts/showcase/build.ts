/**
 * F106: writes the showcase site's content folder (showcase/content/) from
 * scripts/showcase/site.ts, in the same shape as the repo's content/. Every
 * "replace me" mark the template helpers add is taken off: this is a finished
 * site. Photos are listed in media.json but not written: fetch-photos.ts
 * downloads them when the site is published.
 *
 * Run: npm run build:showcase
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { designFileInContent } from "@crust/blocks";
import { pageFileName, stripPlaceholders } from "../../packages/render/src/template-check";
import { showcasePhotos, showcaseSite } from "./site";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
export const CONTENT_DIR = join(root, "showcase/content");
/** Fixed, so a rebuilt folder is identical. */
const SAVED_AT = "2026-12-03T00:00:00.000Z";

/** The content folder as files (relative path → text). */
export function showcaseFiles(): Map<string, string> {
  const files = new Map<string, string>();
  const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;
  const chrome = stripPlaceholders(showcaseSite.chrome());
  files.set("site.json", json({ name: showcaseSite.name, baseUrl: showcaseSite.baseUrl, language: "en", tokens: showcaseSite.tokens(), header: chrome.header, footer: chrome.footer }));
  for (const p of stripPlaceholders(showcaseSite.pages())) files.set(`pages/${pageFileName(p.path)}`, json(p));
  for (const s of stripPlaceholders(showcaseSite.sections())) files.set(`sections/${s.id}.json`, json({ ...s, savedAt: SAVED_AT }));
  for (const d of stripPlaceholders(showcaseSite.designs())) files.set(designFileInContent(d.kind), json({ kind: d.kind, ...(d.title ? { title: d.title } : {}), savedAt: "", content: d.content }));
  files.set("media.json", json(showcasePhotos.map(({ file, alt, width, height, bytes }) => ({ file, alt, width, height, bytes, uploadedAt: SAVED_AT }))));
  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Keep downloaded photos (media/); replace everything else.
  for (const sub of ["pages", "sections", "designs"]) await rm(join(CONTENT_DIR, sub), { recursive: true, force: true });
  for (const [path, text] of showcaseFiles()) {
    await mkdir(dirname(join(CONTENT_DIR, path)), { recursive: true });
    await writeFile(join(CONTENT_DIR, path), text);
  }
  console.log(`✓ showcase/content (${showcaseFiles().size} files)`);
}
