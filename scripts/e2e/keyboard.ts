// End to end, web editor with the keyboard only: no pointer is used anywhere in this file.
import { startBench } from "./bench";
import { journey, openBrowser, SIZES, until } from "./steps";

const bench = await startBench();
const browser = await openBrowser();
const page = await (await browser.newContext(SIZES.desktop)).newPage();
const t = await journey("keyboard", page, process.argv[2] ?? "dist/e2e");
const press = (key: string) => page.keyboard.press(key);
/** What has the keyboard, in words, following it into the page being edited; "" when nothing does. */
const focus = () =>
  page.evaluate(() => {
    let el = document.activeElement as HTMLElement | null;
    while (el?.tagName === "IFRAME" && (el as HTMLIFrameElement).contentDocument?.activeElement && (el as HTMLIFrameElement).contentDocument!.activeElement!.tagName !== "BODY") el = (el as HTMLIFrameElement).contentDocument!.activeElement as HTMLElement;
    if (!el || el.tagName === "BODY") return "";
    const by = el.getAttribute("aria-labelledby");
    return (el.getAttribute("aria-label") || (by && document.getElementById(by)?.textContent) || (el as HTMLInputElement).labels?.[0]?.textContent || el.textContent || el.tagName).trim().replace(/\s+/g, " ").slice(0, 80);
  });
/** Tabs until the named thing has the keyboard, and checks that it shows. */
async function tabTo(name: RegExp, max = 60, key = "Tab") {
  const seen: string[] = [];
  for (let i = 0; i < max; i++) {
    await press(key);
    const now = await focus();
    seen.push(now);
    if (name.test(now)) {
      const shows = await page.evaluate(() => {
        const el = document.activeElement!;
        const around = [el, el.parentElement, el.parentElement?.parentElement].filter(Boolean) as Element[];
        return el.tagName === "IFRAME" || around.some((e) => { const c = getComputedStyle(e); return (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== "none"; });
      });
      if (!shows) throw new Error(`"${now}" has the keyboard but nothing shows it`);
      return;
    }
  }
  throw new Error(`Tab never reached ${name}. Passed: ${seen.join(" › ").slice(0, 300)}`);
}
/** Back to the page drawn in the sidebar, from wherever the keyboard is. */
async function toTree() {
  for (let i = 0; i < 80; i++) {
    await press("Shift+Tab");
    if (/^Back to Keys only/.test(await focus())) await press("Enter").then(() => page.waitForTimeout(400));
    if (await page.evaluate(() => document.activeElement?.getAttribute("role") === "treeitem")) return;
  }
  throw new Error("Shift+Tab never reached the page's drawing");
}
const saved = (p: string) => bench.readJson(`content/pages/${p}.json`);

await t.step("skip past the menu", async () => {
  await page.goto(bench.url);
  await page.getByRole("link", { name: "Edit Home" }).first().waitFor();
  await press("Tab");
  if (!/Skip/.test(await focus())) throw new Error(`first stop is "${await focus()}"`);
  await press("Enter");
});
await t.step("make a page", async () => {
  await page.goto(`${bench.url}/#/posts`);
  await page.goto(`${bench.url}/#/pages`);
  await page.getByRole("link", { name: "Edit page: Home" }).waitFor();
  await tabTo(/^New page/);
  await press("Enter");
  await until("the title has the keyboard", async () => /^Title/.test(await focus()));
  await page.keyboard.type("Keys only");
  await press("Enter");
  await page.getByRole("heading", { name: "Editing Keys only" }).waitFor();
});
await t.step("add a section", async () => {
  await tabTo(/^Add section/);
  await press("Enter");
  await page.locator("dialog[open]").waitFor();
  await until("the search has the keyboard", async () => /Search layouts/.test(await focus()));
  await page.keyboard.type("large sentence");
  await page.waitForTimeout(500);
  await tabTo(/^One large sentence/);
  await press("Enter");
  await tabTo(/^Add section/, 20);
  await press("Enter");
  await page.locator("dialog[open]").waitFor({ state: "hidden" });
  if (!(await focus())) throw new Error("nothing has the keyboard after adding");
});
await t.step("walk to a heading, open it, change its words", async () => {
  await page.waitForTimeout(700);
  await toTree();
  await press("Home");
  for (let i = 0; i < 8 && !/^Heading/.test(await focus()); i++) await press("ArrowDown");
  await press("Enter");
  await page.waitForTimeout(500);
  await tabTo(/^Text$/, 30);
  await press("Control+a");
  await page.keyboard.type("Made without a mouse");
  await until("saved", async () => /without a mouse/.test(JSON.stringify(await saved("keys-only"))), 15000);
});
await t.step("move and delete a section from the list", async () => {
  await toTree();
  const items = page.getByRole("treeitem", { name: "Section" });
  while (!/^Section/.test(await focus())) await press("ArrowUp");
  const before = await items.count();
  await press("Alt+ArrowDown");
  await page.waitForTimeout(500);
  // Delete takes the box the keyboard is on, not the one moved before.
  await press("End");
  while (!/^Section/.test(await focus())) await press("ArrowUp");
  await press("Delete");
  await until("one section fewer", async () => (await items.count()) === before - 1);
  if (!(await focus())) throw new Error("nothing has the keyboard after deleting");
  await press("Control+z");
  await until("Undo brings it back", async () => (await items.count()) === before);
});
await t.step("back to the list; move the page in the menu", async () => {
  await tabTo(/^Back to (Pages|Posts)|^Pages$/, 80, "Shift+Tab");
  await press("Enter");
  await page.getByRole("link", { name: "Edit page: Keys only" }).waitFor();
  await tabTo(/^More for Keys only/, 80);
  await press("Enter");
  await tabTo(/^Add to menu/, 5);
  await press("Enter");
  await until("in the menu", async () => /keys-only/.test(JSON.stringify((await bench.readJson("content/site.json")).header.menu)));
  await until("focus stays on its row", async () => /Keys only/.test(await focus()));
  await tabTo(/^Move Keys only up/, 10, "Shift+Tab");
  await press("Enter");
  await press("Enter");
  await until("still on the button", async () => /^Move Keys only up/.test(await focus()));
  await page.waitForTimeout(800);
});
await t.step("delete it; Escape first keeps it", async () => {
  await tabTo(/^More for Keys only/, 10);
  await press("Enter");
  await press("Escape");
  if (!/^More for Keys only/.test(await focus())) throw new Error("Escape didn't give the keyboard back");
  await press("Enter");
  await tabTo(/^Delete/, 8);
  await press("Enter");
  await page.locator("dialog[open]").waitFor();
  await press("Escape");
  await until("focus back on the row", async () => /Keys only/.test(await focus()));
  console.log("    after Escape:", await focus());
  if (!(await saved("keys-only"))) throw new Error("Escape deleted it");
  await press("Enter");
  await tabTo(/^Delete/, 8);
  await press("Enter");
  await page.locator("dialog[open]").waitFor();
  await tabTo(/^Delete page/, 4);
  await press("Enter");
  await until("deleted", async () => !(await saved("keys-only")));
  await until("the keyboard is somewhere sensible", async () => (await focus()) !== "");
});
await t.step("a photo: open, describe, close", async () => {
  await page.goto(`${bench.url}/#/media`);
  await page.locator(".ph-card").first().waitFor();
  await tabTo(/^A crowd with raised hands/);
  await press("Enter");
  await tabTo(/^What does it show/, 25);
  await press("Escape");
  await until("the keyboard is back on the photo", async () => /^A crowd with raised hands/.test(await focus()));
});
await t.step("design: a colour, saved", async () => {
  await page.goto(`${bench.url}/#/design`);
  await page.getByRole("link", { name: /^Colours/ }).waitFor();
  await tabTo(/^Colours/);
  await press("Enter");
  await tabTo(/^Primary/, 40);
  await press("Control+a");
  await page.keyboard.type("#66CCFF");
  await tabTo(/^Save$/, 40);
  await press("Enter");
  await until("saved", async () => /66ccff/i.test(JSON.stringify(await bench.readJson("content/site.json"))));
});
await t.step("publish", async () => {
  await tabTo(/^Publish/, 60, "Shift+Tab");
  await press("Enter");
  await page.locator("dialog[open]").waitFor();
  await tabTo(/^Publish \d/, 6);
  await press("Enter");
  await until("published", () => bench.publishes.some((p) => p.ok), 15000);
  await press("Escape");
  await page.locator("dialog[open]").waitFor({ state: "hidden" });
  await until("the keyboard is back on Publish", async () => /^Publish/.test(await focus()));
});
const failed = t.finish();
await browser.close();
await bench.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
