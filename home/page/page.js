import { makeWorld, still } from "./worlds.js";

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
/** The six looks: real cRust templates, with their own colours and headline fonts. */
const LOOKS = [
  { id: "portfolio", name: "Portfolio", font: "Bodoni Moda", face: "Bodoni", fit: 1, weight: 500, paper: "#F7F1EE", ink: "#2A1416", main: "#6E1F2B", on: "#fff", glow: "conic-gradient(from 40deg,#6E1F2B,#FF9C8A,#E8506A,#6E1F2B)", shows: "a brand designer’s portfolio" },
  { id: "stay", name: "Stay", font: "Prata", face: "Prata", fit: 0.88, weight: 400, paper: "#032615", ink: "#EEE7D8", main: "#CAE430", on: "#012111", glow: "radial-gradient(circle at 50% 30%,#FFFFD0,#CAE430 30%,#2F6B2C 70%)", shows: "a guesthouse in the hills" },
  { id: "gather", name: "Gather", font: "League Gothic", face: "League", fit: 1.36, weight: 400, paper: "#9FE5C8", ink: "#0F2A2E", main: "#0B5C55", on: "#fff", glow: "linear-gradient(135deg,#CFFF5A 35%,#FF7F2A 35% 65%,#0B5C6B 65%)", shows: "a small press fair" },
  { id: "bistro", name: "Bistro", font: "Young Serif", face: "Young", fit: 0.92, weight: 400, paper: "#080504", ink: "#F1E7D2", main: "#D5A13C", on: "#080504", glow: "radial-gradient(circle at 50% 100%,#FFD977,#FF6A14 45%,#5A1303 85%)", shows: "a restaurant" },
  { id: "counsel", name: "Counsel", font: "Hanken Grotesk", face: "Hanken", fit: 0.96, weight: 600, paper: "#CFE1F7", ink: "#0B1E3F", main: "#B8290F", on: "#fff", glow: "linear-gradient(#FFD2C0 38%,#1D5FD0 38%,#0A2E86)", shows: "a law firm" },
  { id: "community", name: "Community", font: "Bricolage Grotesque", face: "Bricolage", fit: 0.95, weight: 750, paper: "#FFF3D6", ink: "#1F1A2E", main: "#5B3DF5", on: "#fff", glow: "radial-gradient(circle at 32% 28%,#fff,#F5387A 26%,#B31253)", shows: "a community garden" },
];

/** ?look=3 opens the page in that look and keeps it there. */
const held = new URLSearchParams(location.search).get("look");
let look = LOOKS[held] ? Number(held) : 0;
let moving = !still.matches;
let timer = 0;
const world = makeWorld($("#world"), look);

// --- Changing the whole page ---
function picture(box, src, alt, sizes) {
  const img = new Image();
  img.alt = alt; img.decoding = "async";
  if (sizes) { img.srcset = `${src}-900.webp 900w, ${src}.webp 1800w`; img.sizes = sizes; }
  img.src = `${src}.webp`;
  return img.decode().catch(() => undefined).then(() => {
    if (box.dataset.want !== src) return;
    const old = [...box.children];
    if (old.length) { img.className = "in"; old.forEach((o) => { o.alt = ""; }); }
    box.append(img);
    setTimeout(() => old.forEach((o) => o.remove()), moving && old.length ? 1200 : 0);
  });
}
function wear(next, from) {
  const l = LOOKS[next];
  look = next;
  root.dataset.look = String(next);
  const box = from?.getBoundingClientRect();
  world.go(next, box ? (box.left + box.width / 2) / innerWidth : 0.5, box ? 1 - (box.top + box.height / 2) / innerHeight : 0);
  show(l);
  const h1 = $("h1");
  h1.classList.remove("swap");
  if (moving) { void h1.offsetWidth; h1.classList.add("swap"); }
}
function show(l) {
  const editor = $("#editor"), phone = $("#phone");
  editor.dataset.want = `img/editor-${l.id}`; phone.dataset.want = `img/phone-${l.id}`;
  picture(editor, `img/editor-${l.id}`, `The cRust editor with ${l.shows} open: the page’s sections listed on the left, the site itself on the right`, "(max-width: 880px) 118vw, 66vw");
  picture(phone, `img/phone-${l.id}`, "");
  $("#chip-colours").replaceChildren(...[l.ink, l.main, l.paper].map((c) => { const i = document.createElement("i"); i.style.background = c; return i; }));
  $("#chip-letters span").textContent = l.font;
}

// --- The six templates under the first screen ---
const dock = $("#dock > div");
LOOKS.forEach((l, n) => {
  const label = document.createElement("label");
  label.className = "pick";
  label.style.cssText = `--p:${l.paper};--i:${l.ink}`;
  label.innerHTML = `<input type="radio" name="look" value="${n}"${n === look ? " checked" : ""}><span><i style="--g:${l.glow}"></i>${l.name}</span>`;
  label.firstChild.addEventListener("change", () => { rest(); wear(n, label); });
  dock.append(label);
});
root.dataset.look = String(look);
show(LOOKS[look]);
// By itself the page changes every eight seconds, until someone picks, pauses, uses the keyboard or scrolls on.
const rest = () => { clearInterval(timer); timer = 0; };
const play = () => {
  rest();
  if (moving && held === null) timer = setInterval(() => {
    if (document.hidden || scrollY > innerHeight * 0.4) return;
    const n = (look + 1) % LOOKS.length;
    dock.children[n].firstChild.checked = true;
    wear(n, dock.children[n]);
  }, 8000);
};
dock.addEventListener("focusin", rest);

// --- Pause ---
const pause = $("#pause");
function motion(on) {
  moving = on;
  root.classList.toggle("still", !on);
  pause.lastElementChild.textContent = on ? "Pause motion" : "Play motion";
  if (on) { world.start(); play(); } else { world.stop(); rest(); }
}
pause.addEventListener("click", () => motion(!moving));
still.addEventListener("change", () => motion(!still.matches));
motion(moving);

// --- Depth that follows the pointer ---
const rig = $("#rig");
addEventListener("pointermove", (e) => {
  if (!moving || e.pointerType !== "mouse" || scrollY > innerHeight) return;
  rig.style.setProperty("--ry", `${((e.clientX / innerWidth - 0.5) * 9).toFixed(2)}deg`);
  rig.style.setProperty("--rx", `${((0.5 - e.clientY / innerHeight) * 6).toFixed(2)}deg`);
}, { passive: true });
rig.style.transition = "transform .5s cubic-bezier(.2,.8,.2,1)";

// --- Try it: a small site that really changes ---
const mini = $("#mini");
const radio = (box, name, cls, n, inner, title, checked, change) => {
  const label = document.createElement("label");
  label.className = cls;
  label.innerHTML = `<input type="radio" name="${name}" aria-label="${title}"${checked ? " checked" : ""}>${inner}`;
  label.firstChild.addEventListener("change", () => change(n));
  box.append(label);
};
const colour = (n) => { const l = LOOKS[n]; for (const [k, v] of [["--p", l.paper], ["--i", l.ink], ["--m", l.main], ["--o", l.on]]) mini.style.setProperty(k, v); };
const letters = (n) => { const l = LOOKS[n]; for (const [k, v] of [["--h", l.face], ["--f", l.fit], ["--hw", l.weight]]) mini.style.setProperty(k, v); };
const names = ["Rose paper and wine", "Forest and lime", "Mint and teal", "Night and gold", "Sky and red", "Cream and violet"];
LOOKS.forEach((l, n) => {
  radio($(".swatches"), "colour", "sw", n, `<span style="--p:${l.paper};--m:${l.main}"></span>`, names[n], n === 3, colour);
  radio($(".faces"), "letters", "face", n, `<span style="font-family:${l.face};--f:${l.fit};font-weight:${l.weight}">Ag</span>`, l.font, n === 3, letters);
});
colour(3); letters(3);
const round = $("#t-round");
const corners = () => { mini.style.setProperty("--r", `${round.value}px`); round.setAttribute("aria-valuetext", `${round.value} pixels`); };
round.addEventListener("input", corners); corners();
$("#t-shuffle").addEventListener("click", () => {
  for (const [name, apply] of [["colour", colour], ["letters", letters]]) {
    const all = [...document.getElementsByName(name)], now = all.findIndex((r) => r.checked);
    const n = (now + 1 + Math.floor(Math.random() * (LOOKS.length - 1))) % LOOKS.length;
    all[n].checked = true; apply(n);
  }
  round.value = Math.floor(Math.random() * 33); corners();
});
const words = $("#mini-h");
if (words.contentEditable !== "plaintext-only") words.contentEditable = "true";
words.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); words.blur(); } });
words.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain").replace(/\s+/g, " ").slice(0, 80)); });
words.addEventListener("blur", () => { if (!words.textContent.trim()) words.textContent = "Supper by the oven"; });

// --- The wall of templates ---
const SITES = [["stay", "corner", "academy", "gather", "clinic"], ["community", "bistro", "signal", "harbour", "trades"], ["counsel", "writer", "portfolio", "launch"]];
$("#wall").append(...SITES.map((ids) => {
  const col = document.createElement("div");
  col.className = "col";
  for (const id of [...ids, ...ids]) { const i = new Image(640, 800); i.loading = "lazy"; i.alt = ""; i.src = `img/site-${id}.webp`; col.append(i); }
  return col;
}));

// --- Scrolling: the site comes apart into its files; the background rests while it is covered ---
const files = $("#files"), stack = $(".stack"), sheet = $(".sheet");
let queued = false;
const onScroll = () => {
  queued = false;
  const s = sheet.getBoundingClientRect(), f = files.getBoundingClientRect();
  world.show(s.top > 0 || s.bottom < innerHeight);
  const k = still.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.25 - f.top) / Math.max(1, f.height - innerHeight * 1.15)));
  stack.style.setProperty("--k", (k * k * (3 - 2 * k)).toFixed(4));
};
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener("resize", onScroll);
onScroll();
