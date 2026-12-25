// @vitest-environment happy-dom
/** F114: on a phone the sidebar is a bottom sheet: Edit, Pages and Publish tabs, three heights, a live page behind it. */
import { defaultTokens, migrateChrome, type Page } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveMessage } from "../App";
import { QuickEdit } from "../quick/QuickEdit";
import { PagePreview, previewHtml, type PreviewSite } from "./PagePreview";
import { PhoneSheet } from "./PhoneSheet";
import { sizeForTab, stepSize, type SheetSize, type SheetTab } from "./sheet";
import { useState } from "react";

const api = vi.hoisted(() => ({ saveContent: vi.fn(), startPublish: vi.fn(), listMedia: vi.fn() }));
vi.mock("../api-client", async (orig) => ({ ...(await orig<typeof import("../api-client")>()), ...api }));

beforeEach(() => {
  Object.values(api).forEach((f) => f.mockReset());
  api.listMedia.mockResolvedValue({ ok: false, error: "off", notConfigured: true });
  localStorage.clear();
});
afterEach(() => cleanup());

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const frames2 = () => frame().then(frame);

/** The sheet with its own state, as QuickEdit holds it. */
function Harness({ start = "half", todo }: { start?: SheetSize; todo?: number }) {
  const [tab, setTab] = useState<SheetTab>("edit");
  const [size, setSize] = useState<SheetSize>(start);
  return (
    <PhoneSheet tab={tab} onTab={setTab} size={size} onSize={setSize} todo={{ publish: todo }}>
      <p>Panel for {tab}</p>
    </PhoneSheet>
  );
}

describe("sheet heights", () => {
  it("steps one height at a time and stops at the ends", () => {
    expect(stepSize("peek", 1)).toBe("half");
    expect(stepSize("half", 1)).toBe("full");
    expect(stepSize("full", 1)).toBe("full");
    expect(stepSize("half", -1)).toBe("peek");
    expect(stepSize("peek", -1)).toBe("peek");
  });
  it("opens from Peek when a tab is chosen, otherwise leaves the height", () => {
    expect(sizeForTab("peek")).toBe("half");
    expect(sizeForTab("full")).toBe("full");
  });
});

describe("the sheet", () => {
  it("is a named group of three tabs with the chosen one marked, over one panel", () => {
    render(<Harness />);
    const tabs = within(screen.getByRole("tablist", { name: "Page tools" })).getAllByRole("tab");
    expect(tabs.map((t) => [t.textContent, t.getAttribute("aria-selected")])).toEqual([["Edit", "true"], ["Pages", "false"], ["Publish", "false"]]);
    const panel = screen.getByRole("tabpanel");
    expect(panel.getAttribute("aria-labelledby")).toBe(tabs[0]!.id);
    expect(tabs[0]!.getAttribute("aria-controls")).toBe(panel.id);
    // Only the chosen tab is in the Tab order (arrows move between them).
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
  });

  it("arrow keys, Home and End move between the tabs and keep the keyboard on the tab", async () => {
    render(<Harness />);
    const edit = screen.getByRole("tab", { name: "Edit" });
    edit.focus();
    fireEvent.keyDown(edit, { key: "ArrowRight" });
    await act(async () => frame());
    expect(screen.getByRole("tab", { name: "Pages" }).getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement?.textContent).toBe("Pages");
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    await act(async () => frame());
    expect(screen.getByRole("tab", { name: "Publish" }).getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    await act(async () => frame());
    expect(screen.getByRole("tab", { name: "Edit" }).getAttribute("aria-selected")).toBe("true");
  });

  it("makes the sheet taller and shorter with two buttons (no dragging), disabled at each end", () => {
    const { container } = render(<Harness />);
    const sheet = container.querySelector(".ps")!;
    const more = screen.getByRole("button", { name: "Show more" }) as HTMLButtonElement;
    const less = screen.getByRole("button", { name: "Show less" }) as HTMLButtonElement;
    expect(sheet.getAttribute("data-size")).toBe("half");
    expect(screen.getByRole("group", { name: "Panel height: half height" })).toBeTruthy();
    fireEvent.click(more);
    expect(sheet.getAttribute("data-size")).toBe("full");
    expect(more.disabled).toBe(true);
    fireEvent.click(less);
    fireEvent.click(less);
    expect(sheet.getAttribute("data-size")).toBe("peek");
    expect(less.disabled).toBe(true);
    expect(screen.getByRole("group", { name: "Panel height: peek" })).toBeTruthy();
  });

  it("draws no panel at Peek (nothing hidden to Tab to), and choosing a tab opens it to Half", () => {
    const { container } = render(<Harness start="peek" />);
    expect(screen.queryByRole("tabpanel")).toBeNull();
    // aria-controls would point at nothing.
    expect(screen.getByRole("tab", { name: "Edit" }).hasAttribute("aria-controls")).toBe(false);
    fireEvent.click(screen.getByRole("tab", { name: "Pages" }));
    expect(container.querySelector(".ps")!.getAttribute("data-size")).toBe("half");
    expect(screen.getByRole("tabpanel").textContent).toBe("Panel for pages");
  });

  it("the scrolling panel can take keyboard focus, so it can be scrolled without a pointer", () => {
    render(<Harness />);
    expect(screen.getByRole("tabpanel").getAttribute("tabindex")).toBe("0");
  });

  it("Escape folds the sheet to Peek and the keyboard goes back to the tab", async () => {
    render(<Harness start="full" />);
    const panel = screen.getByText("Panel for edit");
    fireEvent.keyDown(panel, { key: "Escape" });
    await act(async () => frame());
    expect(screen.queryByRole("tabpanel")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Edit" }));
  });

  it("says how many things a tab has to fix, in words and not only in a dot", () => {
    render(<Harness todo={2} />);
    expect(screen.getByRole("tab", { name: "Publish, 2 to fix" })).toBeTruthy();
  });

  it("takes the bottom bar's place while it is on screen", () => {
    const { unmount } = render(<Harness />);
    expect(document.documentElement.hasAttribute("data-phone-sheet")).toBe(true);
    unmount();
    expect(document.documentElement.hasAttribute("data-phone-sheet")).toBe(false);
  });
});

const chrome = migrateChrome({ name: "Studio" } as never, []);
const preview: PreviewSite = { site: { name: "Studio", language: "en", baseUrl: "https://example.com", header: chrome.header, footer: chrome.footer } as never, tokens: defaultTokens };
const page: Page = {
  path: "/",
  title: "Home",
  description: "",
  puck: {
    root: { props: {} },
    content: [
      { type: "Heading", props: { id: "h1", text: "Fresh bread", level: "h1", align: "left" } },
      { type: "Image", props: { id: "i1", src: "/media/loaf.jpg", alt: "", caption: "" } },
    ],
  },
} as unknown as Page;
const quick = (extra: Partial<Parameters<typeof QuickEdit>[0]> = {}) => render(<QuickEdit page={page} githubOn saveMessage={saveMessage} {...extra} />);

describe("the page behind the sheet", () => {
  it("is drawn by the publish renderer in a frame that can run nothing, with links and buttons inert", () => {
    const html = previewHtml(preview, page);
    expect(html).toContain("Fresh bread");
    expect(html).toContain("pointer-events:none");
    const { container } = render(<PagePreview preview={preview} page={page} />);
    const frame = container.querySelector("iframe")!;
    expect(frame.getAttribute("title")).toBe("Preview of Home");
    // The same origin is allowed only to keep the scroll place; scripts never are.
    expect(frame.getAttribute("sandbox")).toBe("allow-same-origin");
    expect(frame.getAttribute("srcdoc")).not.toContain("<script");
  });

  it("shows a changed word at once", () => {
    quick({ preview });
    fireEvent.change(screen.getByRole("textbox", { name: "Heading, part 1" }), { target: { value: "Warm bread" } });
    expect(document.querySelector("iframe")!.getAttribute("srcdoc")).toContain("Warm bread");
  });

  it("is left out where the site's details aren't known", () => {
    quick();
    expect(document.querySelector("iframe")).toBeNull();
  });
});

describe("Quick edit in the sheet", () => {
  it("opens on Edit at half height, with the page's own fields first", () => {
    quick();
    expect(screen.getByRole("tab", { name: /^Edit/ }).getAttribute("aria-selected")).toBe("true");
    expect(document.querySelector(".ps")!.getAttribute("data-size")).toBe("half");
    expect(screen.getByLabelText("Page title")).toBeTruthy();
  });

  it("has Publish at the top that opens the Publish tab, and says what is left to fix", () => {
    quick();
    fireEvent.click(within(document.querySelector(".qe-bar") as HTMLElement).getByRole("button", { name: /^Publish/ }));
    expect(screen.getByRole("tab", { name: /^Publish/ }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("2 things to fix before publishing.")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^Fix/ }).map((b) => b.getAttribute("aria-label"))).toEqual([
      "Fix: the page's summary for search",
      "Fix: photo description in Image",
    ]);
  });

  it("Fix goes back to Edit with the keyboard in the field: the summary, and a photo's empty alt text", async () => {
    quick();
    fireEvent.click(screen.getByRole("tab", { name: /^Publish/ }));
    fireEvent.click(screen.getByRole("button", { name: "Fix: the page's summary for search" }));
    await act(async () => frames2());
    expect(screen.getByRole("tab", { name: /^Edit/ }).getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement?.id).toBe("qe-description");
    fireEvent.click(screen.getByRole("tab", { name: /^Publish/ }));
    fireEvent.click(screen.getByRole("button", { name: "Fix: photo description in Image" }));
    await act(async () => frames2());
    expect(document.activeElement?.getAttribute("aria-label")).toMatch(/^Alt text/);
  });

  it("a Fix from Peek opens the sheet", async () => {
    quick();
    fireEvent.click(screen.getByRole("tab", { name: /^Publish/ }));
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.queryByRole("tabpanel")).toBeNull();
    fireEvent.click(within(document.querySelector(".qe-bar") as HTMLElement).getByRole("button", { name: /^Publish/ }));
    expect(screen.getByRole("tabpanel")).toBeTruthy();
    expect(document.querySelector(".ps")!.getAttribute("data-size")).toBe("half");
  });

  it("won't start a publish that would stop: the button goes to the first fix instead", async () => {
    quick();
    fireEvent.click(screen.getByRole("tab", { name: /^Publish/ }));
    fireEvent.click(screen.getByRole("button", { name: "Go to the first fix" }));
    await act(async () => frames2());
    expect(api.saveContent).not.toHaveBeenCalled();
    expect(api.startPublish).not.toHaveBeenCalled();
    expect(document.activeElement?.id).toBe("qe-description");
  });

  it("with nothing to fix, Save and publish saves, then publishes", async () => {
    api.saveContent.mockResolvedValue({ ok: true, committed: true });
    api.startPublish.mockResolvedValue({ ok: true });
    const ready = { ...page, description: "Fresh bread daily", puck: { ...page.puck, content: [page.puck.content[0]!] } } as Page;
    render(<QuickEdit page={ready} githubOn saveMessage={saveMessage} />);
    fireEvent.click(screen.getByRole("tab", { name: /^Publish/ }));
    expect(screen.getByText("This page is ready to publish.")).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save and publish" })));
    expect(api.saveContent).toHaveBeenCalledTimes(1);
    expect(api.startPublish).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status").textContent).toContain("Saved and publishing");
  });

  it("says when publishing isn't switched on, with no button to press", () => {
    render(<QuickEdit page={page} githubOn={false} saveMessage={saveMessage} />);
    fireEvent.click(screen.getByRole("tab", { name: /^Publish/ }));
    expect(screen.getByText(/Publishing isn't switched on/)).toBeTruthy();
    // The checks and their Fix buttons still show; there is nothing to publish with.
    expect(within(screen.getByRole("tabpanel")).queryByRole("button", { name: /Save and publish|first fix/ })).toBeNull();
  });

  it("Pages lists every page as a link, the open one marked, with the way to the full builder", () => {
    quick({ pages: [{ path: "/", title: "Home" }, { path: "/about", title: "About us" }] });
    fireEvent.click(screen.getByRole("tab", { name: "Pages" }));
    const links = within(screen.getByRole("tabpanel")).getAllByRole("link");
    expect(links.map((a) => [a.getAttribute("href"), a.getAttribute("aria-current")])).toEqual([
      ["#/edit?path=%2F", "page"],
      ["#/edit?path=%2Fabout", null],
      ["#/pages", null],
      ["#/edit?path=%2F&mode=full", null],
    ]);
    expect(links[0]!.textContent).toContain("Open now");
    expect(screen.getByRole("link", { name: "Full builder" })).toBeTruthy();
  });
});

describe("the sheet's look", () => {
  const css = readFileSync("apps/admin/src/phone-sheet/phone-sheet.css", "utf8");
  it("keeps every tab, button and row at least 44 px", () => {
    expect(css).toMatch(/\.ps-tab \{[^}]*min-height: 44px/);
    expect(css).toMatch(/\.ps-size-button \{[^}]*width: 44px; height: 44px/);
    expect(css).toMatch(/\.ps-fix \{[^}]*min-height: 44px/);
    expect(css).toMatch(/\.ps-link \{[^}]*min-height: 44px/);
    expect(css).toMatch(/\.ps-page \{[^}]*min-height: 52px/);
    expect(css).toMatch(/\.qe-publish \{[^}]*min-height: 44px/);
  });
  it("has three heights, no motion for those who ask for none, and the bottom bar steps aside", () => {
    for (const size of ["peek", "half", "full"]) expect(css).toContain(`.ps[data-size="${size}"]`);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[^}]*\.ps \{ transition: none/);
    expect(css).toMatch(/:root\[data-phone-sheet\] \.sn \{ display: none/);
  });
  it("is in the builder's accessibility scan, light and dark, at phone size", () => {
    const scan = readFileSync("scripts/check-builder-a11y.mjs", "utf8");
    for (const name of ["Edit", "Publish", "Pages", "Peek", "Full"]) expect(scan).toContain(`"phone sheet, ${name}"`);
    expect(scan).toContain("width: 390, height: 844");
  });
});
