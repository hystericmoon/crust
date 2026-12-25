// End to end, a real publish: a change made in the editor, sent live, and read back from the finished website's own files.
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startBench } from "./bench";
import { journey, openBrowser, pick, SIZES, until } from "./steps";

const out = await mkdtemp(join(tmpdir(), "crust-site-"));
const bench = await startBench({ publishTo: out });
const browser = await openBrowser();
const page = await (await browser.newContext(SIZES.phone)).newPage();
const t = await journey("publish", page, process.argv[2] ?? "dist/e2e");
await t.step("change a heading on a phone, save and publish", async () => {
  await page.goto(`${bench.url}/#/pages`);
  await pick(page, "Studio");
  await page.getByRole("link", { name: "Edit page: Studio", exact: true }).tap();
  await page.getByRole("textbox", { name: "Heading, part 1", exact: true }).fill("Twelve people and one kettle");
  await page.getByRole("button", { name: "Save and publish" }).tap();
  await until("the publish ended", () => bench.publishes.length === 1, 150_000);
  if (!bench.publishes[0]!.ok) throw new Error(bench.publishes[0]!.error);
});
await t.step("the finished website has it", async () => {
  if (!(await readFile(join(out, "about/index.html"), "utf8")).includes("one kettle")) throw new Error("the live page has the old words");
});
await t.step("the admin says it is live", async () => {
  // As the message on the phone says: "to follow it, open Pages and press Publish."
  await page.getByRole("link", { name: "Back to Pages" }).tap();
  await page.getByRole("button", { name: /^Publish/ }).first().tap();
  await page.getByText("Live.", { exact: true }).waitFor({ timeout: 15_000 });
});
await t.shot("live");
const failed = t.finish();
await browser.close();
await bench.close();
await rm(out, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
