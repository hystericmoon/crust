// End to end, when things go wrong: GitHub down, signed out, a failed publish, two tabs.
import { startBench } from "./bench";
import { journey, openBrowser, SIZES, until } from "./steps";

const bench = await startBench();
const browser = await openBrowser();
const context = await browser.newContext(SIZES.desktop);
const page = await context.newPage();
const t = await journey("trouble", page, process.argv[2] ?? "dist/e2e");
const button = (name: string | RegExp) => page.getByRole("button", { name });
const box = (name: string | RegExp) => page.getByRole("textbox", { name });
t.expectErrors(true);
const alertText = async () => (await page.locator("[role=alert], [role=status], .st-error").allInnerTexts()).join(" ").replace(/\s+/g, " ").trim();
const rename = async (name: string) => {
  await box("Site name").fill(name);
  await button("Save").last().click();
};
await t.step("GitHub is down while saving: says so, keeps the change", async () => {
  await page.goto(`${bench.url}/#/settings`);
  await box("Site name").waitFor();
  bench.state.github = "down";
  await rename("Kept name");
  await until("a message", async () => /couldn.t|try again/i.test(await alertText()));
  console.log("    says:", (await alertText()).slice(0, 220));
  await t.shot("down");
  if ((await box("Site name").inputValue()) !== "Kept name") throw new Error("the change is gone");
  bench.state.github = "ok";
  await button("Save").last().click();
  await until("saved the second time", async () => (await bench.readJson("content/site.json")).name === "Kept name");
});
await t.step("signed out while editing: says so in plain words", async () => {
  bench.state.email = null;
  await rename("After sign-out");
  await until("a message", async () => /sign/i.test(await alertText()));
  console.log("    says:", (await alertText()).slice(0, 220));
  await t.shot("signed-out");
  bench.state.email = "owner@example.com";
  await button("Save").last().click();
  await until("saved after signing in", async () => (await bench.readJson("content/site.json")).name === "After sign-out");
});
await t.step("a publish that fails says nothing changed", async () => {
  bench.state.failPublish = true;
  await button(/^Publish/).first().click();
  await page.locator("dialog[open]").getByRole("button", { name: /^Publish \d/ }).click();
  await page.getByText(/Failed\. Nothing changed/).waitFor({ timeout: 20000 });
  await t.shot("publish-failed");
  bench.state.failPublish = false;
  await page.getByRole("button", { name: "Close Publish" }).click();
});
await t.step("the same page in two tabs: the other one hears of the change", async () => {
  await page.goto(`${bench.url}/#/edit?path=/contact`);
  await page.waitForTimeout(1500);
  const second = await context.newPage();
  await second.goto(`${bench.url}/#/edit?path=/contact`);
  await second.getByRole("treeitem", { name: "Section" }).first().focus();
  await second.waitForTimeout(500);
  await second.keyboard.press("Delete");
  await page.getByText(/in another tab/).first().waitFor({ timeout: 10000 });
  await second.close();
});
await t.step("a wrong address says there's no page", async () => {
  await page.goto(`${bench.url}/#/edit?path=/nope`);
  await page.getByText(/no page/i).first().waitFor();
});
await t.step("a page deleted on the phone stays deleted while it's open here", async () => {
  t.expectErrors(true);
  await page.goto(`${bench.url}/#/pages`);
  await page.getByRole("link", { name: "Edit Services", exact: true }).click();
  const items = page.getByRole("treeitem", { name: "Section" });
  await items.first().waitFor();
  const phone = await (await browser.newContext(SIZES.phone)).newPage();
  await phone.goto(`${bench.url}/#/pages`);
  await phone.getByRole("button", { name: "More for Services" }).tap();
  await phone.locator(".pp-menu").getByRole("button", { name: "Delete" }).tap();
  await phone.getByRole("button", { name: "Delete page" }).tap();
  const there = () => bench.readJson("content/pages/services.json");
  await until("deleted", async () => !(await there()));
  await items.first().focus();
  await page.keyboard.press("Alt+ArrowDown");
  await page.getByText(/deleted or got a new address somewhere else/).waitFor({ timeout: 15000 });
  await t.shot("deleted-elsewhere");
  if (await there()) throw new Error("the page came back");
  await page.reload();
  await page.getByText(/changes from last time/).waitFor();
  if (await there()) throw new Error("reloading brought the page back");
  await phone.reload();
  await phone.getByText("Recently deleted").first().tap();
  await phone.getByRole("button", { name: /(Bring back|Restore).*Services|Bring back/ }).first().tap();
  await until("back", there);
  await page.getByRole("button", { name: "Save them now" }).click();
  await until("saved again", async () => !(await page.getByText(/changes from last time/).count()));
  await phone.close();
  t.expectErrors(false);
});
const failed = t.finish();
await browser.close();
await bench.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
