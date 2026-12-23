// @vitest-environment happy-dom
import { defaultFooter, defaultHeader, defaultTokens, defaultTopBar, findChromePlaceholders, markChromeSamples, type SiteChrome } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OPEN_PLACE_EVENT } from "../app-frame/open-place";
import { pageChecks } from "../publish-sidebar/checks";
import { FooterOptions, HeaderOptions } from "../settings/ChromeGroups";
import { StylesPanelContext, type StylesPanelState } from "../styles-panel/context";
import { PlaceholderChecklist } from "./Checklist";
import { useEveryPage } from "./every-page";

const dispatch = vi.fn();
vi.mock("@puckeditor/core", async (orig) => ({
  ...(await orig<typeof import("@puckeditor/core")>()),
  useGetPuck: () => () => ({ appState: { data: { content: [] } }, dispatch, getSelectorForId: () => undefined }),
  createUsePuck: () => (selector: (s: unknown) => unknown) => selector({ appState: { data: { content: [] } } }),
}));

const chrome = (): SiteChrome =>
  markChromeSamples({
    header: { ...defaultHeader("Corner", []), topBar: { ...defaultTopBar, show: true, text: "Fresh bread", contact: "hello@corner.example" } },
    footer: { ...defaultFooter, text: "Bakery at Mill Lane", columns: [{ title: "Contact", links: [{ label: "hello@corner.example", href: "mailto:hello@corner.example" }] }] },
  });
const keepSampleWords = vi.fn();
const at = (c: SiteChrome, ui: React.ReactNode, chromeDirty = false) => (
  <StylesPanelContext.Provider value={{ chrome: c, chromeDirty, keepSampleWords } as unknown as StylesPanelState}>{ui}</StylesPanelContext.Provider>
);
const settings = (c: SiteChrome) => (
  <>
    <HeaderOptions chrome={c} onChange={() => {}} tokens={defaultTokens} pages={[]} />
    <FooterOptions chrome={c} onChange={() => {}} tokens={defaultTokens} pages={[]} />
  </>
);

beforeEach(() => {
  dispatch.mockClear();
  keepSampleWords.mockClear();
  // happy-dom has no layout: everything drawn counts as on screen.
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("placeholders: on every page (F137)", () => {
  it("lists the header, top bar and footer under their own heading", () => {
    render(at(chrome(), <PlaceholderChecklist />));
    fireEvent.click(screen.getByRole("button", { name: "To replace 5" }));
    const group = screen.getByRole("region", { name: "On every page" });
    expect(within(group).getAllByRole("listitem").map((li) => li.querySelector("strong")!.textContent)).toEqual([
      "Top bar: Fresh bread",
      "Top bar: hello@corner.example",
      "Header: Corner",
      "Footer: Bakery at Mill Lane",
      "Footer: hello@corner.example",
    ]);
    expect(screen.queryByRole("region", { name: "On this page" })).toBeNull();
  });

  it("Change opens the panel and puts the keyboard in the field", async () => {
    const opened = vi.fn();
    window.addEventListener(OPEN_PLACE_EVENT, opened);
    const c = chrome();
    render(at(c, <><PlaceholderChecklist />{settings(c)}</>));
    fireEvent.click(screen.getByRole("button", { name: "To replace 5" }));
    fireEvent.click(screen.getByRole("button", { name: "Change the top bar email, hello@corner.example" }));
    expect((opened.mock.calls[0]![0] as CustomEvent).detail).toBe("header");
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ ui: expect.objectContaining({ plugin: { current: "your-site" }, leftSideBarVisible: true }) }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Phone or email (optional)")));
    window.removeEventListener(OPEN_PLACE_EVENT, opened);
  });

  it("has a field in the settings for everything it can list", () => {
    const c = chrome();
    c.footer.columns[0]!.links.push({ label: "Ring us", href: "tel:01632960418" });
    const marked = markChromeSamples(c);
    render(settings(marked));
    for (const p of findChromePlaceholders(marked)) expect(document.querySelectorAll(`[data-chrome-field="${p.path}"]`), p.path).toHaveLength(1);
  });

  it("keeps words as they are and keeps the keyboard in the list", async () => {
    render(at(chrome(), <PlaceholderChecklist />));
    fireEvent.click(screen.getByRole("button", { name: "To replace 5" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep as is: the footer text, Bakery at Mill Lane" }));
    expect(keepSampleWords).toHaveBeenCalledWith(expect.objectContaining({ path: "footer.text" }));
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Change"));
  });

  it("says so while header or footer changes aren't saved", () => {
    render(at(chrome(), <PlaceholderChecklist />, true));
    fireEvent.click(screen.getByRole("button", { name: "To replace 5" }));
    expect(screen.getByText(/header and footer changes aren't saved yet/)).toBeTruthy();
  });

  it("is hidden where the site's settings aren't beside the page", () => {
    render(<PlaceholderChecklist />);
    act(() => {});
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("stands in the Publish checks too", () => {
    let items: ReturnType<typeof useEveryPage>["items"] = [];
    const Read = () => ((items = useEveryPage().items), null);
    render(at(chrome(), <Read />));
    const checks = pageChecks({ content: [], description: "x", nameOf: (t) => t, placeholders: [], everyPage: items });
    const todo = checks.filter((c) => !c.ok);
    expect(todo).toHaveLength(5);
    expect(todo[1]).toMatchObject({ detail: "Top bar: hello@corner.example. Publishing waits until it's replaced or kept.", fixLabel: "Fix: top bar email, hello@corner.example" });
    expect(checks.some((c) => c.key === "samples")).toBe(false);
  });
});
