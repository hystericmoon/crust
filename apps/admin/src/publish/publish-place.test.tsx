// @vitest-environment happy-dom
/** F147: Publish in one place: one panel on every screen, with the open page's checks and Fix in the page editor. */
import { blockName, config, findPlaceholders } from "@crust/blocks";
import type { ComponentData, Config, Data } from "@puckeditor/core";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findById } from "../keyboard/moves";
import { railPlugins } from "../app-frame/rail";
import { isStudioFull, setStudioFull } from "../app-frame/studio";
import { findMissingAlt, pageChecks } from "./checks";
import { App } from "../App";
import { AppTopBar } from "../app-frame/AppTopBar";
import { BackToPublish, PublishThisPage } from "./PageChecks";
import { closePublish, openPublish, PAGE_SETTINGS, publishPlace, setPublishPlace } from "./place";
import { PublishDialog, type PublishWatch } from "./PublishDialog";

vi.mock("../api-client", async (orig) => ({
  ...(await orig<typeof import("../api-client")>()),
  getStatus: async () => ({ ok: false, notConfigured: true, error: "Not switched on yet." }),
}));
vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

const announce = vi.hoisted(() => vi.fn());
vi.mock("../keyboard/KeyboardEditing", async (orig) => ({ ...(await orig<typeof import("../keyboard/KeyboardEditing")>()), announce }));
const panelMode = vi.hoisted(() => vi.fn());
vi.mock("../page-first/store", async (orig) => ({ ...(await orig<typeof import("../page-first/store")>()), setPanelMode: panelMode }));

vi.mock("@puckeditor/core", async (orig) => ({
  ...(await orig<typeof import("@puckeditor/core")>()),
  useGetPuck: () => () => fake,
  createUsePuck: () => (selector: (s: unknown) => unknown) => selector({ appState: { data, ui }, config: cfg }),
}));

const cfg = config as unknown as Config;
const block = (type: string, id: string, props: Record<string, unknown> = {}): ComponentData => ({
  type,
  props: { ...(cfg.components[type]?.defaultProps ?? {}), id, ...props },
});
let data: Data;
let ui: Record<string, unknown>;
const dispatch = vi.fn();
const fake = {
  get appState() {
    return { data, ui };
  },
  config: cfg,
  dispatch,
  getSelectorForId: (id: string) => {
    const at = findById(data, id);
    return at ? { index: at.index, zone: at.zone } : undefined;
  },
};

beforeEach(() => {
  data = {
    root: { props: { title: "Home", description: "" } } as Data["root"],
    content: [
      block("Image", "photo", { src: "/media/door.jpg", alt: "" }),
      block("Columns", "cols", { column1: [block("Image", "inner", { src: "/media/cat.jpg", alt: "A cat" })] }),
    ],
  };
  ui = { itemSelector: null, plugin: { current: "publish" } };
  dispatch.mockReset();
  announce.mockReset();
  panelMode.mockReset();
  setPublishPlace({ open: false, busy: false, focus: null, fixOrigin: null, unsavedSite: false });
});
afterEach(() => {
  cleanup();
  setStudioFull(false);
});

const frames = (n = 4) =>
  act(async () => {
    for (let i = 0; i < n; i++) await new Promise<void>((r) => requestAnimationFrame(() => r()));
  });
/** The page editor with Publish open. */
const place = () => {
  render(
    <>
      <PublishThisPage path="/" />
      <PublishDialog onAdded={() => {}} panel={() => null} />
    </>,
  );
  act(() => openPublish());
};

describe("the checks", () => {
  it("finds photos without a description, in columns and in a block's list, in page order", () => {
    const content = [
      block("Image", "a", { src: "/x.jpg", alt: " " }),
      block("Columns", "c", { column2: [block("Image", "b", { src: "/y.jpg", alt: "" })], column1: [block("Image", "ok", { src: "/z.jpg", alt: "Fine" })] }),
      { type: "Cards", props: { id: "cards", items: [{ imageSrc: "/1.jpg", imageAlt: "One" }, { imageSrc: "/2.jpg", imageAlt: "" }] } },
      block("Image", "empty", { src: "", alt: "" }),
    ];
    expect(findMissingAlt(content)).toEqual([
      { id: "a", type: "Image", field: "alt" },
      { id: "b", type: "Image", field: "alt" },
      { id: "cards", type: "Cards", field: "imageAlt", list: { field: "items", index: 1 } },
    ]);
  });

  it("says what publishing would stop on, problems first, each with a Fix that names it", () => {
    const checks = pageChecks({ content: data.content, description: "", nameOf: blockName, placeholders: [] });
    expect(checks.map((c) => [c.key.split(":")[0], c.ok])).toEqual([["summary", false], ["alt", false], ["samples", true]]);
    expect(checks[0]!.fix).toEqual({ kind: "page", field: "description" });
    expect(checks[1]!.fixLabel).toBe("Fix: photo description in Image");
    expect(checks[1]!.fix).toEqual({ kind: "block", id: "photo", field: "alt" });
  });

  it("lets the site's default summary fill in for the page's own", () => {
    const [summary] = pageChecks({ content: [], description: "", siteDescription: "Walks in the hills", nameOf: blockName, placeholders: [] });
    expect(summary).toMatchObject({ ok: true, detail: "The site's default fills in." });
  });

  it("lists sample content from a template with a Fix to its block", () => {
    const content = [block("Heading", "h", { text: "Your headline", placeholder: ["text"] })];
    const checks = pageChecks({ content, description: "Hi", nameOf: blockName, placeholders: findPlaceholders(content) });
    const sample = checks.find((c) => c.key.startsWith("sample:"))!;
    expect(sample.ok).toBe(false);
    expect(sample.fix).toEqual({ kind: "block", id: "h" });
  });
});

describe("this page's checks in Publish", () => {
  it("has no Publish tab in the editor's sidebar any more", () => {
    expect(railPlugins().map((p) => p.label)).toEqual(["This page"]);
  });

  it("shows what is left to fix first, and folds away what passes", () => {
    place();
    expect(screen.getByText("2 things to fix before publishing.")).toBeTruthy();
    const region = screen.getByRole("region", { name: "This page" });
    const names = (list: Element) => [...list.querySelectorAll("li strong")].map((el) => el.textContent);
    expect(names(region.querySelector(":scope > .pb-list")!)).toEqual(["Add a summary for search: to fix.", "A photo needs a description: to fix."]);
    expect(names(region.querySelector("details .pb-list")!)).toEqual(["Sample content: passes."]);
    expect(within(region).getByText("1 check passes")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^Fix/ }).map((b) => b.getAttribute("aria-label"))).toEqual([
      "Fix: the page's summary for search",
      "Fix: photo description in Image",
    ]);
  });

  it("says the page is ready when nothing is left", () => {
    data.root = { props: { description: "Walking holidays" } } as Data["root"];
    data.content = [];
    place();
    expect(screen.getByText("This page is ready to publish.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Fix/ })).toBeNull();
  });

  it("Fix on a photo closes Publish, selects its block and offers Back to Publish there", async () => {
    setStudioFull(true);
    place();
    fireEvent.click(screen.getByRole("button", { name: "Fix: photo description in Image" }));
    expect(publishPlace().open).toBe(false);
    // Its settings are in the sidebar, so the full-size preview ends.
    expect(isStudioFull()).toBe(false);
    expect(dispatch).toHaveBeenCalledWith({ type: "setUi", ui: { itemSelector: { index: 0, zone: "root:default-zone" } } });
    expect(announce.mock.calls[0]![0]).toMatch(/^A photo needs a description\. In Image\. /);
    const { unmount } = render(<BackToPublish id="cols" />);
    expect(screen.queryByRole("button", { name: "Back to Publish" })).toBeNull();
    unmount();
    render(<BackToPublish id="photo" />);
    fireEvent.click(screen.getByRole("button", { name: "Back to Publish" }));
    expect(publishPlace().open).toBe(true);
    await frames();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Fix: photo description in Image");
  });

  it("Back to Publish lands on the summary line once the check passes", async () => {
    place();
    fireEvent.click(screen.getByRole("button", { name: "Fix: photo description in Image" }));
    const { key } = publishPlace().fixOrigin!;
    cleanup();
    (data.content[0]!.props as Record<string, unknown>).alt = "A blue door";
    place();
    act(() => openPublish(key));
    await frames();
    expect(document.activeElement?.textContent).toBe("1 thing to fix before publishing.");
  });

  it("Fix on the summary opens the page's settings, with Back to Publish there", () => {
    place();
    fireEvent.click(screen.getByRole("button", { name: "Fix: the page's summary for search" }));
    expect(panelMode).toHaveBeenCalledWith("page");
    expect(publishPlace()).toMatchObject({ open: false, fixOrigin: { id: PAGE_SETTINGS } });
    render(<BackToPublish id={PAGE_SETTINGS} />);
    expect(screen.getByRole("button", { name: "Back to Publish" })).toBeTruthy();
  });
});

describe("the Publish panel", () => {
  let watch: PublishWatch;
  const panel = () => {
    render(
      <>
        <AppTopBar where={<h1>Photos</h1>} />
        <PublishDialog
          onAdded={() => {}}
          panel={(w) => {
            watch = w;
            return <p>WHAT GOES LIVE</p>;
          }}
        />
      </>,
    );
    return document.querySelector<HTMLDialogElement>(".pb-dialog")!;
  };
  const press = () => fireEvent.click(screen.getByRole("button", { name: /^Publish/ }));

  it("opens from the top right button with the keyboard on its heading, and closes with Close", () => {
    const dialog = panel();
    expect(dialog.open).toBe(false);
    expect(screen.queryByText("WHAT GOES LIVE")).toBeNull();
    press();
    expect(dialog.open).toBe(true);
    expect(document.activeElement?.id).toBe("pb-title");
    expect(within(dialog).getByText("WHAT GOES LIVE")).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Close Publish" }));
    expect(dialog.open).toBe(false);
    expect(publishPlace().open).toBe(false);
  });

  it("closes on a press outside it and when you go to another screen, not when a dialog inside it closes", () => {
    const dialog = panel();
    press();
    const inner = document.createElement("dialog");
    within(dialog).getByText("WHAT GOES LIVE").append(inner);
    fireEvent(inner, new Event("close", { bubbles: true }));
    expect(publishPlace().open).toBe(true);
    fireEvent.click(within(dialog).getByText("WHAT GOES LIVE"));
    expect(publishPlace().open).toBe(true);
    fireEvent.click(dialog);
    expect(publishPlace().open).toBe(false);
    press();
    act(() => void window.dispatchEvent(new Event("hashchange")));
    expect(publishPlace().open).toBe(false);
  });

  it("keeps following a publish after it is closed: the button says so, and a note says how it ended", () => {
    panel();
    press();
    act(() => watch.onBusy(true));
    act(() => closePublish());
    expect(screen.getByText("WHAT GOES LIVE")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Publishing…" })).toBeTruthy();
    act(() => {
      watch.onBusy(false);
      watch.onEnded(false);
    });
    expect(screen.getByText("Publishing didn't finish. Your live site hasn't changed.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "See what happened" }));
    expect(publishPlace().open).toBe(true);
    expect(screen.queryByText(/didn't finish/)).toBeNull();
  });

  it("says when Design or Settings hold changes that aren't saved", () => {
    panel();
    act(() => setPublishPlace({ unsavedSite: true }));
    press();
    expect(screen.getByText("Your changes in Design or Settings aren't saved yet,")).toBeTruthy();
  });
});

describe("Publish on every screen", () => {
  afterEach(() => {
    location.hash = "";
  });

  it.each(["#/", "#/posts", "#/media", "#/design", "#/settings"])("%s: the top right button opens it there", async (hash) => {
    location.hash = hash;
    render(<App />);
    const button = await screen.findByRole("button", { name: /^Publish/ }, { timeout: 5000 });
    // Not on the page itself any more.
    expect(screen.queryByText("What goes live")).toBeNull();
    fireEvent.click(button);
    expect(await screen.findByRole("heading", { name: "What goes live" })).toBeTruthy();
    expect(location.hash).toBe(hash === "#/" ? "#/" : hash);
  });

  it("the old address opens it over Pages, once", async () => {
    location.hash = "#/?focus=publish";
    render(<App />);
    expect(await screen.findByRole("heading", { name: "What goes live" }, { timeout: 5000 })).toBeTruthy();
    expect(location.hash).toBe("#/");
  });
});
