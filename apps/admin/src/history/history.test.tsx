// @vitest-environment happy-dom
/** F140: version history: sittings, words, then and now, bringing a version back (builder and phone). */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { defaultFooter, defaultHeader, defaultTokens, type Page } from "@crust/blocks";
import { MARK_TAG, renderPage } from "@crust/render";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import type { PageVersion } from "../api-client";
import { QuickEdit } from "../quick/QuickEdit";
import { timeline } from "../undo/timeline";
import { comparePage } from "./Compare";
import { differences, summary } from "./differences";
import { groupSittings, versionTime } from "./sittings";
import { joinVersions } from "./store";

const api = vi.hoisted(() => ({ getHistory: vi.fn(), getPageVersion: vi.fn(), saveContent: vi.fn() }));
vi.mock("../api-client", async (orig) => ({
  ...(await orig<typeof import("../api-client")>()),
  ...api,
  getStatus: async () => ({ ok: false, notConfigured: true, error: "Not switched on yet." }),
}));
vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

const block = (type: string, id: string, props: Record<string, unknown> = {}) => ({ type, props: { id, ...props } });
const heading = (text: string, id = "h1") => block("Heading", id, { text, level: "h1", align: "left" });
const button = (id: string, label = "Go") => block("Button", id, { label, href: "/", variant: "primary", align: "left" });
const page = (content: unknown[], extra: Partial<Page> = {}): Page => ({ path: "/", title: "Home", description: "", puck: { root: { props: {} }, content }, ...extra }) as unknown as Page;
const save = (n: number, date: string): PageVersion => ({ id: String(n).repeat(40), at: "/", date, parent: null });
const texts = (a: Page, b: Page) => differences(a, b).map((d) => d.text);
const preview = { site: { name: "Bakery", baseUrl: "https://example.com", language: "en", header: defaultHeader("Bakery", [{ path: "/", title: "Home" }]), footer: defaultFooter }, tokens: defaultTokens };

const now = page([heading("Come and eat"), button("b1")]);
const middle = page([heading("Come and eat soon"), button("b1")]);
const old = page([heading("Supper by the oven")]);
const versions = [save(1, "2026-12-02T10:20:00Z"), save(2, "2026-12-02T10:05:00Z"), save(3, "2026-12-01T16:40:00Z")];

beforeEach(() => {
  api.getHistory.mockReset().mockResolvedValue({ ok: true, versions, live: versions[1]!.id, next: null });
  api.getPageVersion.mockReset().mockImplementation(async (_: string, id: string) => ({ ok: true, page: id[0] === "1" ? now : id[0] === "2" ? middle : old }));
  api.saveContent.mockReset().mockResolvedValue({ ok: true, committed: true });
});
afterEach(() => {
  cleanup();
  timeline.clear();
  localStorage.clear();
  document.body.innerHTML = "";
  location.hash = "";
});

describe("history: sittings", () => {
  it("one entry per sitting: a break of 30 minutes starts a new one", () => {
    expect(groupSittings(versions).map((s) => s.saves.length)).toEqual([2, 1]);
    expect(groupSittings([])).toEqual([]);
  });

  it("says the day in words", () => {
    const at = (d: Date) => versionTime(d.toISOString(), new Date(2026, 11, 23, 15, 0), "en-GB");
    expect(at(new Date(2026, 11, 23, 14, 20))).toBe("Today, 14:20");
    expect(at(new Date(2026, 11, 22, 23, 59))).toBe("Yesterday, 23:59");
    expect(at(new Date(2026, 11, 12, 11, 15))).toBe("12 December, 11:15");
    expect(at(new Date(2025, 11, 12, 11, 15))).toBe("12 December 2025, 11:15");
  });

  it("puts new saves on top of the older ones already loaded", () => {
    expect(joinVersions([versions[0]!, versions[1]!], [versions[1]!, versions[2]!])).toEqual(versions);
    expect(joinVersions([versions[0]!], [versions[2]!])).toBeNull();
  });
});

describe("history: what differs, in words", () => {
  it("quotes changed words and names what came, went and moved", () => {
    expect(texts(old, now)).toEqual(["Heading was “Supper by the oven”, now “Come and eat”", "Button “Go” wasn’t there"]);
    expect(texts(now, page([heading("Come and eat")]))).toEqual(["Button “Go” was on the page"]);
    expect(texts(now, page([button("b1"), heading("Come and eat")]))).toHaveLength(1);
    expect(texts(now, page([button("b1"), heading("Come and eat")]))[0]).toContain("was in another place");
    expect(texts(now, now)).toEqual([]);
  });

  it("counts a new section once, not again for each block in it", () => {
    const section = block("Section", "s1", { content: [heading("In here", "h2"), button("b2")] });
    expect(differences(now, page([...now.puck.content, section]))).toHaveLength(1);
  });

  it("tells of the page's title, and always of something when the pages aren't the same", () => {
    expect(texts(now, page(now.puck.content as unknown[], { title: "Welcome" }))).toEqual(["Page title was “Home”, now “Welcome”"]);
  });

  it("sums a sitting up in one line", () => {
    expect(summary([])).toBe("No changes");
    expect(summary(differences(old, now))).toBe("Heading and new Button");
    const many = ["a", "b", "c", "d"].map((short) => ({ text: "", short, then: null, now: null }));
    expect(summary(many)).toBe("A, b and 2 more");
  });
});

describe("history: the drawn pages", () => {
  const html = comparePage(preview as never, now, [], new Set(["h1"]));
  it("points out the block without changing the page's layout, with nothing to press inside", () => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector(MARK_TAG)).toBeNull();
    expect(doc.querySelectorAll("[data-crust-different='h1']")).toHaveLength(1);
    expect(doc.querySelector("[data-crust-different]")!.textContent).toContain("Come and eat");
    expect([...doc.querySelectorAll("a, button, summary, input")].every((el) => el.getAttribute("tabindex") === "-1")).toBe(true);
  });
  it("leaves published pages as they were", () => {
    expect(renderPage({ ...preview.site, tokens: defaultTokens } as never, now, "", {})).not.toContain(MARK_TAG);
  });
});

// Each opens the whole editor, which takes over 5 seconds on a slow machine.
describe("history: in the builder", { timeout: 20_000 }, () => {
  const open = async () => {
    localStorage.setItem("crust:page:/", JSON.stringify({ page: now, updatedAt: new Date().toISOString(), savedToGitHub: true }));
    location.hash = "#/edit?path=%2F&mode=full&place=page";
    render(<App />);
    if (!document.getElementById("hi-open-history")) {
      const tab = await waitFor(() => {
        const found = [...document.querySelectorAll<HTMLElement>('[class*="NavItem-link"]')].find((el) => el.textContent?.includes("This page"));
        expect(found).toBeTruthy();
        return found!;
      }, { timeout: 8000 });
      if (!document.getElementById("hi-open-history")) fireEvent.click(tab);
    }
    fireEvent.click(await screen.findByRole("button", { name: "History" }, { timeout: 8000 }));
    await screen.findByText("2 differences from now", undefined, { timeout: 8000 });
  };

  it("opens on the sitting before this one, compares it, and brings it back with Undo", async () => {
    await open();
    expect(document.activeElement?.textContent).toBe("History");
    const list = screen.getByRole("list", { name: "Versions, newest first" });
    const entries = within(list).getAllByRole("button", { pressed: false }).concat(within(list).getAllByRole("button", { pressed: true }));
    expect(entries).toHaveLength(2);
    expect(within(list).getByRole("button", { pressed: true }).textContent).toContain("First version of this page");
    expect(within(list).getByRole("button", { pressed: false }).textContent).toMatch(/Now.*Has the live version.*Heading and new Button/);
    expect(screen.getByText("2 differences from now").getAttribute("role")).toBe("status");
    expect(document.querySelectorAll(".hi-stage iframe")).toHaveLength(2);
    expect([...document.querySelectorAll<HTMLIFrameElement>(".hi-stage iframe")].every((f) => f.title && f.getAttribute("sandbox") === "allow-same-origin")).toBe(true);
    // The covered canvas can't be reached with the keyboard.
    const stage = document.querySelector(".hi-stage")!;
    expect([...stage.parentElement!.children].filter((el) => el !== stage).every((el) => (el as HTMLElement).inert)).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Bring this version back" }));
    expect(document.querySelector(".hi-stage")).toBeNull();
    const said = await screen.findByText(/^Brought back: /);
    await waitFor(() => expect(document.activeElement?.id).toBe("hi-open-history"));
    expect([...document.querySelectorAll('[class*="_PuckCanvas_"] > *')].some((el) => (el as HTMLElement).inert)).toBe(false);
    fireEvent.click(said.closest(".un-note")!.querySelector(".un-button")!);
    expect(await screen.findByText(/^Undid: version from /)).toBeTruthy();
  });

  it("opens an entry to its saves, and shows one page at a time", async () => {
    await open();
    const more = screen.getByRole("button", { name: /^1 earlier save/ });
    expect(more.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(more);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(within(screen.getByRole("list", { name: /^Saves before/ })).getAllByRole("button")[0]!);
    expect(await screen.findByText("1 difference from now")).toBeTruthy();
    fireEvent.click(within(screen.getByRole("group", { name: "Pages shown" })).getByRole("button", { name: "Now" }));
    expect(document.querySelectorAll(".hi-stage iframe")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Back to This page" }));
    await waitFor(() => expect(document.activeElement?.id).toBe("hi-open-history"));
  });
});

describe("history: on the phone", () => {
  const open = async () => {
    render(<QuickEdit page={now} githubOn saveMessage={() => "Saved."} preview={preview as never} />);
    fireEvent.click(screen.getByRole("button", { name: "History" }));
    await act(async () => {});
  };
  it("lists the versions in the sheet, brings one back as a change to save, and Undo restores the words", async () => {
    await open();
    expect(await screen.findByText("2 differences from now")).toBeTruthy();
    expect(document.querySelectorAll(".hi-phone-stage iframe")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /^Bring back the version from/ }));
    expect(await screen.findByText(/^Brought back: .*Save to keep it\.$/)).toBeTruthy();
    expect(screen.getByDisplayValue("Supper by the oven")).toBeTruthy();
    expect(api.saveContent).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByDisplayValue("Come and eat")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("says when there is nothing earlier, when it can't load, and tries again", async () => {
    api.getHistory.mockResolvedValue({ ok: true, versions: versions.slice(0, 1), live: null, next: null });
    await open();
    expect(await screen.findByText("No earlier versions yet")).toBeTruthy();
    cleanup();
    api.getHistory.mockResolvedValue({ ok: false, error: "No connection." });
    await open();
    expect((await screen.findByRole("alert")).textContent).toContain("No connection.");
    api.getHistory.mockResolvedValue({ ok: true, versions, live: null, next: null });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("2 differences from now")).toBeTruthy();
  });

  it("won't bring back a version with a block cRust no longer has", async () => {
    api.getPageVersion.mockImplementation(async (_: string, id: string) => ({ ok: true, page: id[0] === "3" ? page([block("OldThing", "x1")]) : now }));
    await open();
    expect(await screen.findByText(/a block cRust no longer uses/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Bring back/ })).toBeNull();
  });
});
