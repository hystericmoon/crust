// Builds the cRust home page: copies home/page to dist/home, writes the inner pages and adds the version of each
// file to its links, so a visitor never gets old styles with a new page.
// Usage: node scripts/build-home.mjs [out]
import { createHash } from "node:crypto";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { HOME, writePages } from "./home-pages.mjs";
import { headersFile, websiteJsonLd } from "./site-headers.mjs";

const out = process.argv[2] ?? "dist/home";
rmSync(out, { recursive: true, force: true });
cpSync("home/page", out, { recursive: true });
const pages = ["index.html", ...writePages(out)];
const first = join(out, "index.html");
writeFileSync(first, readFileSync(first, "utf8").replace("</head>", `${websiteJsonLd("cRust", HOME)}\n</head>`));

const version = (file) => createHash("sha256").update(readFileSync(join(out, file))).digest("hex").slice(0, 10);
const stamp = (file, names) => {
  let text = readFileSync(join(out, file), "utf8");
  for (const name of names) text = text.replaceAll(`${name}"`, `${name}?v=${version(name)}"`);
  writeFileSync(join(out, file), text);
};
stamp("motion.js", ["worlds.js"]);
stamp("page.js", ["worlds.js", "motion.js"]);
stamp("inner.js", ["worlds.js", "motion.js"]);
for (const page of pages) stamp(page, ["look.js", "page.css", "inner.css", "page.js", "inner.js"].filter((f) => readFileSync(join(out, page), "utf8").includes(`${f}"`)));

writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${HOME}/sitemap.xml\n`);
const addresses = pages.filter((p) => p !== "404.html").map((p) => `${HOME}/${p.replace(/index\.html$/, "")}`);
writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${addresses.map((a) => `<url><loc>${a}</loc></url>`).join("")}</urlset>\n`);
const csp = "Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
// "no-transform" on each page stops Cloudflare adding its visitor counter to it: cRust collects no visitor numbers, and the
// rule above would block the script anyway, with an error in the console.
const asIs = addresses.map((a) => `${new URL(a).pathname}\n  Cache-Control: public, max-age=0, must-revalidate, no-transform\n`).join("");
writeFileSync(join(out, "_headers"), headersFile([csp], asIs + "/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n"));
console.log(`Home page: ${out} (${pages.length} pages)`);
