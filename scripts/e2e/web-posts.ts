// End to end, web editor on a computer: a post made, given its details, edited, re-dated, deleted; and the blog page.
import { startBench } from "./bench";
import { journey, openBrowser, SIZES, until } from "./steps";

const bench = await startBench();
const browser = await openBrowser();
const page = await (await browser.newContext(SIZES.desktop)).newPage();
const t = await journey("web-posts", page, process.argv[2] ?? "dist/e2e");
const canvas = page.frameLocator("#preview-frame");
const button = (name: string | RegExp) => page.getByRole("button", { name });
const box = (name: string | RegExp) => page.getByRole("textbox", { name });
const saved = () => bench.readJson("content/posts/a-quiet-winter.json");
const SLOW = 15000;

await t.step("make a post", async () => {
  await page.goto(`${bench.url}/#/posts`);
  await button("New post").click();
  await box("Title (required)").fill("A quiet winter");
  if ((await box("Address (required)").inputValue()) !== "a-quiet-winter") throw new Error("the address isn't made from the title");
  await button("Create and edit").click();
  await page.getByRole("heading", { name: /^Editing post: A quiet winter/ }).waitFor();
});
await t.step("write a first paragraph", async () => {
  const text = canvas.locator('[data-puck-component^="Text"]').first();
  await text.waitFor({ timeout: SLOW });
  await text.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const at = (await text.boundingBox())!;
  await page.mouse.click(at.x + 40, at.y + at.height / 2);
  await page.waitForTimeout(700);
  await page.mouse.click(at.x + 40, at.y + at.height / 2);
  await page.waitForTimeout(500);
  await page.keyboard.press("Control+a");
  await page.keyboard.type("Three months of planning, written down.");
  await until("the words on the page", async () => (await canvas.locator("body").innerText()).includes("written down"));
});
await t.step("summary and cover photo in Post settings", async () => {
  const settings = button("Post settings").first();
  if ((await settings.getAttribute("aria-pressed")) !== "true") await settings.click();
  await box(/^Summary/).fill("What we planned over the winter.");
  await button("Choose photo").click();
  const photos = page.locator("dialog[open]");
  await photos.getByRole("radio", { name: /spiral staircase/ }).click();
  await photos.getByRole("button", { name: "Use this photo" }).click();
  await photos.waitFor({ state: "hidden" });
});
await t.shot("editor");
await t.step("the post saves with all of it", () =>
  until("saved", async () => {
    const p = await saved();
    return p?.cover?.includes("spiral") && p.coverAlt && p.description === "What we planned over the winter." && JSON.stringify(p.puck).includes("written down");
  }, SLOW));
await t.step("it is in the list, with its date", async () => {
  await page.getByRole("link", { name: /^Back to/ }).click();
  await page.getByRole("link", { name: "Edit A quiet winter" }).waitFor();
});
await t.shot("list");
await t.step("an older date moves it down the list", async () => {
  await page.getByRole("link", { name: "Edit A quiet winter" }).click();
  const date = page.locator('input[type="date"]:visible');
  await page.waitForTimeout(1500);
  if (!(await date.count())) await button("Post settings").first().click();
  await date.first().fill("2026-01-05");
  await until("saved", async () => (await saved())?.date === "2026-01-05", SLOW);
  await page.getByRole("link", { name: /^Back to/ }).click();
  await until("last in the list", async () => (await page.locator("main time").last().textContent())?.includes("January 5"));
});
await t.step("delete it", async () => {
  await button("More for A quiet winter").click();
  await page.locator(".pp-menu").getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: /^Delete post/ }).click();
  await until("deleted", async () => !(await saved()));
});
await t.shot("deleted");
await t.step("blog page title", async () => {
  await box("Title").fill("Journal");
  await button("Save blog page").click();
  await until("saved", async () => (await bench.readJson("content/blog.json")).title === "Journal");
});
const failed = t.finish();
await browser.close();
await bench.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
