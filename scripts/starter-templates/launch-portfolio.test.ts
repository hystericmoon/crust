import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { launchPhotos, portfolioPhotos } from "./photo-sets";
import { launch, portfolio, starterSource } from "./starter";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const specs = [
  { spec: launch, photos: launchPhotos },
  { spec: portfolio, photos: portfolioPhotos },
];

/** The width and height written in a JPEG's frame header. */
function jpegSize(b: Buffer): [number, number] {
  for (let i = 2; i < b.length; ) {
    const marker = b[i + 1]!;
    if (marker >= 0xc0 && marker <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error("No size");
}

describe.each(specs)("$spec.name pictures (F130)", ({ spec, photos }) => {
  const source = starterSource(spec);
  const everything = JSON.stringify([source.pages, source.posts, source.sections]);

  it("has exactly its drawn pictures on disk, each used, sized as listed and in the ledger as original work", async () => {
    const dir = join(root, "scripts/starter-templates/photos", spec.id);
    expect((await readdir(dir)).sort()).toEqual(photos.map((p) => p.file).sort());
    const ledger = await readFile(join(root, "ASSET_LICENSES.md"), "utf8");
    for (const p of photos) {
      expect(everything, p.file).toContain(`/media/${p.file}`);
      expect(jpegSize(await readFile(join(dir, p.file))), p.file).toEqual([p.width, p.height]);
      expect(ledger).toContain(`| ${spec.id} | \`scripts/starter-templates/photos/${spec.id}/${p.file}\` | \`drawn/${spec.id}.js\` |`);
    }
  });

  it("never shows one picture twice on a page", () => {
    for (const page of source.pages) {
      const used = JSON.stringify(page.puck.content).match(/\/media\/[a-z0-9-]+\.jpg/g) ?? [];
      expect(used, page.path).toEqual([...new Set(used)]);
    }
  });

  it("has no invented user counts, ratings, testimonials or privacy promises (C-39)", () => {
    expect(everything).not.toMatch(/"type":"Quote"|average rating|reviews|freelancers use|can't read your data|Most chosen|Orders went up/i);
  });
});

describe("Portfolio header and About (F130)", () => {
  it("has a header button that says what it does, on every screen (D-04)", () => {
    const { header } = portfolio.parts.chrome();
    expect(header.cta).toEqual({ label: "Start a project", href: "/contact" });
    expect(header.sticky).toBe(true);
  });

  it("gives the About headline the full width, not a half column (D-15)", () => {
    const about = portfolio.parts.pages().find((p) => p.path === "/about")!;
    const first = about.puck.content[0]!.props as { content: { type: string; props: { level?: string } }[] };
    expect(first.content[0]).toMatchObject({ type: "Heading", props: { level: "h1" } });
  });
});
