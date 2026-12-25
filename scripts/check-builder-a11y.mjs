// F040: runs axe on the builder itself (Puck's chrome and our own controls),
// at desktop width, after the canvas has loaded. Fails on any "serious" or
// "critical" issue. Needs the built admin: npm run build first.
// Usage: node scripts/check-builder-a11y.mjs [apps/admin/dist]
// To rerun only some screens: CHECK_ONLY="Table|Tabs" node scripts/check-builder-a11y.mjs
import { readFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { serve } from "./serve-static.mjs";

const require = createRequire(import.meta.url);
const axeSource = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const distDir = process.argv[2] ?? "apps/admin/dist";

if (!(await stat(join(distDir, "index.html")).catch(() => null))) {
  console.log(`No builder in ${distDir}. Run npm run build first.`);
  process.exit(1);
}

// The post builder needs a post; offline, posts come from the browser's drafts.
const samplePost = {
  slug: "check-post",
  title: "Opening day",
  description: "We open on Saturday.",
  date: "2026-10-30",
  cover: "",
  coverAlt: "",
  puck: { root: { props: {} }, content: [{ type: "Text", props: { id: "t1", text: "Come and say hello." } }] },
};
// F078: a post with the new blocks, to check the Table's cells, the Video's notes and Pricing's style fields.
const blocksPost = {
  ...samplePost,
  slug: "check-blocks",
  puck: {
    root: { props: {} },
    content: [
      { type: "Table", props: { id: "Table-check", caption: "Opening hours", headers: "both", look: "lines", rows: [["", "Studio"], ["Saturday", "10–16"]] } },
      { type: "Video", props: { id: "Video-check", src: "/media/tour.mp4", title: "", imageSrc: "", captionsSrc: "", caption: "", ratio: "16:9" } },
      { type: "Pricing", props: { id: "Pricing-check", highlight: "1", badge: "Most popular", planStyle: "surface", highlightStyle: "primary", titleLevel: "h2", plans: [{ name: "Studio", price: "€49", period: "per month", description: "", features: "5 sites", buttonLabel: "", buttonHref: "/contact" }] } },
      // F079
      { type: "Map", props: { id: "Map-check", place: "Crust Bakery", address: "Harbour street 12", pin: { lat: 52.3731, lng: 4.8922 }, zoom: "street", ratio: "16:9", imageSrc: "" } },
      { type: "Tabs", props: { id: "Tabs-check", look: "pills", titleLevel: "h2", tabs: [{ label: "Menu", text: "Bread." }, { label: "Hours", text: "From 7." }] } },
      { type: "Slideshow", props: { id: "Slideshow-check", name: "Rooms", ratio: "16:9", autoplay: "yes", speed: "8", titleLevel: "h2", slides: [{ imageSrc: "", imageAlt: "", title: "One", text: "", linkLabel: "", linkHref: "" }, { imageSrc: "", imageAlt: "", title: "Two", text: "", linkLabel: "", linkHref: "" }] } },
      { type: "Stats", props: { id: "Stats-check", look: "lines", size: "md", colour: "text", align: "left", items: [{ value: "12", label: "years", detail: "" }] } },
    ],
  },
};
// [label, address, post to seed, block to select first (F042: the rich text editor), buttons to press (F048),
//  F073: { then: buttons to press after selecting the block },
//  F058: { app: run as the desktop app (scripts/fake-tauri.js) with this host state, wait: what to wait for instead of the canvas,
//  F060: firstRun: a brand new Crust (the welcome screen), F061: update: "available",
//  F081: media: a media library (two photos, one with a focal point) behind /api/media }]
const screens = [
  ["page builder", "/#/edit?path=/", null, null],
  ["page builder, Text block selected", "/#/edit?path=/", null, '[data-puck-component^="Text"]'],
  // F090: clicking a Heading opens it for typing on the page (a Text block does the same, covered above).
  ["page builder, Heading clicked (typing on the page)", "/#/edit?path=/", null, '[data-puck-component^="Heading"]', []],
  // F137: a template just applied: the open "To replace" list, with the header's and footer's sample words, and one of their fields.
  ["To replace list, every page and this page", "/#/edit?path=/", null, null, ["button:has(.ph-count)"], { samples: true }],
  ["To replace, Change opens the header settings", "/#/edit?path=/", null, null, ["button:has(.ph-count)", "[data-ph-change]"], { samples: true }],
  // F142: the left menu, folded and wide, and its Help.
  ["menu folded, a name showing", "/#/posts", null, null, ['.sn-fold:has-text("Collapse menu")'], { wait: ".sn-fold" }],
  ["menu wide again", "/#/posts", null, null, ['.sn-fold:has-text("Collapse menu")', '.sn-fold:has-text("Expand menu")'], { wait: ".sn-fold" }],
  ["menu Help", "/#/posts", null, null, ['.sn-foot button:has-text("Help")'], { wait: ".sn-fold" }],
  // F146: the editors on their own, with Back; and Help in the toolbar.
  ["editor Help", "/#/edit?path=/", null, null, [".af-help > button"]],
  ["phone editor, Help", "/#/edit?path=/&mode=full", null, null, [".af-help > button"], { phone: true }],
  ["shared section editor", "/#/section?id=cta", null, null, [], { shared: true, wait: ".af-editor-head" }],
  ["phone shared section editor", "/#/section?id=cta", null, null, [], { shared: true, phone: true, wait: ".af-editor-head" }],
  ["post builder", "/#/post?slug=check-post", samplePost, null],
  ["template gallery", "/#/templates", null, null],
  ["template preview", "/#/templates", null, null, [".tp-card[id]"]],
  ["template confirm question", "/#/templates", null, null, [".tp-card[id]", 'button:has-text("Use this template")', "dialog[open]"]],
  ["app Publish card, no host yet", "/#/", null, null, ["button.af-publish"], { app: "none", wait: "button.af-publish" }],
  ["app connect dialog, token step", "/#/", null, null, ["button.af-publish", ".hp-host", "dialog[open]"], { app: "none", wait: "button.af-publish" }],
  ["app Publish card, connected", "/#/", null, null, ["button.af-publish"], { app: "connected", wait: "button.af-publish" }],
  ["app change or disconnect", "/#/", null, null, ["button.af-publish", 'button:has-text("Change or disconnect")', "dialog[open]"], { app: "connected", wait: "button.af-publish" }],
  ["app FTP connect dialog", "/#/", null, null, ["button.af-publish", 'button:has-text("Your own web host")', "dialog[open]"], { app: "none", wait: "button.af-publish" }],
  ["app FTP dialog, plain FTP warning", "/#/", null, null, ["button.af-publish", 'button:has-text("Your own web host")', 'label:has-text("FTP (not encrypted)")', "dialog[open]"], { app: "none", wait: "button.af-publish" }],
  ["app Publish card, plain FTP", "/#/", null, null, ["button.af-publish"], { app: "ftp-plain", wait: "button.af-publish" }],
  ["app change or disconnect, SFTP", "/#/", null, null, ["button.af-publish", 'button:has-text("Change or disconnect")', "dialog[open]"], { app: "ftp", wait: "button.af-publish" }],
  // F136: a brand new Crust opens on the guided start; one entry per question.
  ...[
    ["1, what it is for", []],
    ["2, a template", [".fr-go"]],
    ["2, all templates", [".fr-go", ".fr-all"]],
    ["3, name and phone", [".fr-go", ".fr-go"]],
    ["4, colours and pages", [".fr-go", ".fr-go", ".fr-go"]],
    ["blank", ['button:has-text("Start blank")']],
  ].map(([name, clicks]) => [`app guided start: ${name}`, "/", null, null, clicks, { app: "none", firstRun: true, wait: ".sx-view iframe" }]),
  ["app guided start on a phone-sized window", "/", null, null, [".fr-go", ".fr-go", ".fr-go"], { app: "none", firstRun: true, wait: ".sx-view iframe", phone: true }],
  // F062: premium templates (the example catalogue): the gallery's groups and a premium preview.
  ["template gallery with premium", "/#/templates?examples", null, null, [], { wait: ".tp-premium img" }],
  ["premium template preview", "/#/templates?examples", null, null, [".tp-premium .tp-card"], { wait: ".tp-premium img" }],
  ["premium template preview, phone width", "/#/templates?examples", null, null, [".tp-premium .tp-card", 'button:has-text("Phone")'], { wait: ".tp-premium img" }],
  // F061: an update found from the Sites screen: the banner, the Crust card, and What's new.
  ["app Sites screen, update ready", "/#/sites", null, null, ['button:has-text("Check for updates")'], { app: "none", update: "available", wait: ".up-about" }],
  ["app What's new dialog", "/#/sites", null, null, ['button:has-text("Check for updates")', '.up-banner button:has-text("What\'s new")', "dialog[open]"], { app: "none", update: "available", wait: ".up-about" }],
  ["app Dashboard, update ready", "/#/sites", null, null, ['button:has-text("Check for updates")', ".sn-link[href=\"#/\"]"], { app: "none", update: "available", wait: ".up-about" }],
  // F144: Design is a screen: the list, every row, one group opened, every element beside it, a bad value, and the phone.
  ["Design", "/#/design", null, null, [], { wait: ".ds .st-preview iframe" }],
  ["Design, ready-made styles", "/#/design?part=styles", null, null, [], { wait: ".ds .st-preview iframe" }],
  ["Design, colours", "/#/design?part=colours", null, null, [], { wait: ".ds .st-preview iframe" }],
  ["Design, section styles", "/#/design?part=section-styles", null, null, [], { wait: ".ds .st-preview iframe" }],
  ["Design, fonts", "/#/design?part=fonts", null, null, [], { wait: ".ds .st-preview iframe" }],
  ["Design, buttons", "/#/design?part=shapes", null, null, ['.sp-row-h button:has-text("Buttons")'], { wait: ".ds .st-preview iframe" }],
  ["Design, spacing", "/#/design?part=spacing", null, null, [], { wait: "#radius" }],
  ["Design, header and menu", "/#/design?part=site-header", null, null, [], { wait: ".ds .st-preview iframe" }],
  ["Design, footer", "/#/design?part=footer", null, null, [], { wait: ".ds .st-preview iframe" }],
  // F145: special pages, shared sections (none, and two of them), templates and a theme pack.
  ["Design, special pages", "/#/design?part=special-pages", null, null, [], { wait: ".ds .st-preview iframe" }],
  ["Design, shared sections", "/#/design?part=shared", null, null, [], { wait: ".ds-items", shared: true }],
  ["Design, no shared sections", "/#/design?part=shared", null, null, [], { wait: ".ds-empty" }],
  ["Design, templates", "/#/design?part=templates", null, null, ['.sp-row-h button:has-text("Save this site")'], { wait: ".ds .st-preview iframe" }],
  ["Design, theme pack", "/#/design?part=theme-pack", null, null, [], { wait: ".ds .st-preview iframe" }],
  ["phone Design, special pages", "/#/design?part=special-pages", null, null, [], { phone: true, wait: ".ds" }],
  ["phone Design", "/#/design", null, null, [], { phone: true, wait: ".ds" }],
  ["phone Design, colours with the preview", "/#/design?part=colours", null, null, [".st-preview-toggle"], { phone: true, wait: ".ds" }],
  // F073: a Section's Style tab (Layout, Background, Over and under), then Gradient and Photo picked.
  ["Section Style tab", "/#/edit?path=/", null, '[data-puck-component^="Section"]', [], { then: ['.tb-tab:has-text("Style"):visible'] }],
  ["Section Style tab, gradient", "/#/edit?path=/", null, '[data-puck-component^="Section"]', [], { then: ['.tb-tab:has-text("Style"):visible', '[aria-label="Background"] .sx-seg-option:has-text("Gradient"):visible'] }],
  ["Section Style tab, video", "/#/edit?path=/", null, '[data-puck-component^="Section"]', [], { then: ['.tb-tab:has-text("Style"):visible', '[aria-label="Background"] .sx-seg-option:has-text("Video"):visible'] }],
  // F080: saving a section's style (the name form), and the layout gallery with the new layouts and the "Simple" group.
  ["Section Style tab, saving a style", "/#/edit?path=/", null, '[data-puck-component^="Section"]', [], { then: ['.tb-tab:has-text("Style"):visible', ".es-save:visible"] }],
  // F138: a style picked and taken back: the message with Redo.
  ["Undo message", "/#/design?part=styles", null, null, ['.st-look[aria-pressed="false"]', "#af-undo", ".un-text:has-text('Undid')"], { wait: ".ds" }],
  // F140: History: then and now over the canvas, a sitting opened to its saves, one page on show, the first save (nothing before it), and the phone.
  ["History", "/#/edit?path=/", null, null, ["#hi-open-history", ".hi-line"], { history: 3 }],
  ["History, saves opened", "/#/edit?path=/", null, null, ["#hi-open-history", ".hi-open", ".hi-saves .hi-version", '.hi-seg button:has-text("Then")'], { history: 3 }],
  ["History, nothing yet", "/#/edit?path=/", null, null, ["#hi-open-history"], { history: 1 }],
  ["phone History", "/#/edit?path=/", null, null, [".hi-phone-open", ".hi-line"], { phone: true, wait: ".ps", history: 3 }],
  // F114: the phone's bottom sheet: Edit (half), Publish, Pages, folded to Peek, and Full.
  ["phone sheet, Edit", "/#/edit?path=/", null, null, [], { phone: true, wait: ".ps" }],
  ["phone sheet, Publish", "/#/edit?path=/", null, null, ['.ps-tab:has-text("Publish")'], { phone: true, wait: ".ps" }],
  ["phone sheet, Pages", "/#/edit?path=/", null, null, ['.ps-tab:has-text("Pages")'], { phone: true, wait: ".ps" }],
  ["phone sheet, Peek", "/#/edit?path=/", null, null, ['.ps-size-button[aria-label="Show less"]'], { phone: true, wait: ".ps" }],
  ["phone sheet, Full", "/#/edit?path=/", null, null, ['.ps-size-button[aria-label="Show more"]'], { phone: true, wait: ".ps" }],
  // F143: Settings is a screen: as it opens, the address open, on the phone.
  ["Settings", "/#/settings", null, null, [], { wait: ".se" }],
  ["Settings, web address open", "/#/settings?group=address", null, null, [], { wait: "#site-address" }],
  ["phone Settings", "/#/settings", null, null, [], { phone: true, wait: ".se" }],
  // F091, F146: a page's menu open, on the Pages screen.
  ["Dashboard", "/#/", null, null, [], { wait: ".bui .th iframe" }],
  ["Dashboard, on a phone", "/#/", null, null, [], { phone: true, wait: ".bui .th iframe" }],
  ["Pages, page menu", "/#/pages", null, null, ['[data-pick="/about"]', "[data-more]"], { wait: "[data-item] .th iframe" }],
  ["Pages, making one with mistakes", "/#/pages", null, null, ['button:has-text("New page")', 'button:has-text("Create and open")'], { wait: "[data-item] .th iframe" }],
  // F148: the lists on a phone, and a post's menu with the question before deleting.
  ["phone Pages, page menu", "/#/pages", null, null, ['[data-pick="/about"]', "[data-more]"], { phone: true, wait: "[data-item] .th iframe" }],
  ["Posts, deleting one", "/#/posts", null, null, ["[data-more]", '[role="dialog"] button:has-text("Delete")'], { wait: "[data-item] .th iframe" }],
  ["phone Posts", "/#/posts", null, null, [], { phone: true, wait: "[data-item] .th iframe" }],
  // F149, F152: Photos: one chosen beside the grid, the to-do list, the question before deleting, and the details alone on a phone.
  ["Photos", "/#/media", null, null, [], { media: true, wait: "[data-pick]" }],
  ["Photos, details", "/#/media", null, null, ['[data-pick="stage.jpg"]', "[data-detail] summary"], { media: true, wait: "[data-pick]" }],
  ["Photos, to describe", "/#/media?show=no-description", null, null, [], { media: true, wait: "[data-pick]" }],
  ["Photos, deleting one", "/#/media", null, null, ['[data-pick="door.jpg"]', "[data-delete]"], { media: true, wait: "[data-pick]" }],
  ["phone Photos", "/#/media", null, null, [], { media: true, phone: true, wait: "[data-pick]" }],
  ["phone Photos, details", "/#/media", null, null, ['[data-pick="door.jpg"]'], { media: true, phone: true, wait: "[data-pick]" }],
  // F098: the one full-screen gallery: opened from This page, a layout chosen, the Hero topic, and the Mine tab.
  ["layout gallery", "/#/edit?path=/", null, null, ['.af-add-section', "dialog[open]"]],
  ["layout gallery, Hero chosen", "/#/edit?path=/", null, null, ['.af-add-section', '.ag-filter-option:has-text("Hero")', ".lg-card-button"]],
  ["layout gallery, whole pages", "/#/edit?path=/", null, null, ['.af-add-section', '.ag-filter-option:has-text("Whole pages")']],
  // F112: the gallery with a section selected first ("Put it: After …" is offered).
  ["layout gallery, after a section", "/#/edit?path=/", null, '[data-puck-component^="Section"]', [], { then: ['.pd-path-page:visible', '.af-add-section:visible'] }],
  // F147: Publish is one panel, on every screen; in the page editor with this page's checks.
  ["Publish in the editor", "/#/edit?path=/", null, null, ["button.af-publish", ".pb-passed summary"]],
  ["Publish, back from a Fix", "/#/edit?path=/", null, null, ["button.af-publish", ".pb-fix"], { samples: true }],
  ["Publish on Pages", "/#/pages", null, null, ["button.af-publish"], { wait: "button.af-publish" }],
  ["Publish on Design", "/#/design", null, null, ["button.af-publish"], { wait: "button.af-publish" }],
  ["Publish on a phone", "/#/", null, null, ["button.af-publish"], { phone: true, wait: "button.af-publish" }],
  ["layout gallery, Mine", "/#/edit?path=/", null, null, ['.af-add-section', '.lg-kind-option:has-text("Mine")']],
  // F078: the Table's cells, the Video's notes, Pricing's Style tab, an Icon list switched to Numbers.
  ["Table cells", "/#/post?slug=check-blocks", blocksPost, '[data-puck-component^="Table"]'],
  ["Video notes", "/#/post?slug=check-blocks", blocksPost, '[data-puck-component^="Video"]'],
  ["Pricing Style tab", "/#/post?slug=check-blocks", blocksPost, '[data-puck-component^="Pricing"]', [], { then: ['.tb-tab:has-text("Style"):visible'] }],
  // F079: the Map's pin field, the Tabs working in the canvas, the Slideshow's Style tab (speed shows with autoplay).
  ["Map pin field", "/#/post?slug=check-blocks", blocksPost, '[data-puck-component^="Map"]'],
  ["Tabs selected", "/#/post?slug=check-blocks", blocksPost, '[data-puck-component^="Tabs"]'],
  ["Slideshow Style tab", "/#/post?slug=check-blocks", blocksPost, '[data-puck-component^="Slideshow"]', [], { then: ['.tb-tab:has-text("Style"):visible'] }],
  // F077: a Card's icon picker (Content tab), then a category picked.
  ["Card icon picker", "/#/edit?path=/", null, '[data-puck-component^="Card"]', [], { then: ['.ic-chip:has-text("Food"):visible'] }],
  // F074: a Columns row's Style tab, then boxes and a highlighted column picked.
  ["Columns Style tab", "/#/edit?path=/", null, '[data-puck-component^="Card"]', [], { then: ['button:text-is("Columns"):visible', '.tb-tab:has-text("Style"):visible'] }],
  ["Columns Style tab, boxes and highlight", "/#/edit?path=/", null, '[data-puck-component^="Card"]', [], { then: ['button:text-is("Columns"):visible', '.tb-tab:has-text("Style"):visible', '[aria-label="Box behind each column"] [aria-label="Muted"]:visible', '[aria-label="Highlight a column"] [aria-label="Column 2"]:visible'] }],
  // F082: the post page design with its Post title block selected, the blog design's starting designs, and the Posts screen's design cards.
  ["post page design, title selected", "/#/design?kind=post", null, '[data-puck-component^="PostTitle"]', []],
  ["blog page design, starting designs", "/#/design?kind=blog", null, null, ['button:has-text("Layouts")', '.ag-filter-option:has-text("Starting designs")']],
  ["Page not found design", "/#/design?kind=notFound", null, null, []],
  ["posts screen with designs", "/#/posts", null, null, [], { wait: "[data-detail] iframe" }],
  // F081: the media library's photo details with the focal point picker.
  ["media library, focal point", "/#/edit?path=/", null, '[data-puck-component^="Card"]', [], { media: true, then: ['button:has-text("Choose photo"):visible', '.mp-photo[data-file="stage.jpg"]'] }],
  // F141: client mode. The client's side: their pages, their page, a photo, sending, the phone; someone not invited.
  ["client, their pages", "/", null, null, [], { people: "client", wait: ".cm-page" }],
  ["client, their page", "/#/my-page?path=%2F", null, null, ['button:has-text("Next part to change")'], { people: "client", wait: ".cm-frame" }],
  ["client, changing a photo", "/#/my-page?path=%2F", null, null, ["frame:.cm-frame [data-cm-pill]"], { people: "client", media: true, wait: ".cm-frame" }],
  ["client, all parts in a list", "/#/my-page?path=%2F", null, null, ['button:has-text("All parts in a list")'], { people: "client", wait: ".cm-frame" }],
  ["client, sending", "/#/my-page?path=%2F", null, null, ['button:has-text("Send to designer")'], { people: "client", wait: ".cm-frame" }],
  ["client, on the phone", "/#/my-page?path=%2F", null, null, [], { people: "client", wait: ".ps", phone: true }],
  ["client, not invited", "/", null, null, [], { people: "stranger", wait: "h1" }],
  // The owner's side: what was sent, looking at it, sending it back; People, the invitation form, and the one-time setup.
  ["Sent to you, in Publish", "/#/", null, null, ["button.af-publish"], { people: "owner", wait: "button.af-publish" }],
  ["Sent to you, looking at it", "/#/", null, null, ["button.af-publish", ".cm-request button"], { people: "owner", wait: "button.af-publish" }],
  ["Sent to you, sending back", "/#/", null, null, ["button.af-publish", ".cm-request button", 'button:has-text("Send back…")'], { people: "owner", wait: "button.af-publish" }],
  ["Sent to you, on the phone", "/#/edit?path=/", null, null, [".qe-publish"], { people: "owner", wait: ".qe-publish", phone: true }],
  ["People", "/#/settings?group=people", null, null, [".cm-getin summary"], { people: "owner", wait: ".cm-person" }],
  ["People, inviting", "/#/settings?group=people", null, null, [".cm-invite", '.cm-form button[type="submit"]'], { people: "owner", wait: ".cm-person" }],
  ["People, setup", "/#/settings?group=people", null, null, ['button:has-text("Make a password")'], { people: "setup", wait: ".cm-steps" }],
  // F113: the all-sites Templates list in the split, a second template on show.
  ["app Templates, split", "/#/sites?view=templates", null, null, [".as-templates li:nth-child(2) .sx-pick"], { app: "none", wait: ".sx-view iframe" }],
];
// F093: floating bars on the page (the typing bar, the text toolbar, the block's action bar) and the app's save message.
const BARS = ".it-bar, .rt-floating .rt-toolbar, .rt-floating .rt-link, [class*='_DraggableComponent-actions_'], .crust-status";
// The page builder screens open the Home page. They use a frozen copy of the demo Home (as a browser draft), so
// changing the real site in content/ never breaks this check.
const demoHome = JSON.parse(await readFile(new URL("../packages/render/src/fixtures/sample-content/pages/index.json", import.meta.url), "utf8"));
/** F140: the demo Home's saves, newest first: now, one a little before it, and one from an earlier day with other words. */
const historyOf = (count) => {
  const older = structuredClone(demoHome);
  older.title = "Welcome";
  const words = JSON.stringify(older.puck.content).replace(/"text":"[^"]+","level":"h1"/, '"text":"An older welcome","level":"h1"');
  older.puck.content = JSON.parse(words).slice(0, -1);
  const ids = ["a", "b", "c"].map((c) => c.repeat(40));
  const dates = ["2026-12-02T10:20:00Z", "2026-12-02T10:05:00Z", "2026-12-01T16:40:00Z"];
  return {
    list: { ok: true, live: ids[1], next: null, versions: ids.slice(0, count).map((id, i) => ({ id, at: "/", date: dates[i], parent: ids[i + 1] ?? null })) },
    page: (id) => ({ ok: true, page: id === ids[2] ? older : demoHome }),
  };
};
/** F141: the server's answers for the owner (one page sent, with a part both changed), a client, someone uninvited, and before setup. */
const demoSite = JSON.parse(await readFile(new URL("../packages/render/src/fixtures/sample-content/site.json", import.meta.url), "utf8"));
const homeWithPhoto = JSON.parse(JSON.stringify(demoHome).replace('"imageSrc":""', '"imageSrc":"/media/stage.jpg"'));
const firstHeading = JSON.stringify(demoHome).match(/"type":"Heading","props":\{[^{}]*?"id":"([^"]+)"/)[1];
const peopleAnswers = (who, path, method) => {
  const request = { path: "/", title: "Home", state: "sent", reply: "", decidedAt: null, sentAt: "2026-12-22T09:00:00Z", note: "Can the button be green?", edits: [{ id: `${firstHeading}:text`, was: "Words from before", now: "Fresh bread every day" }] };
  if (path === "/api/status") return who === "stranger" ? { ok: false, notInvited: true, error: "This email address hasn't been invited to this site." } : { ok: true, configured: true, ...(who === "client" ? { client: { id: "c1", name: "Rosa" } } : {}) };
  if (path === "/api/client") return (q) => (q.get("path") ? { ok: true, page: homeWithPhoto, site: demoSite, sections: [], request: null } : { ok: true, name: "Rosa", pages: [{ path: "/", title: "Home", state: "returned" }, { path: "/menu", title: "Menu", state: null }] });
  if (path === "/api/people" && method === "POST") return { ok: false, field: "name", error: "Write their name (up to 60 characters)." };
  if (path === "/api/people")
    return who === "setup"
      ? { ok: true, available: true, missing: ["OWNER_EMAIL", "PEOPLE_KEY"], owners: [], people: [], requests: [] }
      : { ok: true, available: true, missing: [], owners: ["owner@example.com"], people: [{ id: "c1", name: "Rosa", email: "rosa@bakery.example", pages: ["/"], addedAt: "2026-12-01T10:00:00Z" }], requests: [{ ...request, person: { id: "c1", name: "Rosa" } }] };
  if (path === "/api/page" && method === "GET") return { ok: true, page: demoHome };
  return null;
};
const fakeApp = await readFile(new URL("./fake-tauri.js", import.meta.url), "utf8");

const server = await serve(distDir);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
let failures = 0;
// CHECK_PART=1/3: every third screen, so the parts can run side by side (CHECK_ONLY picks screens by name).
const [part, parts] = (process.env.CHECK_PART ?? "1/1").split("/").map(Number);
if (!(part >= 1 && part <= parts)) throw new Error("CHECK_PART looks like 1/3.");
let turn = 0;
try {
  // F085: every screen in the app's light look and in its dark look (the computer's setting, which the app follows).
  for (const scheme of ["light", "dark"])
  for (const [name, hash, post, select, clicks = [], { app, wait, firstRun, update, media, then = [], phone, samples, history, people, shared } = {}] of screens) {
    const label = `${name} (${scheme})`;
    if (process.env.CHECK_ONLY && !new RegExp(process.env.CHECK_ONLY).test(name)) continue;
    if (turn++ % parts !== part - 1) continue;
    // F114: a phone entry is drawn at 390 × 844 (the page editor is the bottom-sheet quick edit there).
    const page = await browser.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, colorScheme: scheme, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
    if (media) {
      const items = [
        { file: "stage.jpg", alt: "The band on stage", width: 1920, height: 1200, bytes: 400000, uploadedAt: "2026-11-02T10:00:00Z", focus: { x: 18, y: 45 } },
        { file: "door.jpg", alt: "", width: 1920, height: 1280, bytes: 300000, uploadedAt: "2026-11-01T10:00:00Z" },
      ];
      await page.route("**/api/media", (r) => r.fulfill({ json: { ok: true, items, usage: { "stage.jpg": [{ path: "/", title: "Home" }, { path: "/blog/first/", title: "First post" }] } } }));
      await page.route("**/media/*.jpg", async (r) =>
        r.fulfill({ contentType: "image/jpeg", body: await readFile(new URL(`./starter-templates/photos/${r.request().url().includes("stage") ? "signal/cinema-curtain" : "corner/tool-wall"}.jpg`, import.meta.url)) }),
      );
    }
    if (people) {
      await page.route("**/api/*", (r) => {
        const url = new URL(r.request().url());
        const answer = peopleAnswers(people, url.pathname, r.request().method());
        return answer ? r.fulfill({ json: typeof answer === "function" ? answer(url.searchParams) : answer }) : r.fallback();
      });
    }
    if (history) {
      const saves = historyOf(history);
      await page.route("**/api/history?*", (r) => {
        const id = new URL(r.request().url()).searchParams.get("version");
        return r.fulfill({ json: id ? saves.page(id) : saves.list });
      });
    }
    if (shared)
      await page.addInitScript(() => {
        const text = (id, words) => ({ type: "Heading", props: { id, text: words, level: "h2", align: "left" } });
        const list = [["cta", "Launching this spring?"], ["quotes", "Client quotes"]].map(([id, name]) => ({ id, name, savedAt: "", content: [text(`h-${id}`, name)] }));
        localStorage.setItem("crust:sections", JSON.stringify(list));
      });
    if (app) await page.addInitScript(`window.__FAKE_TAURI__ = ${JSON.stringify({ host: app, firstRun, update })};\n${fakeApp}`);
    if (hash.startsWith("/#/edit?path=/") && !app) {
      await page.addInitScript((home) => {
        localStorage.setItem("crust:page:/", JSON.stringify({ page: home, updatedAt: new Date().toISOString(), savedToGitHub: true }));
      }, demoHome);
    }
    if (samples) {
      const t = JSON.parse(await readFile(new URL("../templates/corner.crust", import.meta.url), "utf8"));
      await page.addInitScript(([chrome, home]) => {
        localStorage.setItem("crust:draft:chrome", JSON.stringify(chrome));
        localStorage.setItem("crust:page:/", JSON.stringify({ page: home, updatedAt: new Date().toISOString(), savedToGitHub: true }));
      }, [{ header: t.header, footer: t.footer }, t.pages.find((p) => p.path === "/")]);
    }
    if (post) {
      await page.addInitScript((p) => {
        localStorage.setItem(`crust:post:${p.slug}`, JSON.stringify({ post: p, updatedAt: new Date().toISOString(), savedToGitHub: false }));
      }, post);
    }
    await page.goto(server.url + hash, { waitUntil: "load" });
    // Wait for Puck's canvas and the blocks inside it (or the screen's own landmark).
    await page.waitForSelector(wait ?? "iframe", { timeout: 20_000 });
    await page.waitForTimeout(1500);
    // Buttons to press in order; a last "dialog[open]" only waits for the dialog to be there.
    for (const button of clicks) {
      if (button === "dialog[open]") await page.waitForSelector(button, { timeout: 10_000 });
      else if (button.startsWith("select:")) {
        // "select:<css>=<value>" picks an option in a dropdown.
        const at = button.lastIndexOf("=");
        await page.locator(button.slice(7, at)).first().selectOption(button.slice(at + 1));
      } else if (button.startsWith("frame:")) {
        // "frame:<iframe> <css>" presses something inside a frame.
        const [frame, ...rest] = button.slice(6).split(" ");
        await page.frameLocator(frame).locator(rest.join(" ")).first().click();
      } else await page.locator(button).first().click();
      await page.waitForTimeout(800);
    }
    if (select) {
      // A Section is clicked near its corner, so the Section itself is selected rather than a block inside it.
      await page.frameLocator("#preview-frame").locator(select).first().click(select.includes("Section") ? { position: { x: 12, y: 12 } } : undefined);
      if (select.includes("Text")) await page.waitForSelector(".rt-editor", { state: "attached", timeout: 10_000 });
      // F090/F093: a Heading opens for typing with its bar; scan that state, bar showing.
      if (select.includes("Heading")) {
        const bar = page.frameLocator("#preview-frame").locator(".it-bar").first();
        // The click above is a real one: it opens the heading for typing (no Enter fallback, so a dead click fails here).
        await bar.waitFor({ state: "attached", timeout: 10_000 });
      }
      await page.waitForTimeout(500);
    }
    // F073: buttons to press once the block is selected (its settings panel).
    for (const button of then) {
      await page.locator(button).first().click();
      await page.waitForTimeout(600);
    }
    await page.addScriptTag({ content: axeSource });
    const runAxe = () =>
      // eslint-disable-next-line no-undef
      axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } });
    const results = await page.evaluate(runAxe);
    // F093: the canvas frame is its own document, so it is scanned on its own (the page the owner is editing, in its editing state).
    const canvas = await (await page.$("#preview-frame"))?.contentFrame();
    if (canvas) {
      await canvas.addScriptTag({ content: axeSource });
      const inFrame = await canvas.evaluate(runAxe);
      for (const v of inFrame.violations) {
        // The site's own links inside the canvas are edited, not used (a click selects the block), and Puck's floating
        // action bar can sit over the link above a selected block. Their size is checked on the published pages (check:a11y).
        if (v.id === "target-size") v.nodes = v.nodes.filter((n) => !n.html.startsWith("<a "));
        if (!v.nodes.length) continue;
        v.help = `in the page preview: ${v.help}`;
        v.nodes = v.nodes.map((n) => ({ ...n, target: ["#preview-frame", ...n.target] }));
        results.violations.push(v);
      }
      // Focus never hidden under a floating bar (WCAG 2.4.11).
      const covered = await canvas.evaluate((selector) => {
        const a = document.activeElement;
        if (!a || a === document.body) return null;
        const r = a.getBoundingClientRect();
        for (const bar of document.querySelectorAll(selector)) {
          if (bar.contains(a) || a.contains(bar)) continue;
          const b = bar.getBoundingClientRect();
          // Hidden means mostly covered (WCAG 2.4.11 AA: not entirely hidden; half is the line this check draws).
          const across = Math.min(r.right, b.right) - Math.max(r.left, b.left);
          const down = Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top);
          if (b.width && b.height && across > 0 && down > 0 && (across * down) / Math.max(1, r.width * r.height) >= 0.5) return a.tagName.toLowerCase() + (a.className ? "." + String(a.className).split(" ")[0] : "");
        }
        return null;
      }, BARS);
      if (covered) results.violations.push({ id: "focus-obscured", impact: "serious", help: "Focus is hidden under a floating bar", nodes: [{ target: ["#preview-frame", covered] }] });
    }
    const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    const minor = results.violations.filter((v) => !bad.includes(v));
    if (bad.length) {
      failures += bad.length;
      console.log(`✗ ${label}: ${bad.length} serious issue(s)`);
      for (const v of bad) {
        console.log(`   - ${v.help} [${v.id}, ${v.impact}]`);
        for (const n of v.nodes.slice(0, 3)) console.log(`       at ${n.target.join(" ")}`);
      }
    } else {
      console.log(`✓ ${label}: no serious issues${minor.length ? ` (${minor.length} minor, not blocking)` : ""}`);
    }
    for (const v of minor) console.log(`   · minor: ${v.help} [${v.id}] at ${v.nodes[0]?.target.join(" ")}`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
if (failures) {
  console.log(`\nBuilder accessibility check failed: ${failures} serious issue(s).`);
  process.exit(1);
}
console.log("\nBuilder accessibility check passed.");
