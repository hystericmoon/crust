// @vitest-environment happy-dom
/** F112 part B: Publish in the sidebar: where it goes, this page's checks with Fix, what changed and the button. */
import { blockName, config, findPlaceholders } from "@crust/blocks";
import type { ComponentData, Config, Data } from "@puckeditor/core";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { findById } from "../keyboard/moves";
import { railPlugins } from "../app-frame/rail";
import { isStudioFull, setStudioFull } from "../app-frame/studio";
import { findMissingAlt, pageChecks } from "./checks";
import { BackToPublish, openPublish, PublishPlace } from "./PublishPlace";
import { fixOrigin, setFixOrigin } from "./store";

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
  setFixOrigin(null);
});
afterEach(() => {
  cleanup();
  setStudioFull(false);
});

const frames = (n = 4) =>
  act(async () => {
    for (let i = 0; i < n; i++) await new Promise<void>((r) => requestAnimationFrame(() => r()));
  });
const place = () => render(<PublishPlace panel={() => <section aria-label="Panel">PANEL</section>} />);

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

describe("Publish in the sidebar", () => {
  it("is the sidebar's third tab only where it is given (the page builder, not the post editor)", () => {
    const opts = { pages: () => [], hrefFor: (p: string) => p };
    expect(railPlugins({ ...opts, publish: { panel: () => null } }).map((p) => p.label)).toEqual(["This page", "Your site", "Publish"]);
    expect(railPlugins(opts).map((p) => p.label)).toEqual(["This page", "Your site"]);
  });

  it("opens from the Publish button: the sidebar comes back from full-size preview, nothing stays selected", async () => {
    setStudioFull(true);
    openPublish(() => fake as never);
    expect(isStudioFull()).toBe(false);
    expect(dispatch).toHaveBeenCalledWith({ type: "setUi", ui: { plugin: { current: "publish" }, leftSideBarVisible: true, itemSelector: null }, recordHistory: false });
    place();
    await frames();
    expect(document.activeElement?.textContent).toBe("Publish");
  });

  it("shows the checks as a named list with the count to fix, then the publish panel", () => {
    place();
    expect(screen.getByText("2 things to fix before publishing.")).toBeTruthy();
    const list = within(screen.getByRole("region", { name: "Checks on this page" })).getAllByRole("listitem");
    expect(list.map((li) => li.querySelector("strong")?.textContent)).toEqual([
      "Add a summary for search: to fix.",
      "A photo needs a description: to fix.",
      "Sample content: passes.",
    ]);
    expect(screen.getAllByRole("button", { name: /^Fix/ }).map((b) => b.getAttribute("aria-label"))).toEqual([
      "Fix: the page's summary for search",
      "Fix: photo description in Image",
    ]);
    expect(screen.getByRole("region", { name: "Panel" }).textContent).toBe("PANEL");
  });

  it("says the page is ready when nothing is left", () => {
    data.root = { props: { description: "Walking holidays" } } as Data["root"];
    data.content = [];
    place();
    expect(screen.getByText("This page is ready to publish.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Fix/ })).toBeNull();
  });

  it("Fix on a photo selects its block, says so, and its settings offer Back to Publish", async () => {
    place();
    fireEvent.click(screen.getByRole("button", { name: "Fix: photo description in Image" }));
    expect(dispatch).toHaveBeenCalledWith({ type: "setUi", ui: { itemSelector: { index: 0, zone: "root:default-zone" } } });
    expect(announce.mock.calls[0]![0]).toMatch(/^A photo needs a description\. In Image\. /);
    expect(fixOrigin()).toMatchObject({ id: "photo" });
    cleanup();
    // The settings of another block don't offer it; the photo's do.
    const { unmount } = render(<BackToPublish id="cols" />);
    expect(screen.queryByRole("button", { name: "Back to Publish" })).toBeNull();
    unmount();
    render(<BackToPublish id="photo" />);
    dispatch.mockReset();
    fireEvent.click(screen.getByRole("button", { name: "Back to Publish" }));
    expect(dispatch.mock.calls[0]![0].ui.plugin).toEqual({ current: "publish" });
  });

  it("Back to Publish lands on the check's Fix while it still fails, and on the summary once it passes", async () => {
    place();
    fireEvent.click(screen.getByRole("button", { name: "Fix: photo description in Image" }));
    const key = fixOrigin()!.key;
    openPublish(() => fake as never, key);
    await frames();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Fix: photo description in Image");
    cleanup();
    (data.content[0]!.props as Record<string, unknown>).alt = "A blue door";
    place();
    openPublish(() => fake as never, key);
    await frames();
    expect(document.activeElement?.textContent).toBe("1 thing to fix before publishing.");
  });

  it("Fix on the summary opens the page's settings and keeps Publish in the sidebar", () => {
    place();
    fireEvent.click(screen.getByRole("button", { name: "Fix: the page's summary for search" }));
    expect(panelMode).toHaveBeenCalledWith("page");
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("uses the pages screen's own panel under a level-3 heading, and the top bar's Publish opens the sidebar", () => {
    const app = readFileSync("apps/admin/src/App.tsx", "utf8");
    expect(app).toMatch(/<PublishPanel[\s\S]*?title="Where it goes and what changed"\s+level=\{3\}/);
    expect(app).toContain("publishHere: true");
    expect(readFileSync("apps/admin/src/app-frame/EditorBar.tsx", "utf8")).toContain("onPublish={publishHere ? () => openPublish(getPuck) : undefined}");
  });
});
