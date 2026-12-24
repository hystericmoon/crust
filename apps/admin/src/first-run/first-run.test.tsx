// @vitest-environment happy-dom
/**
 * F060: the first time the app opens. A fake app (the same rules as
 * crates/crust-desktop/src/sites.rs, over folders in memory) checks when
 * the welcome screen shows, what "Make my site" writes, and the screen
 * itself with the keyboard.
 */
import { config, defaultTokens, makeTemplate, migrateChrome, readTemplate, type Template, type TemplateSource } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { LocalStore } from "../../server/local-store";
import { launchDesktop } from "../desktop/desktop";
import { setDesktopContent } from "../desktop/content";
import { tauriFolder, type Invoke } from "../desktop/tauri-folder";
import { fakeApp } from "../sites/fake-app";
import { setSitesInvoke } from "../sites/sites";
import type { GallerySource } from "../templates/sources";
import { BLANK_NAME, firstRunContext, isFirstRun, makeFirstSite, markHeadline, setFirstRunContext, starterOrder, stepText, suggestedName, type FirstRunContext } from "./first-run";
import { FirstRun, starterSources } from "./FirstRun";
import { leftToReplace } from "../page-first/PageFirst";
import { siteKinds } from "./kinds";

const realFetch = window.fetch;
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(() => {
  cleanup();
  window.fetch = realFetch;
  setDesktopContent(null);
  setSitesInvoke(null);
  setFirstRunContext(null);
  localStorage.clear();
  sessionStorage.clear();
});

const decode = (bytes: Uint8Array | null | undefined) => (bytes ? new TextDecoder().decode(bytes) : null);
const flush = () => act(async () => {});
const settings = (app: ReturnType<typeof fakeApp>, id: string) => JSON.parse(decode(app.sites.get(id)!.files.get("content/site.json"))!) as { name: string; tokens: unknown };
const history = async (app: ReturnType<typeof fakeApp>, id: string, path = "content/site.json") =>
  (await new LocalStore(tauriFolder(app.invoke, id)).recentCommits(path)).map((c) => c.message);

function pngBase64(width: number, height: number) {
  const b = new Uint8Array(33);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  new DataView(b.buffer).setUint32(16, width);
  new DataView(b.buffer).setUint32(20, height);
  return btoa(String.fromCharCode(...b));
}

/** A small starter with sample words and a photo, like Harbour. */
async function starter(name = "Harbour", siteName = "Harbour Studio"): Promise<Template> {
  const site = { name: siteName, language: "en" };
  const heading = { type: "Heading", props: { id: "h", text: "Quiet rooms, made well", level: "h1", align: "left", placeholder: ["text"] } };
  const image = { type: "Image", props: { id: "i", src: "/media/harbour.png", alt: "Boats", caption: "", aspect: "auto" } };
  const source: TemplateSource = {
    site,
    tokens: { ...defaultTokens, colors: { ...defaultTokens.colors, primary: "#1f4d3a" } },
    chrome: migrateChrome({ ...site }, [{ path: "/", title: "Home" }]),
    pages: [{ path: "/", title: "Home", description: "Welcome.", puck: { root: { props: {} }, content: [heading, image] } }],
    sections: [],
    layouts: [],
    blog: { title: "Journal", intro: "" },
    posts: [],
    media: [{ file: "harbour.png", alt: "Boats in the harbour", width: 1600, height: 900 }],
  };
  const { template } = await makeTemplate({ name, description: "Calm and editorial." }, source, async () => pngBase64(1600, 900));
  const read = readTemplate(JSON.stringify(template), config.components);
  expect(read.problems).toEqual([]);
  return read.template!;
}

const sourceOf = (id: string, t: Template | null): GallerySource => ({ id, load: async () => (t ? { template: t, problems: [] } : { template: null, problems: ["Broken."] }) });

/** A disk that fills up while photos are added, until `full.on` is false. */
function fillingApp() {
  const app = fakeApp();
  const full = { on: true };
  const invoke: typeof app.invoke = async (cmd, args, options) => {
    if (full.on && cmd === "site_write" && decodeURIComponent(options?.headers["x-crust-path"] ?? "").startsWith("content/media/")) throw "The disk is full.";
    return app.invoke(cmd, args, options);
  };
  return { ...app, invoke, full };
}

async function launchFresh(app: ReturnType<typeof fakeApp> = fakeApp()) {
  const launched = await launchDesktop(app.invoke);
  if (!("firstRun" in launched)) throw new Error("expected the welcome screen");
  return { app, context: launched.firstRun };
}

describe("first run: when it shows", () => {
  const site = (id: string, pages = 0) => ({ id, name: id, pages, edited: null, open: true });

  it("only for a brand new cRust", () => {
    expect(isFirstRun(false, "My site", [site("My site")], [])).toBe(true);
    // The site already has settings, or pages, or there are other sites, or something was deleted.
    expect(isFirstRun(true, "My site", [site("My site")], [])).toBe(false);
    expect(isFirstRun(false, "My site", [site("My site", 1)], [])).toBe(false);
    expect(isFirstRun(false, "My site", [site("My site"), site("Bakery", 3)], [])).toBe(false);
    expect(isFirstRun(false, "My site", [site("My site")], [{ id: "Old", name: "Old", deletedAt: 1, removedAt: 2 }])).toBe(false);
    expect(isFirstRun(false, "My site", [site("Other")], [])).toBe(false);
  });

  it("opens the welcome screen and leaves the empty site untouched", async () => {
    const { app, context } = await launchFresh();
    expect(context.id).toBe("My site");
    expect(context.folder).toBe("/Users/hosni/Documents/Crust/My site");
    expect(firstRunContext()).toBe(context);
    expect(app.sites.get("My site")!.files.size).toBe(0);
    // The builder's requests are answered already, so a template can be applied.
    const status = await (await window.fetch("/api/status")).json();
    expect(status.configured).toBe(true);
  });

  it("opens the site as before once it exists, or when there are other sites", async () => {
    const app = fakeApp();
    await makeFirstSite({ invoke: app.invoke, store: new LocalStore(tauriFolder(app.invoke)), id: "My site", folder: "/x" }, "My site", null);
    const launched = await launchDesktop(app.invoke);
    expect("content" in launched && launched.content.site.name).toBe("My site");

    const two = fakeApp();
    await two.invoke("sites_create", { name: "Bakery" });
    const again = await launchDesktop(two.invoke);
    expect("content" in again).toBe(true);
  });

  it("starts blank, as before, when the app can't list its sites", async () => {
    const app = fakeApp();
    const invoke: Invoke = async (cmd, args, options) => {
      if (cmd === "sites_list") throw "unknown command";
      return app.invoke(cmd, args, options);
    };
    const launched = await launchDesktop(invoke);
    expect("content" in launched && launched.content.site.name).toBe("My site");
  });
});

describe("first run: making the site", () => {
  it("starts blank under the chosen name, its folder renamed to match", async () => {
    const { app, context } = await launchFresh();
    const steps: string[] = [];
    expect(await makeFirstSite(context, "  Bakery   Lumière ", null, (s) => steps.push(stepText(s)))).toBeNull();
    expect(context.id).toBe("Bakery Lumière");
    expect(app.sites.has("My site")).toBe(false);
    expect(app.open()).toBe("Bakery Lumière");
    expect(settings(app, "Bakery Lumière").name).toBe("Bakery Lumière");
    expect(app.sites.get("Bakery Lumière")!.files.has("content/pages/index.json")).toBe(true);
    expect(await history(app, "Bakery Lumière")).toEqual(["Start a new site"]);
    expect(steps).toEqual(["Making your site…"]);
  });

  it("keeps the folder when the name is the folder's", async () => {
    const { app, context } = await launchFresh();
    expect(await makeFirstSite(context, BLANK_NAME, null)).toBeNull();
    expect([...app.sites.keys()]).toEqual(["My site"]);
  });

  it("refuses a missing or too long name, and writes nothing", async () => {
    const { app, context } = await launchFresh();
    expect(await makeFirstSite(context, "   ", null)).toBe("Give the site a name.");
    expect(await makeFirstSite(context, "x".repeat(81), null)).toMatch(/at most 80/);
    expect(app.sites.get("My site")!.files.size).toBe(0);
  });

  it("applies a starter template: its pages, look and photos, sample content still marked", async () => {
    const { app, context } = await launchFresh();
    const steps: string[] = [];
    expect(await makeFirstSite(context, "Harbour Studio", await starter(), (s) => steps.push(stepText(s)))).toBeNull();
    const folder = app.sites.get("Harbour Studio")!;
    const site = settings(app, "Harbour Studio");
    expect(site.name).toBe("Harbour Studio");
    expect(JSON.stringify(site.tokens)).toContain("#1f4d3a");
    const home = JSON.parse(decode(folder.files.get("content/pages/index.json"))!) as { puck: { content: { props: { placeholder?: string[] } }[] } };
    expect(home.puck.content[0]!.props.placeholder).toEqual(["text"]);
    expect(folder.files.has("content/media/harbour.png")).toBe(true);
    // The look lives in the site's settings, not in a working copy other sites would share.
    expect(localStorage.getItem("crust:draft:tokens")).toBeNull();
    expect(localStorage.getItem("crust:draft:chrome")).toBeNull();
    expect(steps).toEqual(["Making your site…", "Adding photos (0 of 1)…", "Adding the template's pages…"]);
    // Two saved changes: the blank start, then the template on top.
    expect((await history(app, "Harbour Studio", "content/pages/index.json")).length).toBe(2);
  });

  it("says what went wrong, and can be tried again", async () => {
    const disk = fillingApp();
    const { app, context } = await launchFresh(disk);
    const failed = await makeFirstSite(context, "Harbour Studio", await starter());
    expect(failed).toMatch(/The disk is full\..* Try again, or start blank\.$/);
    expect(failed).not.toMatch(/Nothing was replaced/);
    disk.full.on = false;
    expect(await makeFirstSite(context, "Harbour Studio", await starter())).toBeNull();
    expect([...app.sites.keys()]).toEqual(["Harbour Studio"]);
    expect(app.sites.get("Harbour Studio")!.files.has("content/media/harbour.png")).toBe(true);
  });
});

describe("first run: small rules", () => {
  it("lists the starters Harbour, Signal, Corner, then others; without the sample site", () => {
    expect(["corner", "zebra", "harbour", "signal"].sort(starterOrder)).toEqual(["harbour", "signal", "corner", "zebra"]);
    const ids = starterSources().map((s) => s.id);
    expect(ids.slice(0, 3)).toEqual(["harbour", "signal", "corner"]);
    expect(ids).not.toContain("sample-site");
  });

  it("suggests the template's own site name, or My site", async () => {
    expect(suggestedName(await starter())).toBe("Harbour Studio");
    expect(suggestedName(null)).toBe("My site");
  });
});

describe("first run: the welcome screen", () => {
  async function show(sources: GallerySource[], context?: FirstRunContext, app?: ReturnType<typeof fakeApp>) {
    const fresh = context ? null : await launchFresh(app);
    const ctx = context ?? fresh!.context;
    const onDone = vi.fn();
    render(<FirstRun context={ctx} sources={sources} onDone={onDone} />);
    await flush();
    await flush();
    return { onDone, app: fresh?.app, context: ctx };
  }

  const next = (name = "Next") => fireEvent.click(screen.getByRole("button", { name }));
  const title = (name: string) => {
    const h = screen.getByRole("heading", { level: 1, name });
    expect(document.activeElement).toBe(h);
    return document.getElementById(h.getAttribute("aria-describedby")!)!.textContent;
  };
  const picks = () => screen.getAllByRole("radio").map((r) => r.closest("label")!.querySelector("strong")!.textContent);
  /** From the first question to the name, taking what is offered. */
  const toName = async () => {
    next();
    await flush();
    next("Use this");
  };
  const press = (name: string) => act(async () => next(name));

  it("asks four questions, one at a time, with focus on each and its number read out", async () => {
    await show([sourceOf("harbour", await starter())]);
    expect(title("What is your website for?")).toBe("Step 1 of 4. We'll show templates that fit.");
    expect(document.title).toBe("What is your website for? · cRust");
    const kinds = within(screen.getByRole("group", { name: "What is your website for?" })).getAllByRole("radio") as HTMLInputElement[];
    expect(kinds).toHaveLength(siteKinds.length);
    expect(kinds.every((r) => r.name === kinds[0]!.name)).toBe(true);
    next();
    await flush();
    expect(title("Pick a starting point")).toMatch(/^Step 2 of 4/);
    next("Use this");
    expect(title("What is it called?")).toMatch(/^Step 3 of 4/);
    next();
    expect(title("Colours and pages")).toMatch(/^Step 4 of 4/);
    // Back keeps every answer.
    next("Back");
    expect(title("What is it called?")).toBeTruthy();
  });

  it("offers the templates that fit, loads only those, and can show all", async () => {
    const t = await starter();
    const loads: string[] = [];
    const source = (id: string): GallerySource => ({ id, load: async () => (loads.push(id), { template: { ...t, name: id }, problems: [] }) });
    await show(["harbour", "signal", "counsel", "bistro"].map(source));
    expect(loads).toEqual(["bistro"]);
    fireEvent.click(screen.getByRole("radio", { name: "Law, money and advice" }));
    next();
    await flush();
    expect(picks()).toEqual(["counsel", "harbour"]);
    expect(loads.sort()).toEqual(["bistro", "counsel", "harbour"]);
    expect(screen.getByRole("radio", { name: /counsel/ }).closest("label")!.textContent).toContain("Law, tax and advice1 page, 1 photo");
    next("See all 4 templates");
    await flush();
    expect(picks()).toEqual(["harbour", "signal", "counsel", "bistro"]);
    expect((screen.getByRole("radio", { name: /counsel/ }) as HTMLInputElement).checked).toBe(true);
    expect(title("Pick a starting point")).toBeTruthy();
  });

  it("leaves out a template that won't load", async () => {
    await show([sourceOf("harbour", await starter()), sourceOf("broken", null)]);
    fireEvent.click(screen.getByRole("radio", { name: "Something else" }));
    next();
    await flush();
    await flush();
    expect(picks()).toEqual(["Harbour"]);
  });

  it("suggests the template's name until you type one; Back keeps yours", async () => {
    await show([sourceOf("harbour", await starter())]);
    await toName();
    const name = () => screen.getByLabelText("Name") as HTMLInputElement;
    expect(name().value).toBe("Harbour Studio");
    expect(screen.getByText(/Sites are kept in \/Users\/hosni\/Documents\/Crust on this computer\./)).toBeTruthy();
    fireEvent.change(name(), { target: { value: "Rina's bakery" } });
    next("Back");
    next("Use this");
    expect(name().value).toBe("Rina's bakery");
    // Skip: the sample name and number stay.
    next("Skip");
    next("Back");
    expect(name().value).toBe("Harbour Studio");
  });

  it("says what's wrong with the name or phone, under the field, and keeps focus there", async () => {
    await show([sourceOf("harbour", await starter())]);
    await toName();
    const name = screen.getByLabelText("Name") as HTMLInputElement;
    const phone = screen.getByLabelText("Phone (optional)") as HTMLInputElement;
    const problem = (field: HTMLInputElement) => document.getElementById(field.getAttribute("aria-describedby")!)!.textContent;
    fireEvent.change(name, { target: { value: "  " } });
    next();
    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(problem(name)).toBe("Give the site a name.");
    expect(document.activeElement).toBe(name);
    fireEvent.change(name, { target: { value: "Bakery" } });
    fireEvent.change(phone, { target: { value: "call me" } });
    next();
    expect(name.getAttribute("aria-invalid")).toBeNull();
    expect(problem(phone)).toMatch(/Use digits/);
    expect(document.activeElement).toBe(phone);
  });

  it("starts blank from the first question: only a name, then Enter", async () => {
    const { onDone, app } = await show([sourceOf("harbour", await starter())]);
    next("Start blank");
    expect(title("What is it called?")).toBe("cRust opens one empty page, ready to fill.");
    const name = screen.getByLabelText("Name") as HTMLInputElement;
    expect(name.value).toBe(BLANK_NAME);
    expect(screen.queryByLabelText("Phone (optional)")).toBeNull();
    fireEvent.change(name, { target: { value: "Bakery" } });
    await act(async () => {
      fireEvent.submit(name.closest("form")!);
    });
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(false));
    expect(settings(app!, "Bakery").name).toBe("Bakery");
  });

  it("makes the site with the name, phone, colour and pages you chose", async () => {
    const t = await starter();
    const real = JSON.parse(readFileSync("templates/bistro.crust", "utf8")) as Template;
    const { onDone, app } = await show([sourceOf("bistro", { ...real, media: t.media })]);
    await toName();
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Rina's" } });
    fireEvent.change(screen.getByLabelText("Phone (optional)"), { target: { value: "020 7946 0123" } });
    next();
    const colours = within(screen.getByRole("group", { name: "Colours" })).getAllByRole("radio") as HTMLInputElement[];
    expect(colours.map((c) => c.closest("label")!.textContent)).toEqual(["Lamp", "Cellar", "Cream"]);
    expect(colours[0]!.checked).toBe(true);
    fireEvent.click(colours[2]!);
    const drinks = screen.getByRole("checkbox", { name: "Drinks" }) as HTMLInputElement;
    expect(drinks.checked).toBe(true);
    fireEvent.click(drinks);
    expect(screen.getByText(/Home and Book are always included/)).toBeTruthy();
    await press("Make my site");
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(true));
    const files = app!.sites.get("Rina's")!.files;
    const site = decode(files.get("content/site.json"))!;
    expect(JSON.parse(site)).toMatchObject({ name: "Rina's", header: { logo: { text: "Rina's" } } });
    expect(site).toContain("tel:02079460123");
    expect(site).not.toContain("/drinks");
    expect(files.has("content/pages/drinks.json")).toBe(false);
    expect(files.has("content/pages/menu.json")).toBe(true);
    expect((JSON.parse(site) as { tokens: unknown }).tokens).not.toEqual(real.tokens);
  });

  it("the headline is always marked to replace, for the checklist", async () => {
    const counsel = JSON.parse(readFileSync("templates/counsel.crust", "utf8")) as Template;
    const h1 = (x: Template) => leftToReplace(x.pages.find((p) => p.path === "/")!.puck.content).headline.count;
    expect(h1(counsel)).toBe(0);
    expect(h1(markHeadline(counsel))).toBe(1);
    const t = await starter();
    expect(markHeadline(t).pages).toEqual(t.pages);
  });

  it("Skip on the last question makes the site as the template is", async () => {
    const { onDone, app } = await show([sourceOf("harbour", await starter())]);
    await toName();
    next();
    await press("Skip");
    await waitFor(() => expect(onDone).toHaveBeenCalledWith(true));
    expect(app!.sites.get("Harbour Studio")!.files.has("content/media/harbour.png")).toBe(true);
  });

  it("shows a failure as an alert and gives the button back", async () => {
    const { onDone } = await show([sourceOf("harbour", await starter())], undefined, fillingApp());
    await toName();
    next();
    await press("Make my site");
    await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/The disk is full\./));
    expect(onDone).not.toHaveBeenCalled();
    expect((screen.getByRole("button", { name: "Make my site" }) as HTMLButtonElement).disabled).toBe(false);
  });
});
