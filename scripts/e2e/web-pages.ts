// End to end, web editor on a computer with a mouse: a page made, edited, saved, moved, renamed, deleted and brought back,
// then published. Usage: npx tsx scripts/e2e/web-pages.ts [outDir]
import { startBench } from "./bench";
import { journey, openBrowser, SIZES, until } from "./steps";

const bench = await startBench();
const browser = await openBrowser();
const page = await (await browser.newContext(SIZES.desktop)).newPage();
const t = await journey("web-pages", page, process.argv[2] ?? "dist/e2e");
const canvas = page.frameLocator("#preview-frame");
const button = (name: string | RegExp) => page.getByRole("button", { name });
const saved = (path: string) => bench.readJson(`content/pages/${path}.json`);

await t.step("open Pages from the dashboard", async () => {
  await page.goto(bench.url);
  await page.getByRole("heading", { name: /Dashboard$/, level: 1 }).waitFor();
  await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Pages" }).click();
  await page.getByRole("heading", { name: "In your site’s menu" }).waitFor();
});
await t.step("make a page", async () => {
  await button("New page").click();
  await page.getByRole("textbox", { name: "Title" }).fill("Our Prices");
  if ((await page.getByRole("textbox", { name: "Address" }).inputValue()) !== "our-prices") throw new Error("the address isn't made from the title");
  await button("Create and open").click();
  await page.getByRole("heading", { name: "Editing Our Prices" }).waitFor();
});
await t.step("add two sections from the gallery", async () => {
  for (const layout of ["Big statement Hero", "One large sentence Intro"]) {
    await button("Add section").first().click();
    const gallery = page.locator("dialog[open]");
    await gallery.getByRole("button", { name: layout }).click();
    const insert = gallery.getByRole("button", { name: /^(Add|Insert)/ });
    if (await gallery.isVisible()) await insert.last().click();
    await gallery.waitFor({ state: "hidden" });
  }
  await canvas.locator('[data-puck-component^="Section"]').nth(1).waitFor();
});
await t.shot("editor");
await t.step("type a new headline in the page", async () => {
  const heading = canvas.locator("h1, h2").first();
  // By position, as a mouse does: the builder lays its own frame over the page.
  await heading.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const box = (await heading.boundingBox())!;
  await page.mouse.click(box.x + 60, box.y + box.height / 2);
  await page.waitForTimeout(500);
  await page.mouse.click(box.x + 60, box.y + box.height / 2);
  await page.waitForTimeout(500);
  await page.keyboard.press("Control+a");
  await page.keyboard.type("Prices without surprises");
  await until("the words on the page", async () => (await canvas.locator("body").innerText()).includes("Prices without surprises"));
});
await t.shot("typed");
await t.step("the page saves", async () => {
  if (!(await saved("our-prices"))) {
    const save = button(/^Save/);
    if (await save.count()) await save.first().click();
  }
  await until("our-prices saved with the new words", async () => JSON.stringify(await saved("our-prices")).includes("Prices without surprises"), 15000);
});
await t.step("move a section with the keyboard, then undo", async () => {
  const order = () => canvas.locator('[data-puck-component^="Section"]').evaluateAll((els) => els.map((e) => e.getAttribute("data-puck-component")));
  const before = await order();
  await page.getByRole("button", { name: "Back to Our Prices" }).click(); // the trail at the top of the settings: back to the page
  await page.getByRole("treeitem", { name: "Section" }).first().focus();
  await page.keyboard.press("Alt+ArrowDown");
  await until("the order changed", async () => (await order()).join() !== before.join());
  await page.waitForTimeout(Number(process.env.UNDO_WAIT ?? 600));
  await button("Undo").first().click();
  await until("the order came back", async () => (await order()).join() === before.join());
});
await t.step("Undo straight after a change takes back that change", async () => {
  const words = () => canvas.locator("body").innerText();
  const before = await words();
  await page.getByRole("treeitem", { name: "Section" }).first().focus();
  await page.keyboard.press("Alt+ArrowDown");
  await until("the order changed", async () => (await words()) !== before);
  await page.keyboard.press("Control+z");
  await until("only the move is taken back", async () => (await words()) === before);
});
await t.step("go back to Pages", async () => {
  await page.getByRole("link", { name: /^Back to/ }).click();
  await page.getByRole("link", { name: "Edit Our Prices", exact: true }).waitFor();
});
await t.shot("list");
const more = async (name: string, item: string) => {
  await button(`More for ${name}`).click();
  await page.locator(".pp-menu").getByRole("button", { name: item, exact: true }).click();
};
const menu = async () => ((await bench.readJson("content/site.json")).header?.menu ?? []).map((m: { label: string }) => m.label).join(",");
await t.step("add it to the menu and move it up", async () => {
  await more("Our Prices", "Add to menu");
  await until("in the menu", async () => (await menu()).includes("Our Prices"));
  const before = await menu();
  await button("Move Our Prices up in the menu").click();
  await until("moved", async () => (await menu()) !== before);
  if (!(await button("Move Our Prices up in the menu").evaluate((el) => el === document.activeElement))) throw new Error("focus left the move button");
});
await t.step("change its address; the menu follows", async () => {
  await more("Our Prices", "Change address");
  await page.getByRole("textbox", { name: "New address" }).fill("prices");
  await page.locator("dialog[open]").getByRole("button", { name: "Change address" }).click();
  await until("the page moved", async () => (await saved("prices")) && !(await saved("our-prices")));
  await until("the menu follows", async () => JSON.stringify(await bench.readJson("content/site.json")).includes('"/prices"'));
  await page.getByText("/prices", { exact: true }).waitFor();
});
await t.step("duplicate it", async () => {
  await more("Our Prices", "Duplicate");
  await page.getByRole("link", { name: /^Edit .*copy/i }).waitFor();
});
await t.step("what's waiting shows on Publish, and publishing works", async () => {
  await button(/^Publish/).first().click();
  const panel = page.locator("dialog[open]");
  await panel.getByText(/prices/i).first().waitFor();
  await t.shot("publish");
  const count = async (text: string | null) => Number(/\d+/.exec(text ?? "")?.[0] ?? 0);
  const badge = await count(await button(/^Publish/).first().textContent());
  const listed = await panel.getByRole("listitem").count();
  if (badge !== listed) throw new Error(`the Publish button says ${badge}, the panel lists ${listed}`);
  await panel.getByRole("button", { name: /^Publish \d/ }).click();
  await button("Save and publish").click();

  await until("published", () => bench.publishes.some((p) => p.ok), 20000);
  await button(/^Publish again/).waitFor({ timeout: 20000 });
  await t.shot("published");
  await page.getByRole("button", { name: "Close Publish" }).click();
});
await t.step("delete it", async () => {
  await more("Our Prices", "Delete");
  await page.locator("dialog[open]").getByRole("button", { name: "Delete page" }).click();
  await until("deleted", async () => !(await saved("prices")));
  await until("off the menu", async () => !(await menu()).includes("Our Prices"));
});
await t.step("bring it back", async () => {
  await page.getByText("Recently deleted").first().click();
  await button(/(Bring back|Restore).*Our Prices|Bring back/).first().click();
  await until("back", async () => !!(await saved("prices")));
});
await t.shot("end");
console.log((await bench.messages()).join("\n"));
const failed = t.finish();
await browser.close();
await bench.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
