// End to end: the owner's own list of eight things to try, in his order, on one copy of the site, ending in a real
// publish. Checks that the clean-up in step 8 leaves only the change he means to keep.
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startBench } from "./bench";
import { journey, openBrowser, SIZES, until } from "./steps";

const live = await mkdtemp(join(tmpdir(), "crust-checklist-"));
const bench = await startBench({ publishTo: live });
const browser = await openBrowser();
const out = process.argv[2] ?? "dist/e2e";
const page = await (await browser.newContext(SIZES.desktop)).newPage();
page.on("dialog", (d) => void d.accept()); // "Discard your unsaved changes?"
const t = await journey("checklist", page, out);
const canvas = page.frameLocator("#preview-frame");
const button = (name: string | RegExp) => page.getByRole("button", { name });
const box = (name: string | RegExp) => page.getByRole("textbox", { name });
const site = () => bench.readJson("content/site.json");
const saved = (path: string) => bench.readJson(`content/pages/${path}.json`);
const words = () => canvas.locator("body").innerText();
const start = await bench.store.filesAt((await bench.store.head())!, "content");
const startSite = JSON.stringify(await site());
const more = async (name: string, item: string) => {
  await button(`More for ${name}`).click();
  await page.locator(".pp-menu").getByRole("button", { name: item, exact: true }).click();
};
const menu = async () => ((await site()).header?.menu ?? []).map((m: { label: string }) => m.label).join(",");

await t.step("1 Page: create it and add two sections", async () => {
  await page.goto(bench.url);
  await page.getByRole("heading", { name: /Dashboard$/, level: 1 }).waitFor();
  await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Pages" }).click();
  await button("New page").click();
  await box("Title").fill("Try out");
  await button("Create and open").click();
  await page.getByRole("heading", { name: "Editing Try out" }).waitFor();
  for (const layout of ["Big statement Hero", "One large sentence Intro"]) {
    await button("Add section").first().click();
    const gallery = page.locator("dialog[open]");
    await gallery.getByRole("button", { name: layout }).click();
    if (await gallery.isVisible()) await gallery.getByRole("button", { name: /^(Add|Insert)/ }).last().click();
    await gallery.waitFor({ state: "hidden" });
  }
  await canvas.locator('[data-puck-component^="Section"]').nth(1).waitFor();
});
await t.step("1 Page: change a headline, Undo straight away", async () => {
  const heading = canvas.locator("h1, h2").first();
  await heading.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const at = (await heading.boundingBox())!;
  for (let i = 0; i < 2; i++) {
    await page.mouse.click(at.x + 60, at.y + at.height / 2);
    await page.waitForTimeout(500);
  }
  const before = await words();
  const sections = await canvas.locator('[data-puck-component^="Section"]').count();
  await page.keyboard.press("Control+a");
  await page.keyboard.type("A headline to take back");
  await until("the new headline", async () => (await words()).includes("to take back"));
  await button("Undo").first().click();
  await until("the old headline", async () => (await words()) === before);
  if ((await canvas.locator('[data-puck-component^="Section"]').count()) !== sections) throw new Error("Undo took a section too");
  await t.shot("undo");
  await until("the page is saved without it", async () => { const p = await saved("try-out"); return p?.puck.content.length >= 2 && !/take back/.test(JSON.stringify(p)); }, 15000);
});
await t.step("2 Menu: add, move with the arrows, delete, bring back", async () => {
  await page.getByRole("link", { name: /^Back to/ }).click();
  await more("Try out", "Add to menu");
  await until("in the menu", async () => (await menu()).includes("Try out"));
  const before = await menu();
  await button("Move Try out up in the menu").click();
  await until("moved up", async () => (await menu()) !== before);
  await button("Move Try out down in the menu").click();
  await until("moved back down", async () => (await menu()) === before);
  await more("Try out", "Delete");
  await page.locator("dialog[open]").getByRole("button", { name: "Delete page" }).click();
  await until("deleted", async () => !(await saved("try-out")) && !(await menu()).includes("Try out"));
  await page.getByText("Recently deleted").first().click();
  await t.shot("deleted");
  await button(/(Bring back|Restore).*Try out|Bring back/).first().click();
  await until("back", async () => !!(await saved("try-out")));
  await t.shot("back");
});
await t.step("3 Post: write one with a cover photo, delete it", async () => {
  const post = () => bench.readJson("content/posts/a-test-post.json");
  await page.goto(`${bench.url}/#/posts`);
  await button("New post").click();
  await box("Title (required)").fill("A test post");
  await button("Create and edit").click();
  await page.getByRole("heading", { name: /^Editing post: A test post/ }).waitFor();
  const settings = button("Post settings").first();
  if ((await settings.getAttribute("aria-pressed")) !== "true") await settings.click();
  await button("Choose photo").click();
  const photos = page.locator("dialog[open]");
  await photos.getByRole("radio", { name: /spiral staircase/ }).click();
  await photos.getByRole("button", { name: "Use this photo" }).click();
  await until("the cover is saved, with its words", async () => { const p = await post(); return p?.cover?.includes("spiral") && p.coverAlt; }, 15000);
  await t.shot("post");
  await page.getByRole("link", { name: /^Back to/ }).click();
  await button("More for A test post").click();
  await page.locator(".pp-menu").getByRole("button", { name: "Delete" }).click();
  await button(/^Delete post/).click();
  await until("deleted", async () => !(await post()));
});
await t.step("4 Design: a colour and a font in the preview, then Discard", async () => {
  const preview = page.frameLocator(".ds .st-preview iframe").locator("html");
  const before = JSON.stringify(await site());
  await page.goto(`${bench.url}/#/design?part=colours`);
  const old = await page.locator("#color-primary").inputValue();
  await page.locator("#color-primary").fill("#66CCFF");
  await page.locator("#color-primary").press("Tab");
  await until("the preview has the colour", () => preview.evaluate((el) => /66ccff/i.test(el.outerHTML)));
  await page.goto(`${bench.url}/#/design?part=fonts`);
  await button(/Bodoni Moda/).or(page.getByRole("radio", { name: /Bodoni Moda/ })).first().click();
  await until("the preview has the font", () => preview.evaluate((el) => /Bodoni Moda/i.test(getComputedStyle(el.querySelector("h1, h2")!).fontFamily)));
  await until("the preview kept the colour", () => preview.evaluate((el) => /66ccff/i.test(el.outerHTML)));
  await t.shot("design");
  await button("Discard").click();
  await until("nothing left to save", () => button("Discard").isDisabled());
  await until("the preview is back", () => preview.evaluate((el) => !/66ccff/i.test(el.outerHTML) && !/Bodoni Moda/i.test(getComputedStyle(el.querySelector("h1, h2")!).fontFamily)));
  await page.goto(`${bench.url}/#/design?part=colours`);
  await until("the old colour is back", async () => (await page.locator("#color-primary").inputValue()) === old);
  if (JSON.stringify(await site()) !== before) throw new Error("Discard still saved something");
});
await t.step("5 Photos: a logo in dark mode", async () => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(`${bench.url}/#/media`);
  await page.locator(".ph-card").filter({ has: page.locator('img[src*="logo-"]') }).first().click();
  await page.locator(".ph-details img").first().waitFor();
  await page.waitForTimeout(600);
  await t.shot("logo-dark");
  await page.getByText("Choose what stays in view").click();
  // Most logos are dark and see-through: thumbnail, large picture and crop pictures all need a light ground.
  for (const at of [".ph-card.is-logo img", ".ph-large", ".ph-focus img >> nth=0", ".ph-focus img >> nth=1"]) {
    const rgb = await page.locator(at).first().evaluate((el) => getComputedStyle(el).backgroundColor.match(/[\d.]+/g)!.map(Number));
    if (rgb.length > 3 && rgb[3] === 0 || Math.min(rgb[0]!, rgb[1]!, rgb[2]!) < 180) throw new Error(`${at} sits on ${rgb.join(",")}, too dark for a dark logo`);
  }
});
await t.step("5 Photos: add one and describe it", async () => {
  const count = (await bench.readJson("content/media.json")).length;
  const chooser = page.waitForEvent("filechooser");
  await button("Add photos").click();
  await (await chooser).setFiles("apps/admin/public/layout-photos/" + (await import("node:fs")).readdirSync("apps/admin/public/layout-photos").find((f) => f.endsWith(".jpg"))!);
  await until("in the library", async () => (await bench.readJson("content/media.json")).length === count + 1, 20000);
  await page.waitForTimeout(800);
  if (!(await page.locator(".ph-details").count())) await page.locator(".ph-card").first().click();
  await box("What does it show?").fill("A test photo of a room");
  await page.locator(".ph-details").getByRole("button", { name: "Save" }).click();
  await until("described", async () => /test photo of a room/.test(JSON.stringify(await bench.readJson("content/media.json"))));
  await t.shot("photo-dark");
  await page.emulateMedia({ colorScheme: "light" });
});
await t.step("6 Keyboard: Tab, arrows, Enter and Delete in the outline", async () => {
  await page.goto(`${bench.url}/#/pages`);
  await page.getByRole("link", { name: "Edit Try out", exact: true }).click();
  const items = page.getByRole("treeitem", { name: "Section" });
  await items.first().waitFor();
  const on = () => page.evaluate(() => { const el = document.activeElement; return el?.getAttribute("role") === "treeitem" ? (el.getAttribute("aria-label") || el.textContent || "item").trim() : ""; });
  await page.locator("body").press("Tab");
  for (let i = 0; i < 80 && !(await on()); i++) await page.keyboard.press("Tab");
  if (!(await on())) throw new Error("Tab never reached the outline");
  const first = await page.evaluateHandle(() => document.activeElement);
  await page.keyboard.press("ArrowDown");
  if (await first.evaluate((el) => el === document.activeElement)) throw new Error("the arrow didn't move");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  await t.shot("outline");
  await page.getByRole("button", { name: "Back to Try out" }).click();
  const before = await items.count();
  await items.last().focus();
  await page.keyboard.press("Delete");
  await until("one section fewer", async () => (await items.count()) === before - 1);
  await until("saved", async () => (await saved("try-out")).puck.content.length === before - 1, 15000);
});

const phone = await (await browser.newContext(SIZES.phone)).newPage();
const p = await journey("checklist-phone", phone, out);
const heading = phone.getByRole("textbox", { name: "Heading, part 1", exact: true });
let was = "";
const edit = async (text: string) => {
  await phone.goto(`${bench.url}/#/pages`);
  await phone.getByRole("link", { name: "Studio", exact: true }).tap();
  await heading.waitFor();
  was ||= await heading.inputValue();
  await heading.fill(text);
};
const about = async () => JSON.stringify(await saved("about"));
await p.step("7 Phone: change a heading, Save", async () => {
  await edit("A heading from my phone");
  await phone.getByRole("button", { name: "Save", exact: true }).first().tap();
  await until("saved", async () => (await about()).includes("A heading from my phone"));
  await p.shot("saved");
});
await p.step("8 Clean up: put the heading back, delete the test page", async () => {
  await edit(was);
  await phone.getByRole("button", { name: "Save", exact: true }).first().tap();
  await until("the old heading", async () => !(await about()).includes("from my phone"));
  await phone.goto(`${bench.url}/#/pages`);
  await phone.getByRole("button", { name: "More for Try out" }).tap();
  await phone.locator(".pp-menu").getByRole("button", { name: "Delete" }).tap();
  await phone.getByRole("button", { name: "Delete page" }).tap();
  await until("gone", async () => !(await saved("try-out")));
});
await p.step("8 What is left over from the test", async () => {
  const now = await bench.store.filesAt((await bench.store.head())!, "content");
  const left = [...new Set([...start.keys(), ...now.keys()])].filter((f) => start.get(f) !== now.get(f));
  console.log("    changed since the start:", left.join(", ") || "nothing");
  if (JSON.stringify(await site()) !== startSite) throw new Error("site.json is not as it was");
  const odd = left.filter((f) => !/media/.test(f));
  if (odd.length) throw new Error(`left behind: ${odd.join(", ")}`);
});
await p.step("8 Sign-in runs out: the change is kept and explained", async () => {
  p.expectErrors(true);
  await edit("Kept through signing in");
  bench.state.email = null;
  await phone.getByRole("button", { name: "Save", exact: true }).first().tap();
  await phone.getByText(/sign-in has run out/i).first().waitFor();
  await p.shot("signed-out");
  bench.state.email = "owner@example.com";
  if ((await heading.inputValue()) !== "Kept through signing in") throw new Error("the words were lost");
  p.expectErrors(false);
});
await p.step("8 A small change to keep: Save and publish", async () => {
  await edit("A small change to keep");
  await phone.getByRole("button", { name: "Save and publish" }).tap();
  await until("the publish ended", () => bench.publishes.length === 1, 180_000);
  if (!bench.publishes[0]!.ok) throw new Error(bench.publishes[0]!.error);
});
await p.step("8 The finished website has it, and nothing from the test", async () => {
  if (!(await readFile(join(live, "about/index.html"), "utf8")).includes("A small change to keep")) throw new Error("the live page has the old words");
  for (const gone of ["try-out", "blog/a-test-post"]) if (await stat(join(live, gone)).catch(() => null)) throw new Error(`${gone} is on the live site`);
  await phone.getByRole("link", { name: "Back to Pages" }).tap();
  await phone.getByRole("button", { name: /^Publish/ }).first().tap();
  await phone.getByText("Live.", { exact: true }).waitFor({ timeout: 15_000 });
  await p.shot("live");
});
const failed = t.finish() + p.finish();
await browser.close();
await bench.close();
await rm(live, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
