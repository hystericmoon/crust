// The inner pages of the cRust home page: all templates, one page a template, help, licence,
// download and "not found". Facts come from the templates, store/list.json and the app's version
// files, so they can't drift from what the app has. Styles: home/page/page.css and inner.css.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { HOME_URL, STORE_URL } from "./site-headers.mjs";

export const HOME = HOME_URL;
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const demo = (id) => `${STORE_URL}/demos/${id}/`;

/** Six templates have a look and a living background of their own on the home page. */
const LOOKS = { portfolio: 0, stay: 1, gather: 2, bistro: 3, counsel: 4, community: 5 };
/** The others: which background (6 ribbed glass, 7 cut paper) and its third colour. */
const WORLDS = {
  harbour: [7, "#B7C2A0"], signal: [6, "#F0A45A"], corner: [7, "#E3B458"], showcase: [6, "#A5A198"], clinic: [6, "#9CD8B8"],
  launch: [6, "#A9AEB8"], trades: [7, "#DE9F6E"], writer: [7, "#CBA974"], academy: [6, "#8A6410"],
};
/** Evens out the size of the headline fonts: size, letter spacing, weight, line height. */
const FACES = {
  "Bodoni Moda": [1, -0.025, 500, 1], Prata: [0.88, -0.02, 400, 1.08], "League Gothic": [1.36, -0.005, 400, 0.92], "Young Serif": [0.92, -0.02, 400, 1.03],
  "Hanken Grotesk": [0.96, -0.045, 600, 0.98], "Bricolage Grotesque": [0.95, -0.045, 750, 0.96], "Instrument Serif": [1.14, -0.02, 400, 0.98],
  "Schibsted Grotesk": [0.92, -0.045, 700, 0.98], Fraunces: [0.96, -0.03, 550, 1], Newsreader: [1.04, -0.035, 450, 0.98], "Plus Jakarta Sans": [0.86, -0.045, 700, 1.02],
  Geist: [0.93, -0.05, 650, 0.98], "Cormorant Garamond": [1.16, -0.025, 500, 0.95], Jost: [0.98, -0.035, 500, 0.98],
};

const family = (stack) => stack.split(",")[0].replace(/['"]/g, "").trim();
const fontFile = (name) => {
  const slug = name.toLowerCase().replace(/ /g, "-");
  const file = [`${slug}-latin.woff2`, `${slug}-400-latin.woff2`].find((f) => existsSync(`packages/blocks/fonts/${f}`));
  if (!file) throw new Error(`No font file for ${name} in packages/blocks/fonts.`);
  return file;
};

/** Every template in the store's list, with what its page needs. */
export function templates() {
  return json("store/list.json").templates.map(({ id, file, kind, price, show }) => {
    const t = json(file);
    const { colors, fonts } = t.tokens;
    const head = family(fonts.heading);
    if (!FACES[head]) throw new Error(`Give ${head} (${t.name}) a size in scripts/home-pages.mjs.`);
    if (!(id in LOOKS) && !WORLDS[id]) throw new Error(`Give ${t.name} a background in scripts/home-pages.mjs.`);
    return {
      id, kind, price, name: t.name, about: t.description.replace(/\bCrust\b/g, "cRust"), colors, head, text: family(fonts.body),
      pages: t.pages.map((p) => p.title), posts: t.posts?.length ?? 0, photos: t.media?.length ?? 0, sections: t.sections?.length ?? 0,
      show: show.map((path) => ({ slug: path === "/" ? "home" : path.slice(1), title: t.pages.find((p) => p.path === path).title })),
    };
  });
}

const vars = (t) => {
  const [fit, track, w, lead] = FACES[t.head];
  const c = t.colors;
  return `--paper:${c.background};--card:${c.surface};--ink:${c.text};--soft:${c.muted};--main:${c.primary};--on:${c.onPrimary};--head:'${t.head}',Georgia,serif;--fit:${fit};--track:${track}em;--w:${w};--lead:${lead}`;
};
const faces = (names) => [...new Set(names)].map((n) => `@font-face{font-family:'${n}';src:url(/fonts/${fontFile(n)}) format("woff2");font-weight:100 900;font-display:swap}`).join("\n");
const pic = (t, page, size, alt, lazy = true) =>
  `<img class="${size === "phone" ? "p" : "d"}" src="/img/t/${t.id}-${page.slug}-${size}.webp" width="${size === "phone" ? 400 : 960}" height="${size === "phone" ? 841 : 1200}"${lazy ? ' loading="lazy"' : ""} alt="${esc(alt)}">`;

const DOWNLOAD = '<a class="btn" href="/download/">Download cRust</a>';

/** The frame every inner page shares. `wear`: the template whose look this page has. */
function page({ path, title, description, main, end, wear, fonts = [], world = "", current = path }) {
  const look = wear && LOOKS[wear.id];
  const own = wear && look === undefined;
  const link = (href, label) => `<a href="${href}"${current === href ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<!DOCTYPE html>
<html lang="en"${own ? "" : ` data-look="${look ?? 0}"`}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${HOME}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="cRust">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${HOME}/img/share.jpg">
<meta property="og:url" content="${HOME}${path}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${HOME}/img/share.jpg">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
${wear ? "" : '<script src="/look.js"></script>\n'}<link rel="stylesheet" href="/page.css">
<link rel="stylesheet" href="/inner.css">
<style>
${faces([...(wear ? [wear.head, wear.text] : []), ...fonts])}
${own ? `:root{${vars(wear)};--wide:url(/img/world-${wear.id}-wide.webp);--tall:url(/img/world-${wear.id}-tall.webp)}` : ""}
</style>
<script type="module" src="/inner.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<canvas id="world" aria-hidden="true"${world}></canvas>

<header class="bar">
  <a class="logo" href="/" aria-label="cRust, home page">cRust</a>
  <nav aria-label="Main">
    ${link("/templates/", "Templates")}
    ${link("/help/", "Help")}
  </nav>
  <a class="btn small" href="/download/"${current === "/download/" ? ' aria-current="page"' : ""}>Download</a>
</header>

<main id="main" tabindex="-1">
${main}
${end ? `<section class="end short" aria-labelledby="end-title">
  <h2 id="end-title">${esc(end[0])}</h2>
  <p>${esc(end[1])}</p>
  <p class="acts">${end[2] ?? DOWNLOAD}</p>
</section>` : ""}
</main>

<footer>
  <p>cRust publishes plain, fast pages.</p>
  <nav aria-label="Footer">
    ${link("/download/", "Download")}
    ${link("/templates/", "Templates")}
    ${link("/help/", "Help")}
    ${link("/licence/", "Licence")}
  </nav>
  <button class="motion" type="button" id="motion">Pause motion</button>
</footer>
</body>
</html>
`;
}

const head = (title, lead, extra = "") => `<section class="head">
  <h1>${esc(title)}</h1>
  <p class="lead">${esc(lead)}</p>${extra}
</section>`;

function templatesPage(all) {
  const panel = (t) => `  <li><a class="panel-t" href="/templates/${t.id}/" style="${esc(vars(t))}">
    <h2>${esc(t.name)}</h2>
    <p>${esc(t.kind)}</p>
    <span class="shots">${pic(t, t.show[0], "desktop", "")}${pic(t, t.show[0], "phone", "")}</span>
  </a></li>`;
  return page({
    path: "/templates/", title: "Templates for cRust", description: `${all.length} free website templates for cRust, each made for one kind of business.`, fonts: all.map((t) => t.head),
    main: `${head("Find the one that feels like you.", `${all.length} templates, each made for one kind of business. All free, and all in the app.`)}
<div class="sheet"><section class="body" aria-label="All templates">
<ul class="panels">
${all.map(panel).join("\n")}
</ul>
</section></div>`,
    end: ["Open one tonight.", "Download cRust, choose Start from a template, and pick the one you liked."],
  });
}

function templatePage(t, next) {
  const look = LOOKS[t.id];
  const world = look === undefined ? ` data-world="${WORLDS[t.id][0]}" data-colours="${[t.colors.background, t.colors.primary, WORLDS[t.id][1]].join(",")}"` : ` data-world="${look}"`;
  const count = (n, one, many) => (n ? [`${n} ${n === 1 ? one : many}`] : []);
  const has = [
    `${t.pages.length} ${t.pages.length === 1 ? "page" : "pages"}: ${t.pages.join(", ")}`,
    ...count(t.posts, "finished blog post", "finished blog posts"),
    ...count(t.photos, "photo to swap for your own", "photos to swap for your own"),
    ...count(t.sections, "shared section, edited once for every page", "shared sections, edited once for every page"),
    "A header, a footer and a “Page not found” page",
  ];
  const shots = t.show.map((p) => `  <li><h3>${esc(p.title)}</h3>${pic(t, p, "desktop", `The ${t.name} template’s ${p.title} page on a computer`)}${pic(t, p, "phone", `The same page on a phone`)}</li>`);
  return page({
    path: `/templates/${t.id}/`, current: "/templates/", wear: t, world, fonts: [next.head],
    title: `${t.name}, a free website template for cRust`, description: `${t.name}: a free website template for ${t.kind.charAt(0).toLowerCase()}${t.kind.slice(1)}. ${t.pages.length} pages, ready to change in cRust.`,
    main: `<section class="wear" aria-labelledby="title">
  <div class="words">
    <p class="kind">${esc(t.kind)}</p>
    <h1 id="title">${esc(t.name)}</h1>
    <p class="lead">${esc(t.about.replace(`${t.name}: `, "").split(". ")[0].replace(/\.$/, ""))}.</p>
    <p class="acts"><a class="btn" href="${demo(t.id)}">Try the live demo</a> <a class="quiet" href="/help/#open">How to use it</a></p>
  </div>
  <div class="stage"><div class="rig" aria-hidden="true">
    <div class="browser">${pic(t, t.show[0], "desktop", "", false)}</div>
    <div class="phone">${pic(t, t.show[0], "phone", "", false)}</div>
  </div></div>
</section>
<div class="sheet">
<section class="body" aria-labelledby="pages-title">
  <h2 id="pages-title">A look inside.</h2>
  <ul class="shots3${t.show.length === 1 ? " one" : ""}">
${shots.join("\n")}
  </ul>
</section>
<section class="paint" aria-label="Fonts and colours">
  <div class="type" style="background:var(--main);color:var(--on)"><b aria-hidden="true">Aa</b>${esc(t.head)}${t.text === t.head ? "" : ` with <span style="font-family:'${t.text}',sans-serif">${esc(t.text)}</span>`}</div>
  <div style="background:var(--ink);color:var(--paper)">Words</div>
  <div style="background:var(--card)">Panels</div>
  <div style="background:var(--paper)">Page</div>
</section>
<section class="body has" aria-labelledby="has-title">
  <h2 id="has-title">What you get</h2>
  <ul>${has.map((l) => `<li>${esc(l)}</li>`).join("")}<li>Free, for as many sites as you like. <a href="/licence/">Read the licence</a></li></ul>
</section>
<a class="next" href="/templates/${next.id}/" style="${esc(vars(next))}"><span><span>Next template</span><b>${esc(next.name)}</b></span>${pic(next, next.show[0], "desktop", "")}</a>
</div>`,
    end: ["Make it yours.", `${t.name} is already in the app. Open it and start with the headline.`],
  });
}

function helpPage() {
  const ask = [
    ["Will a template replace my site?", "Starting from a template replaces your pages, posts, look, header and footer with the template’s. Your site’s address stays. If you change your mind, “Bring back my previous site” undoes it in one step."],
    ["Can I change everything?", "Yes: every word, photo, colour, font and page. The sample words and photos are marked “To replace”, and cRust won’t publish while any are left, so nothing made up goes live by accident."],
    ["Do I need to know code?", "No. You edit pages by clicking, with settings beside each block. Everything also works with the keyboard."],
    ["Where does my site go live?", "Where you choose: Cloudflare Pages or Netlify, which both have free plans, or any web host by FTP or SFTP."],
    ["Can I open a template someone sent me?", "Yes. In cRust, choose Pages, then Start from a template, then Open a file, and pick the .crust file."],
    ["Is cRust really free?", "Yes. The app and every template on this site cost nothing. There’s no account and no monthly fee."],
  ];
  return page({
    path: "/help/", title: "Help with cRust", description: "How to open a template in cRust, change it and publish your site.",
    main: `${head("From download to online.", "Three steps, then answers to what people ask first.")}
<div class="sheet"><section class="body">
<h2 id="open">Your first site</h2>
<ol class="steps">
  <li><h3>Open a template</h3><p>In cRust, choose Pages, then Start from a template. Every template on this site is listed there.</p></li>
  <li><h3>Make it yours</h3><p>Click any words to change them. Set your colours and fonts once in Design, and every page follows.</p></li>
  <li><h3>Publish</h3><p>Connect a host and press Publish. cRust puts the finished pages online, and you keep a copy of every file.</p></li>
</ol>
<h2 id="questions">Good to know</h2>
<div class="ask">
${ask.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n")}
</div>
</section></div>`,
    end: ["Ready when you are.", "Free for Mac, Windows and Linux."],
  });
}

function licencePage() {
  return page({
    path: "/licence/", title: "Template licence | cRust", description: "Every cRust template is free to use, for yourself or for clients, on as many sites as you like.",
    main: `${head("Use them for anything.", "Every template here is free, for as many sites as you like, your own or your clients’.")}
<div class="sheet"><section class="body">
<div class="yes">
  <div><h2>You can</h2><ul><li>Use the templates for any number of websites, for yourself or for clients, paid or unpaid.</li><li>Change anything in them: words, photos, colours, fonts and pages.</li><li>Keep the sites you’ve published up for as long as you like.</li></ul></div>
  <div><h2>Please don’t</h2><ul><li>Sell the template file, or a copy of it with small changes.</li><li>Present a template, or something made mainly from it, as a template of your own.</li></ul></div>
</div>
<div class="fine">
  <div><h3>Fonts and photos</h3><p>Fonts and sample photos come with their own free licences, which allow use on your sites.</p></div>
  <div><h3>As they are</h3><p>Templates are provided as they are, free of charge, without any promise that they suit a particular purpose.</p></div>
</div>
</section></div>`,
    end: ["Pick your first one.", "There’s one for guesthouses, one for law firms, and plenty in between.", '<a class="btn" href="/templates/">See the templates</a>'],
  });
}

/** The version people get, from the app's own files. */
export function release() {
  const { version } = json("crates/crust-desktop/tauri.conf.json");
  const news = json("crates/crust-desktop/whats-new.json").find((r) => r.version === version);
  if (!news) throw new Error(`whats-new.json has nothing for version ${version}.`);
  const at = (file) => `https://github.com/hystericmoon/crust/releases/download/v${version}/Crust_${version}_${file}`;
  return { version, date: news.date, notes: news.notes, mac: at("universal.dmg"), windows: at("x64-setup.exe"), appImage: at("amd64.AppImage"), deb: at("amd64.deb") };
}

function downloadPage(count) {
  const r = release();
  const date = new Date(`${r.date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const card = (id, name, needs, href, more = "") => `<li class="system" data-system="${id}"><p class="for"></p><h2>${name}</h2><p>${needs}</p><a class="btn" href="${href}">Download for ${name}</a>${more}</li>`;
  return page({
    path: "/download/", title: "Download cRust for Mac, Windows and Linux", description: `cRust ${r.version}, a free website builder for Mac, Windows and Linux. No account and no monthly fee.`,
    main: `${head("Download cRust.", "Free, with no account and no monthly fee. Your site stays in a folder on your computer.", '\n  <p class="onphone">cRust runs on a computer, so open this page there to install it.</p>')}
<div class="sheet"><section class="body" aria-label="Downloads">
<ul class="systems" data-systems>
${card("mac", "Mac", "macOS 11 or later, Apple chip or Intel.", r.mac)}
${card("windows", "Windows", "Windows 10 or 11.", r.windows)}
${card("linux", "Linux", "AppImage: runs on most computers, nothing to install.", r.appImage, `<a class="quiet" href="${r.deb}">Or a .deb for Ubuntu and Debian</a>`)}
</ul>
<div class="after"><h2>What you get</h2><ul class="lines"><li>${count} free templates, ready to change.</li><li>Pages made of blocks: columns, photos, galleries, prices, maps and more.</li><li>Colours, fonts and spacing set once for the whole site.</li><li>Publishing to Cloudflare Pages, Netlify, or any host by FTP or SFTP.</li></ul></div>
<div class="after"><h2>New in ${esc(r.version)}</h2><div><p>${date}. The app keeps itself up to date (the .deb doesn’t).</p><ul class="lines">${r.notes.map((n) => `<li>${esc(n.replace(/\bCrust\b/g, "cRust"))}</li>`).join("")}</ul></div></div>
</section></div>`,
    end: ["Then pick a look.", "Every template is in the app already.", '<a class="btn" href="/templates/">See the templates</a>'],
  });
}

const missingPage = () => page({
  path: "/404.html", title: "Page not found | cRust", description: "This page doesn’t exist.",
  main: `<section class="end lost" aria-labelledby="title"><h1 id="title">Nothing on this page.</h1><p>The address may be old, or have a typo.</p><p class="acts"><a class="btn" href="/">Go to the home page</a> <a class="quiet" href="/templates/">See the templates</a></p></section>`,
});

/** Writes every inner page (and the fonts they need) and returns their addresses. */
export function writePages(out) {
  const all = templates();
  const files = {
    "templates/index.html": templatesPage(all), "help/index.html": helpPage(), "licence/index.html": licencePage(), "download/index.html": downloadPage(all.length), "404.html": missingPage(),
    ...Object.fromEntries(all.map((t, i) => [`templates/${t.id}/index.html`, templatePage(t, all[(i + 1) % all.length])])),
  };
  for (const [file, html] of Object.entries(files)) { mkdirSync(dirname(join(out, file)), { recursive: true }); writeFileSync(join(out, file), html); }
  for (const f of new Set(all.flatMap((t) => [fontFile(t.head), fontFile(t.text)]))) copyFileSync(`packages/blocks/fonts/${f}`, join(out, "fonts", f));
  return Object.keys(files);
}
