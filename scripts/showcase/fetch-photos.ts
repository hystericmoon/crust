/**
 * F106: downloads the showcase site's photos (listed in showcase/photos.json)
 * into showcase/content/media/ before the site is rendered. The photos stay out
 * of the repository: they live on Burst and in the published site only.
 * A photo whose size differs from the list stops the publish, so a changed or
 * missing photo never goes live unnoticed.
 *
 * Run: npx tsx scripts/showcase/fetch-photos.ts
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { CONTENT_DIR } from "./build";
import { showcasePhotos } from "./site";

const dir = join(CONTENT_DIR, "media");
await mkdir(dir, { recursive: true });
const problems: string[] = [];
for (const p of showcasePhotos) {
  const target = join(dir, p.file);
  const have = await readFile(target).catch(() => null);
  if (have?.length === p.bytes) continue;
  let bytes: Uint8Array | null = null;
  for (let attempt = 1; attempt <= 3 && !bytes; attempt++) {
    const res = await fetch(p.url).catch(() => null);
    if (res?.ok) bytes = new Uint8Array(await res.arrayBuffer());
    else await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  if (!bytes) problems.push(`${p.file}: couldn't download ${p.url}`);
  else if (bytes.length !== p.bytes) problems.push(`${p.file}: expected ${p.bytes} bytes, got ${bytes.length}. The photo on Burst changed; check it and update showcase/photos.json.`);
  else await writeFile(target, bytes);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`✓ ${showcasePhotos.length} showcase photos in showcase/content/media`);
