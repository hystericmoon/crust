// @vitest-environment happy-dom
/** F143: the Settings screen: every part is there, edits go through the app's own draft, Save's checks, and where addresses land. */
import { defaultTokens, migrateChrome } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SettingsGroup } from "../app-frame/SiteNav";
import { SiteStyleContext, type SiteStyle } from "../sections/site-style";
import { StylesPanelContext, type StylesPanelState } from "../styles-panel/context";
import { bundledLoader } from "../templates/collect";
import { SettingsScreen } from "./SettingsScreen";

const api = vi.hoisted(() => ({ publishRuns: vi.fn(), lastTemplate: vi.fn() }));
vi.mock("../api-client", async (original) => ({ ...(await original<object>()), ...api }));
const desktop = vi.hoisted(() => ({ on: false }));
vi.mock("../desktop/content", async (original) => ({ ...(await original<object>()), desktopContent: () => (desktop.on ? {} : null) }));

beforeEach(() => {
  desktop.on = false;
  api.publishRuns.mockResolvedValue({ ok: true, runs: [], liveUrl: "https://crust-site.pages.dev" });
  api.lastTemplate.mockResolvedValue({ ok: true, last: null });
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 })));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

const chrome = migrateChrome({ name: "Studio" } as never, []);
async function setup(over: Partial<StylesPanelState> = {}, group?: SettingsGroup) {
  const style: SiteStyle = { tokens: defaultTokens, setTokens: vi.fn(), dirty: false, save: async () => "", discard: vi.fn() };
  const p: StylesPanelState = {
    site: { name: "Studio", language: "en" },
    details: { name: "Studio <b>Nine</b>", language: "en", seo: {} },
    onDetailsChange: vi.fn(),
    detailsDirty: false,
    chrome,
    onChromeChange: vi.fn(),
    chromeDirty: false,
    keepSampleWords: vi.fn(),
    pages: [],
    address: "https://example.pages.dev",
    onAddressChange: vi.fn(),
    addressDirty: false,
    templateLoader: bundledLoader,
    githubOn: true,
    save: vi.fn(async () => "Site settings saved."),
    discard: vi.fn(),
    ...over,
  };
  const ui = (g?: SettingsGroup) => (
    <SiteStyleContext.Provider value={style}>
      <StylesPanelContext.Provider value={p}>
        <SettingsScreen group={g} />
      </StylesPanelContext.Provider>
    </SiteStyleContext.Provider>
  );
  const { rerender } = render(ui(group));
  await act(async () => {});
  return { p, go: (g: SettingsGroup) => rerender(ui(g)) };
}
const parts = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
const part = (name: string) => within(screen.getByRole("region", { name }));
const save = async () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));

describe("settings screen: what is on it", () => {
  it("has one h1 and every part as an h2, with its fields showing", async () => {
    await setup();
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Settings"]);
    expect(parts()).toEqual(["Your site", "On Google and in shared links", "Web address", "People", "Templates and files"]);
    for (const label of ["Site name", "What it’s about", "Language"]) expect(screen.getByLabelText(label)).toBeTruthy();
    expect(screen.getByRole("link", { name: "See the templates" }).getAttribute("href")).toBe("#/templates");
  });

  it("in the desktop app has where it publishes instead of people, and asks no web service for the address", async () => {
    desktop.on = true;
    await setup();
    expect(parts()).toEqual(["Your site", "On Google and in shared links", "Web address", "Where it publishes", "Templates and files"]);
    expect(screen.getByRole("link", { name: "Open Publish" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "How your site can look on Google" }).textContent).toMatch(/^Your web address/);
    expect(api.publishRuns).not.toHaveBeenCalled();
  });

  it("offers the previous site only while there is one, and asks first", async () => {
    api.lastTemplate.mockResolvedValue({ ok: true, last: { name: "Signal", commit: "abc" } });
    await setup();
    expect(part("Previous site").getByText(/before the “Signal” template is still kept/)).toBeTruthy();
    fireEvent.click(part("Previous site").getByRole("button", { name: "Bring back my previous site" }));
    expect(screen.getByRole("heading", { name: /Bring back the site you had before “Signal”/ })).toBeTruthy();
  });

  it("uses only app tokens for colour", () => {
    expect(readFileSync("apps/admin/src/settings/settings-screen.css", "utf8")).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
  });
});

describe("settings screen: editing", () => {
  it("changes the name, description and language through the app's draft", async () => {
    const { p } = await setup();
    fireEvent.change(screen.getByLabelText("Site name"), { target: { value: "Harbour Bakery" } });
    expect(p.onDetailsChange).toHaveBeenLastCalledWith({ name: "Harbour Bakery", language: "en", seo: {} });
    fireEvent.change(screen.getByLabelText("What it’s about"), { target: { value: "Sourdough." } });
    expect(p.onDetailsChange).toHaveBeenLastCalledWith({ name: "Studio <b>Nine</b>", language: "en", seo: { description: "Sourdough." } });
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "id" } });
    expect(p.onDetailsChange).toHaveBeenLastCalledWith({ name: "Studio <b>Nine</b>", language: "id", seo: {} });
  });

  it("previews Google with the live address, counts the description, and reads the name as plain text", async () => {
    await setup({ details: { name: "Studio <b>Nine</b>", language: "en", seo: { description: "Sourdough by the loaf." } } });
    const preview = screen.getByRole("group", { name: "How your site can look on Google" });
    expect(preview.textContent).toBe("crust-site.pages.devStudio <b>Nine</b>Sourdough by the loaf.");
    expect(preview.querySelector("b")).toBeNull();
    expect(screen.getByText(/22 of about 160 characters/)).toBeTruthy();
  });

  it("keeps a language the list doesn't have", async () => {
    await setup({ details: { name: "S", language: "sv", seo: {} } });
    expect((screen.getByLabelText("Language") as HTMLSelectElement).value).toBe("sv");
  });

  it("asks for what is missing next to the field, and does not save until it is there", async () => {
    const { p } = await setup({ details: { name: "", language: "en", seo: { image: "https://example.com/a.jpg" } }, detailsDirty: true });
    expect(screen.getByLabelText("Site name").getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByLabelText("Describe the picture (alt text)").getAttribute("aria-invalid")).toBe("true");
    await save();
    expect(p.save).not.toHaveBeenCalled();
    expect(screen.getByText("Not saved. Fix the 2 fields marked in red first.")).toBeTruthy();
  });

  it("saves, says so, and discards after asking", async () => {
    const { p } = await setup({ detailsDirty: true });
    await save();
    expect(p.save).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Site settings saved.")).toBeTruthy();
    window.confirm = vi.fn(() => true);
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(p.discard).toHaveBeenCalled();
  });
});

describe("settings screen: web address", () => {
  it("shows the free address, and opens the field for an own one with focus in it", async () => {
    const { p } = await setup();
    const web = part("Web address");
    expect(web.getByText("crust-site.pages.dev")).toBeTruthy();
    expect(web.queryByLabelText("Domain")).toBeNull();
    fireEvent.click(web.getByRole("button", { name: "Use your own address" }));
    expect(document.activeElement).toBe(web.getByLabelText("Domain"));
    fireEvent.change(web.getByLabelText("Domain"), { target: { value: "studio.com" } });
    expect(p.onAddressChange).toHaveBeenCalledWith("https://studio.com");
  });

  it("a wrong address blocks Save only while its field shows", async () => {
    const { p } = await setup();
    const web = part("Web address");
    fireEvent.click(web.getByRole("button", { name: "Use your own address" }));
    fireEvent.change(web.getByLabelText("Domain"), { target: { value: "not an address" } });
    await save();
    expect(p.save).not.toHaveBeenCalled();
    fireEvent.click(web.getByRole("button", { name: "Close: Use your own address" }));
    await save();
    expect(p.save).toHaveBeenCalledTimes(1);
  });

  it("says when it isn't known yet", async () => {
    api.publishRuns.mockResolvedValue({ ok: false, error: "no" });
    await setup();
    expect(part("Web address").getByText("Your site gets a free address when you publish it.")).toBeTruthy();
  });
});

describe("settings screen: addresses that name a part", () => {
  it("lands on that part, also when it changes on the screen", async () => {
    const { go } = await setup({}, "people");
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "People" }));
    go("address");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "Web address" })));
    expect(screen.getByLabelText("Domain")).toBeTruthy();
  });

  it("is in the builder's accessibility scan", () => {
    const scan = readFileSync("scripts/check-builder-a11y.mjs", "utf8");
    for (const name of ['"Settings"', '"Settings, web address open"', '"phone Settings"', '"People, setup"']) expect(scan).toContain(name);
  });
});
