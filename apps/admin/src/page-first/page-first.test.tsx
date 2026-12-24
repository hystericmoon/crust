// @vitest-environment happy-dom
/** F087 Page first: open on Home at fit width, a right panel that follows the selection, Next steps. */
import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defaultFooter, defaultHeader, markChromeSamples } from "@crust/blocks";
import { CHROME_KEY } from "../chrome-store";
import { App, parseRoute } from "../App";
import { setAppFrame } from "../app-frame/AppTopBar";
import { railPlugins } from "../app-frame/rail";
import { HOME_HREF, reloadBuilder } from "../sites/sites";
import {
  DESKTOP_MIN,
  fitWidth,
  isDesktopWidth,
  markNewSite,
  nextSteps,
  panelMode,
  resetPageFirst,
  setStepDone,
  skipNextSteps,
  startNextSteps,
} from "./store";
import { leftToReplace } from "./PageFirst";

vi.mock("../api-client", async (orig) => ({
  ...(await orig<typeof import("../api-client")>()),
  getStatus: async () => ({ ok: false, notConfigured: true, error: "Not switched on yet." }),
}));
vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

beforeEach(() => {
  localStorage.clear();
  resetPageFirst();
  setAppFrame({ siteName: "Harbour Studio", desktop: false, pending: null });
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  location.hash = "";
});

describe("page first: opening a site", () => {
  it("lands on the Home page in the editor", () => {
    expect(parseRoute("")).toEqual({ name: "edit", path: "/" });
    expect(parseRoute("#")).toEqual({ name: "edit", path: "/" });
    expect(parseRoute(HOME_HREF)).toEqual({ name: "edit", path: "/" });
    // The pages list keeps its own address.
    expect(parseRoute("#/")).toEqual({ name: "pages" });
  });

  it("opening a site in the desktop app goes to its Home page, not the pages list", () => {
    const reload = vi.spyOn(window.location, "reload").mockImplementation(() => {});
    reloadBuilder();
    expect(location.hash).toBe(HOME_HREF);
    reload.mockRestore();
    expect(readFileSync("apps/admin/src/sites/SitesScreen.tsx", "utf8")).toMatch(/window\.location\.hash = HOME_HREF/);
  });

  it("the welcome screen marks the new site for Next steps", () => {
    expect(readFileSync("apps/admin/src/first-run/first-run.ts", "utf8")).toMatch(/markNewSite\(\);\s*window\.location\.hash = "#\/edit\?path=%2F"/);
  });
});

describe("page first: fit width", () => {
  it("draws the page as wide as the canvas, never narrower than a desktop", () => {
    expect(fitWidth(1180.6)).toBe(1180);
    expect(fitWidth(700)).toBe(DESKTOP_MIN);
    // So the page shows at 100% whenever the canvas is desktop-wide (no 57% default).
    expect(Math.min(1180 / fitWidth(1180), 1)).toBe(1);
  });

  it("any desktop width counts as Desktop; tablet and phone don't", () => {
    expect(isDesktopWidth(1180)).toBe(true);
    expect(isDesktopWidth(1024)).toBe(true);
    expect(isDesktopWidth(768)).toBe(false);
    expect(isDesktopWidth(375)).toBe(false);
    expect(isDesktopWidth("100%")).toBe(false);
  });
});

describe("page first: Next steps", () => {
  it("shows once for a new site, ticks per site, and Skip puts it away", () => {
    expect(startNextSteps("Harbour").show).toBe(false);
    markNewSite();
    expect(startNextSteps("Harbour").show).toBe(true);
    // The "new site" mark is used up.
    expect(startNextSteps("Other").show).toBe(false);
    setStepDone("Harbour", "phone", true);
    setStepDone("Harbour", "phone", true);
    expect(nextSteps("Harbour").done).toEqual(["phone"]);
    skipNextSteps("Harbour");
    resetPageFirst();
    expect(nextSteps("Harbour")).toEqual({ show: false, done: ["phone"] });
  });

  it("a list from before F136 keeps its ticks", () => {
    localStorage.setItem("crust:next-steps:Old", JSON.stringify({ show: true, done: ["words", "phone"] }));
    expect(nextSteps("Old").done).toEqual(["headline", "photos", "details", "phone"]);
  });

  it("sorts what's left of the template into the headline, the photos and the details", () => {
    const h = (id: string, level: string, placeholder: string[]) => ({ type: "Heading", props: { id, level, text: id, placeholder } });
    const left = leftToReplace([
      { type: "Section", props: { id: "s", imageSrc: "/a.jpg", placeholder: ["imageSrc"], content: [h("main", "h1", ["text", "eyebrow"]), h("second", "h2", ["text"])] } },
      { type: "Gallery", props: { id: "g", images: [{ src: "/b.jpg" }], placeholder: ["images"] } },
    ]);
    expect(left.headline).toMatchObject({ count: 1, first: { id: "main" } });
    expect(left.photos).toMatchObject({ count: 2, first: { id: "s" } });
    expect(left.details).toMatchObject({ count: 2, first: { id: "main" } });
    expect(leftToReplace([]).headline).toEqual({ count: 0, first: null });
  });
});

const openBuilder = async () => {
  location.hash = "#/edit?path=/";
  render(<App />);
  return screen.findByRole("button", { name: "Page settings" }, { timeout: 5000 });
};
// A role search walks the whole editor (about 0.8 s each, repeated by every waitFor), so the button is found once and
// read again while it is still on the page.
let panelButton: HTMLElement | null = null;
const panelShown = () => {
  if (!panelButton?.isConnected) panelButton = screen.getByRole("button", { name: "Settings panel" });
  return panelButton.getAttribute("aria-pressed") === "true";
};

// These mount the whole editor, Add panel previews included: slow CI machines need more than vitest's 5 s.
const BUILDER_TEST_MS = 20_000;

describe("page first: the right panel", () => {
  it("is closed with nothing selected; Page settings opens the title and search settings", async () => {
    const settings = await openBuilder();
    expect(panelShown()).toBe(false);
    fireEvent.click(settings);
    await waitFor(() => expect(panelShown()).toBe(true));
    expect(settings.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getAllByText("Page title").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Search title/).length).toBeGreaterThan(0);
    // Pressed again, it closes.
    fireEvent.click(settings);
    await waitFor(() => expect(panelShown()).toBe(false));
  }, BUILDER_TEST_MS);

  it("a new site opens with Next steps; Skip closes it and Help brings it back", async () => {
    markNewSite();
    await openBuilder();
    const heading = await screen.findByRole("heading", { name: "Next steps" });
    expect(heading).toBeTruthy();
    // F136: focus lands on the list, so it is announced; "To replace" stays closed beside it.
    await waitFor(() => expect((document.activeElement as HTMLElement).textContent).toBe("Next steps"));
    // Searches stay inside the list: see panelShown for why.
    const steps = within(heading.closest("section")!);
    expect(panelShown()).toBe(true);
    const boxes = steps.getAllByRole("checkbox");
    expect(boxes.length).toBe(6);
    // F136: making the site counts as the first step done.
    expect(steps.getByText("Make your site")).toBeTruthy();
    // Nothing marked "Replace me" on this page: those steps are already ticked.
    for (const name of ["Change the headline", "Swap the photos", "Check the details"])
      await waitFor(() => expect((steps.getByRole("checkbox", { name }) as HTMLInputElement).checked).toBe(true));
    // Steps are real checkboxes with labels, ticked by hand too.
    const publish = steps.getByRole("checkbox", { name: "Publish when you're ready" });
    fireEvent.click(publish);
    expect((publish as HTMLInputElement).checked).toBe(true);
    // "See it on a phone" ticks itself at phone width.
    fireEvent.click(steps.getByRole("button", { name: "Switch to phone width" }));
    await waitFor(() => expect((steps.getByRole("checkbox", { name: "See it on a phone" }) as HTMLInputElement).checked).toBe(true));

    // F136: picking a section shows its settings on the left; the list stays in view beside it.
    fireEvent.click(screen.getByRole("button", { name: "This page" }));
    fireEvent.click(
      await waitFor(() => {
        const row = document.querySelector<HTMLElement>('.pd-row[role="treeitem"]');
        if (!row) throw new Error("no outline row yet");
        return row;
      }),
    );
    expect(await screen.findByRole("navigation", { name: "Path" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Next steps" })).toBeTruthy();

    fireEvent.click(steps.getByRole("button", { name: "Skip" }));
    await waitFor(() => expect(panelShown()).toBe(false));
    expect(screen.queryByRole("heading", { name: "Next steps" })).toBeNull();
    expect(panelMode()).toBe(null);

    // Help → "Next steps for a new site".
    fireEvent.click(screen.getByRole("button", { name: "Your site" }));
    const place = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('section[aria-label="Your site"]');
      if (!el) throw new Error("Your site is not open yet");
      return el;
    });
    fireEvent.click(await within(place).findByRole("button", { name: /^Help/ }));
    fireEvent.click(await screen.findByText("Next steps for a new site", { selector: "button" }));
    expect(await screen.findByRole("heading", { name: "Next steps" })).toBeTruthy();
    await act(async () => {});
    expect(panelShown()).toBe(true);
  }, BUILDER_TEST_MS);

  it("F137: sample words in the header keep Check the details open, and its button goes to them", async () => {
    localStorage.setItem(CHROME_KEY, JSON.stringify(markChromeSamples({ header: defaultHeader("Corner", []), footer: { ...defaultFooter } })));
    markNewSite();
    await openBuilder();
    const steps = within((await screen.findByRole("heading", { name: "Next steps" })).closest("section")!);
    await waitFor(() => expect((steps.getByRole("checkbox", { name: "Swap the photos" }) as HTMLInputElement).checked).toBe(true));
    expect((steps.getByRole("checkbox", { name: "Check the details" }) as HTMLInputElement).checked).toBe(false);
    expect(steps.getByText(/1 on every page, in the header or footer/)).toBeTruthy();
    fireEvent.click(steps.getByRole("button", { name: "Change the next one" }));
    await waitFor(() => expect(document.querySelector('[data-chrome-field="header.logo.text"]')).toBeTruthy());
  }, BUILDER_TEST_MS);

  it("an older site opens with no list and no panel", async () => {
    await openBuilder();
    expect(screen.queryByRole("heading", { name: "Next steps" })).toBeNull();
    expect(panelShown()).toBe(false);
  }, BUILDER_TEST_MS);
});

describe("page first: a section's settings in the left panel (F099)", () => {
  it("picking a section shows its settings under the path (F109); the right panel stays shut; the page step returns to the drawing", async () => {
    await openBuilder();
    fireEvent.click(screen.getByRole("button", { name: "This page" }));
    const open = await waitFor(() => {
      // F108: the outline is the page drawn as boxes; a box's row selects its block.
      const b = document.querySelector<HTMLElement>('.pd-row[role="treeitem"]');
      if (!b) throw new Error("no outline row yet");
      return b;
    });
    fireEvent.click(open);
    const path = await screen.findByRole("navigation", { name: "Path" });
    const back = within(path).getAllByRole("button")[0]!;
    expect(screen.getByRole("heading", { name: /settings$/ })).toBeTruthy();
    // Audit A002: a top-level section's parent is the page, whose internal name "root" must not show as a button.
    expect(screen.queryByRole("button", { name: /^root$/i })).toBeNull();
    expect(panelShown()).toBe(false);
    fireEvent.click(back);
    await waitFor(() => expect(screen.queryByRole("navigation", { name: "Path" })).toBeNull());
    expect(screen.getByRole("button", { name: "Add section" })).toBeTruthy();
  }, BUILDER_TEST_MS);
});

describe("page first: blocks live in the Add panel", () => {
  it("the first icon on the left is This page, holding the outline, Add section and the block list", () => {
    const [add] = railPlugins({ pages: () => [], hrefFor: (p) => p });
    expect(add?.label).toBe("This page");
  });

  it("the page's settings say whose they are", () => {
    const src = readFileSync("apps/admin/src/App.tsx", "utf8");
    expect(src).toMatch(/withSettingsLabel\(withSeoEditing\(editorConfig\), "Page settings"\)/);
    expect(src).toMatch(/withSettingsLabel\(withPostEditing\(editorConfig\), "Post settings"\)/);
  });
});

describe("SI-6 (audit 2026-12): a place on a phone", () => {
  it.each([["&place=shared", true], ["", false]])("the panel is open with %j: %s", async (place, open) => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
    location.hash = `#/edit?path=%2F&mode=full${place}`;
    render(<App />);
    await waitFor(() => expect(document.querySelector("[class*=PuckLayout]")).toBeTruthy(), { timeout: 5000 });
    await act(() => new Promise((r) => setTimeout(r, 100)));
    expect(!!document.querySelector("[class*=leftSideBarVisible]")).toBe(open);
    vi.unstubAllGlobals();
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));
  });
});
