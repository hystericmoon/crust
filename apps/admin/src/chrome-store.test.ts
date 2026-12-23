// @vitest-environment happy-dom
import { defaultFooter, defaultHeader, findChromePlaceholders, keepChromePlaceholder, markChromeSamples } from "@crust/blocks";
import { afterEach, expect, it } from "vitest";
import { loadSavedChrome, saveChrome } from "./chrome-store";

afterEach(() => localStorage.clear());

it("F137: kept sample words stay kept, and a simple footer stays simple, whatever the site itself has", () => {
  const site = markChromeSamples({ header: defaultHeader("Corner", []), footer: { ...defaultFooter, text: "Mill Lane" } });
  let mine = site;
  for (const p of findChromePlaceholders(site)) mine = keepChromePlaceholder(mine, p);
  expect(saveChrome(mine)).toBe(true);
  const back = loadSavedChrome({ ...site, footer: { ...site.footer, kind: "blocks", section: "site-footer" } });
  expect(findChromePlaceholders(back)).toEqual([]);
  expect(back.footer.kind).toBeUndefined();
  expect(back.footer.text).toBe("Mill Lane");
});
