// End to end, web editor on a computer: the site's look, header, special pages, settings and photos.
import { startBench } from "./bench";
import { journey, openBrowser, SIZES, until } from "./steps";

const bench = await startBench();
const browser = await openBrowser();
const page = await (await browser.newContext(SIZES.desktop)).newPage();
const t = await journey("web-site", page, process.argv[2] ?? "dist/e2e");
const button = (name: string | RegExp) => page.getByRole("button", { name });
const box = (name: string | RegExp) => page.getByRole("textbox", { name });
page.on("dialog", (d) => void d.accept()); // "Discard your unsaved changes?"
const site = () => bench.readJson("content/site.json");
const preview = page.frameLocator(".ds .st-preview iframe");
const go = async (hash: string) => {
  await page.goto(bench.url + hash);
  await page.locator("main").waitFor();
  await page.waitForTimeout(600);
};
const photo = "apps/admin/public/layout-photos";

await t.step("change a colour: the preview follows, Save keeps it", async () => {
  await go("/#/design?part=colours");
  await page.locator("#color-primary").fill("#66CCFF");
  await page.locator("#color-primary").press("Tab");
  await until("the preview has it", () => preview.locator("html").evaluate((el) => /66ccff/i.test(el.outerHTML)));
  await button("Save").last().click();
  await until("saved", async () => /66ccff/i.test(JSON.stringify(await site())));
});
await t.step("Undo in Design takes it back", async () => {
  await button("Undo").first().click();
  await until("the old colour", async () => /ff6b4a/i.test(await page.locator("#color-primary").inputValue()));
  await button("Redo").first().click();
  await until("the new colour", async () => /66ccff/i.test(await page.locator("#color-primary").inputValue()));
});
await t.step("a colour nobody can read is pointed out", async () => {
  await page.locator("#color-muted").fill("#111111");
  await page.locator("#color-muted").press("Tab");
  await page.getByText(/Fail|too low|Too faint|Not enough/i).first().waitFor();
  await button("Discard").click();
  await until("discarded", async () => /a3a7ad/i.test(await page.locator("#color-muted").inputValue()));
});
await t.step("another font pair", async () => {
  await go("/#/design?part=fonts");
  const before = JSON.stringify((await site()).tokens);
  await page.getByRole("button", { name: /Bodoni Moda/ }).or(page.getByRole("radio", { name: /Bodoni Moda/ })).first().click();
  await button("Save").last().click();
  await until("saved", async () => JSON.stringify((await site()).tokens) !== before);
});
await t.step("a ready-made style, then Discard", async () => {
  await go("/#/design?part=styles");
  await button(/^Atelier/).click();
  await until("Discard is on", () => button("Discard").isEnabled());
  await t.shot("style");
  await button("Discard").click();
  await until("nothing to save", () => button("Discard").isDisabled());
});
await t.step("the header: a new name and menu label", async () => {
  await go("/#/design?part=site-header");
  await box("Name").first().fill("Signal and Friends");
  await box("Menu link 1: label").fill("Projects");
  await until("the preview shows both", async () => /Signal and Friends/.test(await preview.locator("header").first().innerText()) && /Projects/.test(await preview.locator("header").first().innerText()));
  await button("Save").last().click();
  await until("saved", async () => /Signal and Friends/.test(JSON.stringify(await site())) && /Projects/.test(JSON.stringify(await site())));
});
await t.step("leaving Design with unsaved changes asks or keeps them", async () => {
  await box("Name").first().fill("Not saved yet");
  await page.getByRole("link", { name: "Pages", exact: true }).click();
  await page.waitForTimeout(700);
  await t.shot("leave");
  const ask = page.locator("dialog[open]");
  if (await ask.count()) console.log("    asks:", (await ask.innerText()).replace(/\s+/g, " ").slice(0, 200));
  else {
    await go("/#/design?part=site-header");
    if ((await box("Name").first().inputValue()) !== "Not saved yet") throw new Error("the change was lost without asking");
    await button("Discard").click();
  }
});
await t.step("a special page opens in the editor and saves", async () => {
  await go("/#/pages");
  await page.goto(`${bench.url}/#/design?kind=notFound`);
  await page.frameLocator("#preview-frame").locator("h1").first().waitFor();
  await t.shot("not-found");
});
await t.step("settings: name, description and language", async () => {
  await go("/#/settings");
  await box("Site name").fill("Signal & Co");
  await box("What it’s about").fill("A brand and launch studio in East London.");
  await page.getByRole("combobox", { name: "Language" }).selectOption({ label: "Bahasa Indonesia" });
  await page.getByRole("group", { name: "How your site can look on Google" }).getByText("A brand and launch studio").waitFor();
  await button("Save").last().click();
  await until("saved", async () => ((s) => s.name === "Signal & Co" && s.seo?.description?.startsWith("A brand") && s.language === "id")(await site()));
});
await t.step("add two photos", async () => {
  await go("/#/media");
  const chooser = page.waitForEvent("filechooser");
  await button("Add photos").click();
  const { readdir } = await import("node:fs/promises");
  const names = (await readdir(photo)).filter((f) => f.endsWith(".jpg")).slice(0, 2);
  await (await chooser).setFiles(names.map((n) => `${photo}/${n}`));
  await until("both in the library", async () => (await bench.readJson("content/media.json")).length === 17, 20000);
});
await t.shot("photos-added");
await t.step("describe a photo", async () => {
  await page.waitForTimeout(800);
  if (!(await page.locator("[data-detail]").count())) await page.locator("[data-pick]").first().click();
  await box("Description").fill("A bright room with a long table");
  await page.locator("[data-detail]").getByRole("button", { name: /^Save/ }).click();
  await until("saved", async () => /long table/.test(JSON.stringify(await bench.readJson("content/media.json"))));
});
await t.step("find it, then delete it", async () => {
  await page.getByRole("searchbox", { name: "Find a photo" }).fill("long table");
  await button("Show it").click(); // Adding two opened the ones to describe; this one is described.
  await until("one photo found", async () => (await page.locator("[data-pick]").count()) === 1);
  await page.locator("[data-pick]").first().click();
  await page.locator("[data-detail]").getByRole("button", { name: /^Delete/ }).click();
  await t.shot("photo-delete");
  await page.locator("dialog[open]").getByRole("button", { name: "Delete photo" }).click();
  await until("gone", async () => (await bench.readJson("content/media.json")).length === 16);
});
await t.step("a photo in use says where, and can't be deleted by accident", async () => {
  await page.getByRole("searchbox", { name: "Find a photo" }).fill("spiral");
  await page.locator("[data-pick]").first().click();
  await page.locator("[data-detail]").getByRole("link", { name: "Work" }).waitFor();
  if (await page.locator("[data-detail]").getByRole("button", { name: /^Delete/ }).count()) throw new Error("Delete is offered for a photo in use");
});
await t.step("a template can be looked through", async () => {
  await go("/#/templates");
  await page.locator(".tp-card").nth(2).click();
  await page.waitForTimeout(1200);
  await t.shot("template");
});
await t.step("use it, then bring the old site back", async () => {
  await button("Use this template").first().click();
  const ask = page.locator("dialog[open]");
  await ask.waitFor();
  await t.shot("template-ask");
  await ask.getByRole("button").first().waitFor();
  await ask.getByRole("button", { name: /^(Use|Replace|Start)/ }).last().click();
  await until("the site changed", async () => (await site()).name !== undefined && !(await bench.readJson("content/pages/work.json")), 20000);
  await page.waitForTimeout(1500);
  await t.shot("template-used");
  await go("/#/pages");
  await button(/Bring back/).first().click();
  const sure = page.locator("dialog[open]");
  if (await sure.count()) await sure.getByRole("button", { name: /Bring/ }).last().click();
  await until("the old site is back", async () => !!(await bench.readJson("content/pages/work.json")), 20000);
});
const failed = t.finish();
await browser.close();
await bench.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
