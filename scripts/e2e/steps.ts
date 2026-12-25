// Shared by the end-to-end journeys: named steps that keep going after a failure, with a picture and the screen's
// words when one fails.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Browser, type BrowserContextOptions, type Page } from "playwright-core";

export const SIZES: Record<"desktop" | "phone", BrowserContextOptions> = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
};
export const openBrowser = (): Promise<Browser> => chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium" });
// The editor cancels its own requests when a screen closes, and Chrome mentions sandboxed previews; neither is a fault.
const NOISE = /Blocked script execution in 'about:srcdoc'|favicon|api\/page\?path=/;

export async function journey(name: string, page: Page, out: string) {
  await mkdir(out, { recursive: true });
  page.setDefaultTimeout(6000);
  const results: { step: string; ok: boolean; why?: string }[] = [];
  let expected = false;
  page.on("pageerror", (e) => results.push({ step: "page error", ok: false, why: e.message }));
  page.on("console", (m) => m.type() === "error" && !expected && !NOISE.test(m.text() + m.location().url) && results.push({ step: "console error", ok: false, why: `${m.text().slice(0, 300)} ${m.location().url}` }));
  let n = 0;
  return {
    /** While true, browser errors are part of the test (GitHub down, signed out). */
    expectErrors: (on: boolean) => void (expected = on),
    async step(step: string, run: () => Promise<unknown>) {
      n++;
      try {
        await run();
        results.push({ step, ok: true });
        console.log(`✓ ${name} ${n}. ${step}`);
      } catch (e) {
        const why = String((e as Error).message).split("\n").slice(0, 4).join(" ").slice(0, 400);
        results.push({ step, ok: false, why });
        const file = join(out, `${name}-${n}`.replace(/\W+/g, "-"));
        await page.screenshot({ path: `${file}.png` }).catch(() => undefined);
        await writeFile(`${file}.txt`, await page.locator("body").ariaSnapshot().catch(() => "")).catch(() => undefined);
        console.log(`✗ ${name} ${n}. ${step}\n    ${why}\n    ${file}.png`);
      }
    },
    shot: (label: string) => page.screenshot({ path: join(out, `${name}-${label}.png`) }),
    finish() {
      for (const r of results.filter((x) => !x.ok && /error$/.test(x.step))) console.log(`✗ ${name} ${r.step}: ${r.why}`);
      return results.filter((r) => !r.ok).length;
    },
  };
}

export async function until(what: string, test: () => Promise<unknown> | unknown, ms = 8000) {
  const end = Date.now() + ms;
  for (;;) {
    if (await test()) return;
    if (Date.now() > end) throw new Error(`Never happened: ${what}`);
    await new Promise((ok) => setTimeout(ok, 100));
  }
}

/** The Pages and Posts lists (F151): choose a page or post by its name. */
export const pick = (page: Page, name: string) => page.locator("[data-pick]").filter({ has: page.getByText(name, { exact: true }) }).click();
/** Choose it if it isn't yet, then press something in its More menu. */
export async function more(page: Page, name: string, item: string, shot?: () => Promise<unknown>) {
  const button = page.getByRole("button", { name: `More for ${name}`, exact: true });
  if (!(await button.isVisible())) await pick(page, name);
  await button.click();
  const row = page.getByRole("dialog", { name, exact: true }).getByRole("button", { name: item, exact: true });
  await row.waitFor();
  await shot?.();
  await row.click();
}
