// @vitest-environment happy-dom
/** Builder audit 2026-12: one test (or more) per confirmed finding, by its id in docs/audit/builder-2026-12. */
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { relinkChrome, withoutPage } from "@crust/blocks/links";
import { headerRoom, type Page, type Post } from "@crust/blocks";
import { readFileSync } from "node:fs";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAutosave, type SavePhase } from "./app-frame/autosave";
import { useOtherTab } from "./app-frame/other-tab";
import { isStarterDescription, newSiteFiles } from "./desktop/desktop";
import { forgetSiteStorage, openSiteStorage, renameSiteStorage } from "./desktop/site-storage";
import { dragName } from "./keyboard/KeyboardEditing";
import { useLeaveGuard } from "./leave-guard";
import { getLocalDraft, loadPage, saveLocalDraft } from "./pages/store";
import { getLocalPost, loadPost, saveLocalPost } from "./posts/store";
import { previewHtml } from "./phone-sheet/PagePreview";
import { DesktopPublishPanel } from "./publish/DesktopPublishPanel";
import { RichTextEditor } from "./rich-text/RichTextEditor";
import { SaveStatus, useSaveStatus } from "./save-status";
import { RadioGroup } from "./sections/controls";

const page = (title: string, path = "/about"): Page => ({ path, title, description: "", puck: { root: { props: {} }, content: [] } }) as Page;
const post = (title: string, description = ""): Post => ({ slug: "news", title, description, date: "2026-12-01", cover: "", coverAlt: "", puck: { root: { props: {} }, content: [] } }) as unknown as Post;
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("CO-1: undo before autosave", () => {
  const setup = (end: SavePhase = "saved", initialPhase?: SavePhase) => {
    vi.useFakeTimers();
    const save = vi.fn(async (_: string) => end);
    const hook = renderHook(() => useAutosave<string>(save, (v) => v, "a", initialPhase));
    return { save, hook };
  };
  it("doesn't save the edit that was undone", async () => {
    const { save, hook } = setup();
    act(() => void hook.result.current.schedule("b"));
    expect(hook.result.current.phase).toBe("saving");
    let same = false;
    act(() => void (same = hook.result.current.schedule("a")));
    expect(same).toBe(true);
    expect(hook.result.current.phase).toBe("saved");
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(save).not.toHaveBeenCalled();
  });
  it("still says Not saved when undoing back to a version whose save failed", async () => {
    const { hook } = setup("failed");
    act(() => void hook.result.current.schedule("b"));
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    act(() => void hook.result.current.schedule("c"));
    let same = true;
    act(() => void (same = hook.result.current.schedule("b")));
    expect(same).toBe(false);
    expect(hook.result.current.phase).toBe("failed");
  });
  it("opens as Not saved when the last save never worked (CO-3)", () => {
    expect(setup("saved", "failed").hook.result.current.phase).toBe("failed");
  });
});

describe("CO-2: a post that can't be saved yet", () => {
  it("keeps the words written after its title was cleared", async () => {
    saveLocalPost(post("", "New summary"), false);
    vi.stubGlobal("fetch", async () => reply(200, { ok: true, post: post("Old title", "Old") }));
    expect(await loadPost("news", true)).toMatchObject({ value: { title: "", description: "New summary" }, unsaved: "changed" });
  });
  it("ignores a damaged draft", () => {
    localStorage.setItem("crust:post:news", JSON.stringify({ post: { slug: "news" }, savedToGitHub: false }));
    expect(getLocalPost("news")).toBeNull();
  });
});

describe("CO-3: changes a save never reached", () => {
  it("tells unsaved changes, new pages and saved copies apart", async () => {
    saveLocalDraft(page("Mine"), false);
    vi.stubGlobal("fetch", async () => reply(200, { ok: true, page: page("Site") }));
    expect(await loadPage("/about", true)).toMatchObject({ value: { title: "Mine" }, unsaved: "changed" });
    vi.stubGlobal("fetch", async () => reply(404, { ok: false, error: "No page." }));
    expect(await loadPage("/about", true)).toMatchObject({ unsaved: "new" });
    vi.stubGlobal("fetch", async () => reply(200, { ok: true, page: page("Mine") }));
    expect(await loadPage("/about", true)).toEqual({ value: page("Mine") });
    expect(getLocalDraft("/about")!.savedToGitHub).toBe(true);
  });
  it("opens the site's newer version, not this browser's older saved copy", async () => {
    saveLocalDraft(page("Old copy"), true);
    vi.stubGlobal("fetch", async () => reply(200, { ok: true, page: page("From my phone") }));
    expect(await loadPage("/about", true)).toEqual({ value: page("From my phone") });
  });
  it("warns before a build on the computer, and saves from there", async () => {
    saveLocalDraft(page("About us"), false);
    vi.stubGlobal("fetch", async () => reply(200, { ok: true, path: "", commit: "", url: "" }));
    const publisher = { preview: vi.fn(), exportSite: vi.fn(), replaceExport: vi.fn(), showExport: vi.fn() } as never;
    render(<DesktopPublishPanel publisher={publisher} siteUrl="https://harbour.example" />);
    expect(screen.getByText("1 page or post has changes that aren't saved.")).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save them now" })));
    expect(screen.queryByText("1 page or post has changes that aren't saved.")).toBeNull();
    expect(getLocalDraft("/about")!.savedToGitHub).toBe(true);
  });
});

describe("CO-5: the same page in two tabs", () => {
  const KEY = "crust:page:/about";
  const save = vi.fn(async (_: Page): Promise<SavePhase> => "saved");
  const apply = vi.fn();
  function Tab() {
    const status = useSaveStatus();
    const autosave = useAutosave<Page>(save, (p) => JSON.stringify(p), page("Start"));
    const tab = useOtherTab<Page>({
      storageKey: KEY,
      read: () => {
        const d = getLocalDraft("/about");
        return d && { value: d.page, saved: d.savedToGitHub };
      },
      githubOn: true,
      autosave,
      status,
      apply,
      noun: "page",
    });
    const edit = () => {
      tab.latest(page("Mine"));
      if (!tab.paused()) autosave.schedule(page("Mine"));
    };
    return (
      <>
        <button onClick={edit}>Edit</button>
        <SaveStatus note={status.note} onDismiss={status.clear} />
      </>
    );
  }
  const otherTabSaves = async (title: string) => {
    saveLocalDraft(page(title), true);
    window.dispatchEvent(new StorageEvent("storage", { key: KEY, newValue: "x" }));
    await act(() => vi.advanceTimersByTimeAsync(600));
  };
  beforeEach(() => {
    vi.useFakeTimers();
    save.mockClear();
    apply.mockClear();
  });
  it("takes over the other tab's version when nothing here is unsaved", async () => {
    render(<Tab />);
    await otherTabSaves("Theirs");
    expect(apply).toHaveBeenCalledWith(page("Theirs"));
    expect(screen.getByRole("status").textContent).toContain("in another tab");
  });
  it("asks which to keep when both changed, and saves nothing until then", async () => {
    render(<Tab />);
    fireEvent.click(screen.getByText("Edit"));
    await otherTabSaves("Theirs");
    fireEvent.click(screen.getByText("Edit"));
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(save).not.toHaveBeenCalled();
    expect(apply).not.toHaveBeenCalled();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Keep this one" })));
    expect(save).toHaveBeenCalledWith(page("Mine"));
  });
  it("can use the other tab's instead", async () => {
    render(<Tab />);
    fireEvent.click(screen.getByText("Edit"));
    await otherTabSaves("Theirs");
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Use the other tab's" })));
    expect(apply).toHaveBeenCalledWith(page("Theirs"));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("SI-1: several sites in the desktop app", () => {
  it("keeps each site's drafts and settings apart", () => {
    openSiteStorage("Harbour");
    saveLocalDraft(page("Harbour draft", "/"), false);
    saveLocalDraft(page("Harbour saved"), true);
    localStorage.setItem("crust:draft:details", JSON.stringify({ name: "Harbour" }));
    openSiteStorage("Bakery");
    expect(getLocalDraft("/")).toBeNull();
    expect(getLocalDraft("/about")).toBeNull();
    expect(localStorage.getItem("crust:draft:details")).toBeNull();
    openSiteStorage("Harbour");
    expect(getLocalDraft("/")!.page.title).toBe("Harbour draft");
    expect(getLocalDraft("/about")).toBeNull(); // saved already: read from the site folder
    expect(localStorage.getItem("crust:draft:details")).toContain("Harbour");
  });
  it("starts from the site folder when it isn't known whose settings were kept", () => {
    localStorage.setItem("crust:draft:address", "https://other.example");
    saveLocalDraft(page("Unsaved"), false);
    openSiteStorage("Bakery");
    expect(localStorage.getItem("crust:draft:address")).toBeNull();
    expect(getLocalDraft("/about")!.page.title).toBe("Unsaved");
  });
  it("follows a rename, and a new site of an old name starts clean", () => {
    openSiteStorage("Harbour");
    localStorage.setItem("crust:draft:details", JSON.stringify({ name: "Harbour" }));
    openSiteStorage("Bakery");
    renameSiteStorage("Harbour", "Harbour Cafe", "Harbour Cafe");
    openSiteStorage("Harbour Cafe");
    expect(localStorage.getItem("crust:draft:details")).toContain("Harbour Cafe");
    openSiteStorage("Bakery");
    forgetSiteStorage("Harbour Cafe");
    openSiteStorage("Harbour Cafe");
    expect(localStorage.getItem("crust:draft:details")).toBeNull();
  });
});

it("SI-2: leaving an editor with unsaved changes asks once", () => {
  const say = vi.fn();
  function Editor({ changed }: { changed: boolean }) {
    const dirty = useRef(changed);
    useLeaveGuard(dirty, say);
    return <a href="#/posts">Back</a>;
  }
  render(<Editor changed />);
  expect(fireEvent.click(screen.getByText("Back"))).toBe(false);
  expect(say).toHaveBeenCalledOnce();
  expect(fireEvent.click(screen.getByText("Back"))).toBe(true);
  const unload = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(unload);
  expect(unload.defaultPrevented).toBe(true);
  cleanup();
  render(<Editor changed={false} />);
  expect(fireEvent.click(screen.getByText("Back"))).toBe(true);
});

describe("SI-3 and SI-9: the menu follows its pages", () => {
  const menu = [{ label: "Home", href: "/" }, { label: "About", href: "/about/", children: [{ label: "Team", href: "/team" }] }];
  it("relinks dropdown links too", () => {
    expect(relinkChrome({ header: { menu } }, "/team", "/people").site.header.menu[1]!.children![0]!.href).toBe("/people");
    expect(relinkChrome({ header: { menu } }, "/nope", "/x").count).toBe(0);
  });
  it("takes a deleted page out and keeps what was under it", () => {
    expect(withoutPage(menu, "/about")).toEqual([{ label: "Home", href: "/" }, { label: "Team", href: "/team" }]);
    expect(withoutPage(menu, "/team")).toEqual([{ label: "Home", href: "/" }, { label: "About", href: "/about/" }]);
    expect(withoutPage(menu, "/x")).toEqual(menu);
  });
});

it("SI-8: a blank site's own words count as sample words", () => {
  const home = JSON.parse(newSiteFiles("Harbour")[1]!.content) as Page;
  expect(JSON.stringify(home.puck)).toContain(`"placeholder":["text"]`);
  expect(isStarterDescription(home.description!)).toBe(true);
  expect(isStarterDescription("A cafe by the harbour.")).toBe(false);
});

it("ED-2: picking the option that is already picked changes nothing", () => {
  const onChange = vi.fn();
  render(<RadioGroup label="Style" className="" optionClass="" value="page" onChange={onChange} options={[{ value: "page", label: "Page" }, { value: "muted", label: "Muted" }]} />);
  fireEvent.click(screen.getByRole("radio", { name: "Page" }));
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("radio", { name: "Muted" }));
  expect(onChange).toHaveBeenCalledWith("muted");
});

it("ED-3: a text box opened on the page takes the focus, wherever it was", () => {
  render(<h2 tabIndex={-1}>Text settings</h2>);
  screen.getByText("Text settings").focus();
  render(<RichTextEditor floating autoFocus label="Text" value="Hello" onChange={() => {}} />);
  expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Text" }));
});

it("ED-4: names an element that isn't on the page yet instead of throwing", () => {
  const puck = {
    config: { components: {} },
    getItemById: () => {
      throw new TypeError("Cannot read properties of undefined (reading 'data')");
    },
  };
  expect(dragName(puck as unknown as Parameters<typeof dragName>[0], "Divider-0a1b2c3d")).toBe("Divider");
});

it("ED-5: the add-section button has one shape, so its words fit on touch screens", () => {
  const css = readFileSync("apps/admin/src/layouts/layouts.css", "utf8");
  expect(css.match(/^\.lg-insert \{/gm)).toHaveLength(1);
  expect(css.match(/^\.lg-insert \{[^}]*\}/m)![0]).toContain("min-width: 32px");
});

it("ED-6: quick edit's preview shows a page with a shared section, and isn't blank when the section is missing", () => {
  const site = JSON.parse(readFileSync("content/site.json", "utf8"));
  const home = JSON.parse(readFileSync("content/pages/index.json", "utf8")) as Page;
  const strip = JSON.parse(readFileSync("content/sections/contact-strip.json", "utf8"));
  strip.content = [{ type: "Heading", props: { id: "h", text: "Shared words", level: "h2", align: "left" } }];
  const preview = { site, tokens: site.tokens };
  expect(previewHtml(preview, home, [strip])).toContain("Shared words");
  const without = previewHtml(preview, home);
  expect(without).toContain("<h1");
  expect(without).not.toContain("Shared words");
});

it("ED-7: the canvas keeps the published page's room under a header that sits on the first section", () => {
  expect(headerRoom({ show: true, layout: "classic", topBar: { show: true } } as Parameters<typeof headerRoom>[0])).toBe(100);
  expect(readFileSync("apps/admin/src/chrome-canvas.css", "utf8")).toMatch(/cr-page-header-over \[data-puck-dropzone[^{]*\{\s*padding-top:[^;]*--cr-header-room/);
});
