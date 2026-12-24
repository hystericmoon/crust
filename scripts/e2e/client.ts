// End to end, client mode: the owner invites someone, who gets the simple editor; a stranger gets in nowhere.
import { startBench } from "./bench";
import { journey, openBrowser, SIZES, until } from "./steps";

const bench = await startBench({ clientMode: true });
const browser = await openBrowser();
const context = await browser.newContext(SIZES.desktop);
const page = await context.newPage();
const t = await journey("client", page, process.argv[2] ?? "dist/e2e");
const button = (name: string | RegExp) => page.getByRole("button", { name });
const box = (name: string | RegExp) => page.getByRole("textbox", { name });
await t.step("client mode: the owner invites a client", async () => {
  await page.goto(`${bench.url}/#/settings?group=people`);
  await page.getByText("People").first().waitFor();
  await page.waitForTimeout(1000);
  await t.shot("people");
  await button("Invite a person").click();
  await page.getByRole("textbox", { name: "Name", exact: true }).fill("Rina");
  await box("Email address they sign in with").fill("rina@example.com");
  await page.getByRole("checkbox", { name: "Every page, also new ones" }).check();
  await page.getByRole("button", { name: "Invite", exact: true }).click();
  await page.getByText("rina@example.com").first().waitFor();
});
await t.step("client mode: the client gets the simple editor, not the builder", async () => {
  bench.state.email = "rina@example.com";
  const client = await (await browser.newContext(SIZES.desktop)).newPage();
  await client.goto(bench.url);
  await client.waitForTimeout(2500);
  await client.screenshot({ path: `${process.argv[2] ?? "dist/e2e"}/client-client.png` });
  if (await client.getByRole("link", { name: "Design", exact: true }).count()) throw new Error("the client sees Design");
  await client.getByRole("link", { name: "Studio" }).or(client.getByRole("button", { name: "Studio" })).first().waitFor();
  await client.close();
});
await t.step("client mode: a stranger is refused in plain words", async () => {
  bench.state.email = "stranger@example.com";
  const other = await (await browser.newContext(SIZES.desktop)).newPage();
  await other.goto(bench.url);
  await other.getByText(/hasn.t been invited|invite/i).first().waitFor({ timeout: 6000 });
  await other.screenshot({ path: `${process.argv[2] ?? "dist/e2e"}/client-stranger.png` });
  await other.close();
});
const failed = t.finish();
await browser.close();
await bench.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
