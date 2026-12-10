// Builds review-2026-12-10.html: template.html + screenshots (shots.json) as data URIs.
// Usage: node design/review-2026-12-10/build.cjs <shots-dir>
const fs = require("fs");
const path = require("path");
const here = __dirname;
const dir = process.argv[2];
const list = JSON.parse(fs.readFileSync(path.join(here, "shots.json"), "utf8"));
const shots = {};
for (const s of list) {
  const file = path.join(dir, s.file);
  if (!fs.existsSync(file)) { console.log("skip (missing):", s.file); continue; }
  const src = "data:image/jpeg;base64," + fs.readFileSync(file).toString("base64");
  (shots[s.id] ||= []).push({ src, alt: s.alt, cap: s.cap, narrow: !!s.narrow });
}
const tpl = fs.readFileSync(path.join(here, "template.html"), "utf8");
const out = tpl.replace("/*SHOTS*/{}", JSON.stringify(shots));
fs.writeFileSync(path.join(here, "..", "review-2026-12-10.html"), out);
console.log("wrote design/review-2026-12-10.html", Math.round(out.length / 1024) + " KB");
