// End to end, web editor on a phone: every room from the bottom bar, quick edit, a new page and a post.
import { startBench } from "./bench";
import { journey, more, openBrowser, pick, SIZES, until } from "./steps";

const bench = await startBench();
const browser = await openBrowser();
const page = await (await browser.newContext({ ...SIZES.phone, colorScheme: "dark" })).newPage();
const t = await journey("phone", page, process.argv[2] ?? "dist/e2e");
const button = (name: string | RegExp) => page.getByRole("button", { name });
const box = (name: string | RegExp) => page.getByRole("textbox", { name });

await t.step("every room from the bottom bar", async () => {
  await page.goto(bench.url);
  for (const room of ["Posts", "Photos", "Design", "Settings", "Pages"]) {
    await page.getByRole("link", { name: room, exact: true }).tap();
    await page.getByRole("heading", { level: 1, name: room }).waitFor();
  }
});
await t.step("quick edit: change a heading, save", async () => {
  await pick(page, "Studio");
  await page.getByRole("link", { name: "Edit page: Studio", exact: true }).tap();
  await page.getByRole("textbox", { name: "Heading, part 1", exact: true }).fill("Twelve people and one kettle");
  await until("the picture follows", async () => (await page.frameLocator("main iframe").first().locator("body").innerText()).includes("one kettle"));
  await button("Save").first().tap();
  await until("saved", async () => /one kettle/.test(JSON.stringify(await bench.readJson("content/pages/about.json"))));
});
await t.shot("quick");
await t.step("quick edit: change a photo", async () => {
  await button("Change photo").first().tap();
  const photos = page.locator("dialog[open]");
  await photos.getByRole("radio", { name: /spiral staircase/ }).tap();
  await photos.getByRole("button", { name: "Use this photo" }).tap();
  await button("Save").first().tap();
  await until("saved", async () => /spiral/.test(JSON.stringify(await bench.readJson("content/pages/about.json"))));
});
await t.step("save and publish from quick edit", async () => {
  await box("Page title").fill("The studio");
  await button("Save and publish").tap();
  await until("published", () => bench.publishes.some((p) => p.ok), 15000);
});
await t.shot("published");
await t.step("a new page", async () => {
  await page.getByRole("link", { name: /^Back to/ }).tap();
  await button("New page").tap();
  await box("Title").fill("Phone page");
  await button("Create and open").tap();
  await page.waitForTimeout(2500);
  await t.shot("new-page");
  await page.getByText("Phone page").first().waitFor();
});
await t.step("move a page in the menu, then delete one", async () => {
  await page.goto(`${bench.url}/#/pages`);
  await button("Move Work down in the menu").tap();
  await until("moved", async () => (await bench.readJson("content/site.json")).header.menu[0].label !== "Work");
  await more(page, "Services", "Delete", () => t.shot("menu"));
  await button("Delete page").tap();
  await until("gone", async () => !(await bench.readJson("content/pages/services.json")));
  await page.getByText(/^Deleted “Services”/).first().waitFor();
});
await t.step("a post in the full builder: add a section", async () => {
  await page.goto(`${bench.url}/#/post?slug=northfield-sold-out`);
  await button("This post").tap();
  await button("Add section").first().tap();
  await page.locator("dialog[open]").waitFor();
  await t.shot("gallery");
  await page.locator("dialog[open]").getByRole("button", { name: "One large sentence Intro" }).tap();
  await page.locator("dialog[open]").getByRole("button", { name: "Add section" }).tap();
  await until("saved", async () => (await bench.readJson("content/posts/northfield-sold-out.json")).puck.content.length > 1, 15000);
});
await t.step("design: a colour with the preview", async () => {
  await page.goto(`${bench.url}/#/design?part=colours`);
  await page.locator("#color-primary").fill("#66CCFF");
  await button("Show preview").tap();
  await page.waitForTimeout(600);
  await t.shot("design-preview");
  await button(/Hide preview|Back to|Close|Show settings/).first().tap();
  await button("Save").last().tap();
  await until("saved", async () => /66ccff/i.test(JSON.stringify(await bench.readJson("content/site.json"))));
});
const failed = t.finish();
await browser.close();
await bench.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
