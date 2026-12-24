// Builds the Crust home page: copies home/page to dist/home and adds the version of each
// file to its links, so a visitor never gets old styles with a new page.
// Usage: node scripts/build-home.mjs [out]
import { createHash } from "node:crypto";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2] ?? "dist/home";
rmSync(out, { recursive: true, force: true });
cpSync("home/page", out, { recursive: true });

const version = (file) => createHash("sha256").update(readFileSync(join(out, file))).digest("hex").slice(0, 10);
const stamp = (file, names) => {
  let text = readFileSync(join(out, file), "utf8");
  for (const name of names) text = text.replaceAll(`${name}"`, `${name}?v=${version(name)}"`);
  writeFileSync(join(out, file), text);
};
stamp("page.js", ["worlds.js"]);
stamp("index.html", ["page.css", "page.js"]);

writeFileSync(join(out, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: https://crust-home.pages.dev/sitemap.xml\n");
writeFileSync(join(out, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://crust-home.pages.dev/</loc></url></urlset>\n');
writeFileSync(join(out, "_headers"), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
`);
console.log(`Home page: ${out}`);
