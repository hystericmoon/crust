/**
 * F106: downloads the showcase site's photos (listed in showcase/photos.json)
 * into showcase/content/media/ before the site is rendered. The photos stay out
 * of the repository: they live on Burst and in the published site only.
 * A download that is not a JPEG of the listed width and height stops the publish,
 * so a missing or swapped photo never goes live unnoticed. (Not the byte count:
 * Burst's image server re-encodes its files now and then, which changed every
 * photo's size without changing the photo; first publish, 2026-12-03.)
 *
 * Run: npx tsx scripts/showcase/fetch-photos.ts
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { CONTENT_DIR } from "./build";
import { jpegSize } from "./jpeg";
import { showcasePhotos } from "./site";

const dir = join(CONTENT_DIR, "media");
await mkdir(dir, { recursive: true });
const problems: string[] = [];
for (const p of showcasePhotos) {
  const target = join(dir, p.file);
  const fits = (b: Uint8Array | null) => {
    const size = b ? jpegSize(b) : null;
    return size?.width === p.width && size.height === p.height;
  };
  const have = await readFile(target).catch(() => null);
  if (have && fits(have)) continue;
  let bytes: Uint8Array | null = null;
  for (let attempt = 1; attempt <= 3 && !bytes; attempt++) {
    const res = await fetch(p.url).catch(() => null);
    if (res?.ok) bytes = new Uint8Array(await res.arrayBuffer());
    else await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  if (!bytes) problems.push(`${p.file}: couldn't download ${p.url}`);
  else if (!fits(bytes)) {
    const size = jpegSize(bytes);
    const got = size ? `${size.width}×${size.height}` : "not a JPEG";
    problems.push(`${p.file}: expected a ${p.width}×${p.height} JPEG, got ${got}. The photo on Burst changed; check it and update showcase/photos.json.`);
  }
  else await writeFile(target, bytes);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`✓ ${showcasePhotos.length} showcase photos in showcase/content/media`);
