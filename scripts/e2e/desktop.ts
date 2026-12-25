// End to end, the desktop app: its screens in a browser, with the app's own commands over sites in memory
// (apps/admin/src/sites/fake-app.ts), seeded with this repository's content.
import { readdir, readFile } from "node:fs/promises";
import { fakeApp } from "../../apps/admin/src/sites/fake-app";
import { startBench } from "./bench";
import { journey, openBrowser, SIZES, until } from "./steps";

const bench = await startBench(); // only for the admin's files
const browser = await openBrowser();
const context = await browser.newContext(SIZES.desktop);
const app = fakeApp();
const first = app.sites.get("My site")!;
for (const f of await readdir("content", { recursive: true, withFileTypes: true }))
  if (f.isFile()) first.files.set(`${f.parentPath}/${f.name}`, new Uint8Array(await readFile(`${f.parentPath}/${f.name}`)));

const host = { connected: false, published: 0, built: [] as { path: string }[] };
const connection = () => (host.connected ? { host: "cloudflare", accountName: "Rina", project: "signal", url: "https://signal.pages.dev", lastPublished: host.published ? Date.now() : null, hasToken: true } : null);
const commands: Record<string, (a: Record<string, any>) => unknown> = {
  host_status: () => ({ connection: connection(), suggestedName: "signal" }),
  host_check_token: () => [{ id: "acc1", name: "Rina" }],
  host_open_token_page: () => null,
  host_connect: () => ((host.connected = true), connection()),
  site_build: (a) => ((host.built = a.files), { pages: host.built.length, photos: 0, searchable: 5, redirects: 0, problems: [] }),
  host_publish: () => ((host.published += 1), { url: "https://signal.pages.dev", uploaded: 12, files: 40 }),
  update_status: () => ({ current: "0.1.3", enabled: true, ready: null }),
  update_check: () => ({ state: "upToDate", current: "0.1.3" }),
  "plugin:event|listen": () => 1,
  "plugin:event|unlisten": () => null,
};
await context.exposeFunction("__app", async (cmd: string, args: unknown, bytes: string | null, headers: Record<string, string>) => {
  try {
    const run = commands[cmd];
    const answer = run ? run((args ?? {}) as Record<string, any>) : await app.invoke(cmd, bytes === null ? (args as never) : (new Uint8Array(Buffer.from(bytes, "base64")) as never), { headers } as never);
    return answer instanceof ArrayBuffer ? { bytes: Buffer.from(answer).toString("base64") } : { value: answer ?? null };
  } catch (e) {
    return { error: String(e) };
  }
});
await context.addInitScript(`(() => {
  let next = 1;
  const pack = (b) => { let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
  window.__TAURI_INTERNALS__ = {
    invoke: async (cmd, args, options) => {
      const raw = args instanceof Uint8Array ? args : args instanceof ArrayBuffer ? new Uint8Array(args) : null;
      const r = await window.__app(cmd, raw ? null : args, raw ? pack(raw) : null, options?.headers ?? {});
      if (r.error !== undefined) throw r.error;
      return r.bytes === undefined ? r.value : Uint8Array.from(atob(r.bytes), (c) => c.charCodeAt(0)).buffer;
    },
    transformCallback: () => next++, unregisterCallback: () => {}, convertFileSrc: (p) => p,
    metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
  };
})()`);
const page = await context.newPage();
// The app serves the open site's own photos.
await page.route("**/media/*", (r) => {
  const bytes = app.sites.get(app.open())?.files.get(`content/media/${decodeURIComponent(new URL(r.request().url()).pathname.split("/").pop()!)}`);
  return bytes ? r.fulfill({ body: Buffer.from(bytes) }) : r.fulfill({ status: 404 });
});
page.on("dialog", (d) => void d.accept());
const t = await journey("desktop", page, process.argv[2] ?? "dist/e2e");
const button = (name: string | RegExp) => page.getByRole("button", { name });
const box = (name: string | RegExp) => page.getByRole("textbox", { name });
const file = (path: string) => { const b = app.sites.get(app.open())?.files.get(path); return b ? new TextDecoder().decode(b) : null; };

await t.step("every room, and no Sign out", async () => {
  await page.goto(bench.url);
  for (const room of ["Pages", "Posts", "Photos", "Design", "Settings"]) {
    await page.getByRole("link", { name: room, exact: true }).click();
    await page.getByRole("heading", { level: 1, name: room }).waitFor();
  }
  if (await page.getByText("Sign out").count()) throw new Error("the desktop app offers Sign out");
});
await t.step("make a page: it is a file in the site's folder", async () => {
  await page.goto(`${bench.url}/#/pages`);
  await button("New page").click();
  await box("Title").fill("On this computer");
  await button("Create and open").click();
  await page.getByRole("heading", { name: "Editing On this computer" }).waitFor();
  await button("Add section").first().click();
  const gallery = page.locator("dialog[open]");
  await gallery.getByRole("button", { name: "One large sentence Intro" }).click();
  await gallery.getByRole("button", { name: "Add section" }).click();
  await until("the file", () => /"Section/.test(file("content/pages/on-this-computer.json") ?? ""), 15000);
});
await t.shot("editor");
await t.step("a post, then delete both", async () => {
  await page.goto(`${bench.url}/#/posts`);
  await button("New post").click();
  await box("Title (required)").fill("Local note");
  await button("Create and edit").click();
  await page.getByRole("heading", { name: /^Editing post: Local note/ }).waitFor();
  await page.getByRole("link", { name: /^Back to/ }).click();
  await button("More for Local note").click();
  await page.locator(".pp-menu").getByRole("button", { name: "Delete" }).click();
  await button(/^Delete post/).click();
  await page.goto(`${bench.url}/#/pages`);
  await button("More for On this computer").click();
  await page.locator(".pp-menu").getByRole("button", { name: "Delete" }).click();
  await button("Delete page").click();
  await until("both gone", () => !file("content/pages/on-this-computer.json") && !file("content/posts/local-note.json"));
});
await t.step("add a photo", async () => {
  await page.goto(`${bench.url}/#/media`);
  const chooser = page.waitForEvent("filechooser");
  await button("Add photos").click();
  await (await chooser).setFiles("content/media/atrium.jpg");
  await until("in the library", () => JSON.parse(file("content/media.json")!).length === 16, 20000);
});
await t.step("connect a host, then publish", async () => {
  await page.goto(`${bench.url}/#/pages`);
  await button(/^Publish/).first().click();
  await t.shot("publish");
  await page.locator("dialog[open]").getByRole("button", { name: /Cloudflare Pages/ }).click();
  await page.waitForTimeout(600);
  await t.shot("connect");
  const ask = page.locator("dialog[open]").last();
  await ask.getByLabel("Paste the token").fill("a-token-for-the-bench-1234567890abcdef");
  await ask.getByRole("button", { name: "Check token" }).click();
  await page.waitForTimeout(800);
  await t.shot("connect-2");
  if (!host.connected) await page.locator("dialog[open]").getByRole("button", { name: /^(Connect|Create|Use|Continue)/ }).last().click();
  await until("connected", () => host.connected);
  await page.waitForTimeout(800);
  if (!host.published) await button(/^Publish( \d| site| again|$)/).last().click();
  await until("published", () => host.published === 1, 20000);
  if (host.built.length < 5) throw new Error(`only ${host.built.length} pages were built`);
});
await t.shot("published");
await t.step("sites: a new one, rename, duplicate, delete, open the first", async () => {
  await page.goto(`${bench.url}/#/sites`);
  await button("New site").first().click();
  await page.waitForTimeout(500);
  await t.shot("new-site");
  await page.getByRole("textbox").first().fill("Second site");
  await button(/^(Create|Make)/).last().click();
  await until("two sites", () => app.sites.size === 2);
  await page.waitForTimeout(1500);
  await page.goto(`${bench.url}/#/sites`);
  await t.shot("sites");
  await button(/^Rename.*Second site/).click();
  await page.getByRole("textbox").last().fill("Renamed site");
  await page.keyboard.press("Enter");
  await until("renamed", () => app.sites.has("Renamed site"));
  await page.waitForTimeout(1500); // the open site: the app starts again with its new folder
  await page.goto(`${bench.url}/#/sites`);
  await button(/^Duplicate.*Renamed site/).first().click();
  await page.waitForTimeout(400);
  if (app.sites.size === 2) await page.keyboard.press("Enter");
  await until("three sites", () => app.sites.size === 3);
  await page.waitForTimeout(500);
  await button(/^Delete.*Renamed site/).last().click();
  await page.waitForTimeout(400);
  await t.shot("site-delete");
  await button(/^Delete/).last().click();
  await until("two again", () => app.sites.size === 2);
});
const failed = t.finish();
await browser.close();
await bench.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exitCode = failed ? 1 : 0;
