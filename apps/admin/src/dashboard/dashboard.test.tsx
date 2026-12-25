// @vitest-environment happy-dom
/** F150: the dashboard's figures, and that BoardUI's stylesheet is only on the page with it. */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { MediaItem } from "@crust/blocks";
import type { PendingChanges } from "../api-client";
import { BoardScreen } from "../boardui/BoardScreen";
import type { PageRow } from "../pages/store";
import type { PostRow } from "../posts/store";
import { Dashboard } from "./Dashboard";
import { inMenu, recentChanges, whenWords, worthFixing } from "./figures";

afterEach(cleanup);

const row = (path: string, more: Partial<PageRow> = {}): PageRow => ({ path, title: path, lastEdited: "2026-12-01T10:00:00Z", localChanges: false, inRepo: true, ...more });
const changes = (more: Partial<PendingChanges> = {}) => ({ lastPublish: { at: "2026-12-02T10:00:00Z" }, pages: [], removed: [], moved: [], site: false, ...more }) as unknown as PendingChanges;

describe("dashboard: what is worth fixing", () => {
  it("lists sample text, photos without a description and posts without a summary, each with a way there", () => {
    const todo = worthFixing([row("/a", { placeholders: 2 }), row("/b")], [{ slug: "p", title: "P", description: " " } as PostRow], [{ file: "x", alt: "" }, { file: "y", alt: "A cat" }] as MediaItem[]);
    expect(todo.map((t) => t.href)).toEqual(["#/edit?path=%2Fa", "#/media?show=no-description", "#/post?slug=p"]);
    expect(todo[1]!.title).toBe("1 photo has no description");
  });
  it("is empty when all is well", () => expect(worthFixing([row("/")], [], [])).toEqual([]));
});

describe("dashboard: recent changes", () => {
  it("puts what isn't live first, then the newest pages", () => {
    const list = recentChanges([row("/old"), row("/new", { lastEdited: "2026-12-03T10:00:00Z" }), row("/wait", { unpublished: "edited" })], changes({ site: true, removed: ["/gone"] }));
    expect(list.map((c) => [c.name, c.live])).toEqual([["/wait", false], ["/gone", false], ["Design and settings", false], ["/new", true], ["/old", true]]);
  });
  it("lists posts that wait to go live, with a way to each that still exists (F151)", () => {
    const posts = [{ slug: "new one", title: "Opening day", change: "new" as const }, { slug: "gone", title: "gone", change: "removed" as const }];
    expect(recentChanges([], changes({ posts })).map((c) => [c.name, c.kind, c.what, c.live, c.href])).toEqual([
      ["Opening day", "Post", "New post", false, "#/post?slug=new%20one"],
      ["gone", "Post", "Deleted", false, undefined],
    ]);
  });
  it("doesn't call a page live when that isn't known", () => expect(recentChanges([row("/")], null)[0]!.live).toBeNull());
});

describe("dashboard: words", () => {
  const now = new Date(2026, 11, 25, 12, 0);
  it("says when in plain words", () => {
    expect(whenWords(new Date(2026, 11, 25, 9, 5).toISOString(), now)).toBe("Today, 09:05");
    expect(whenWords(new Date(2026, 11, 24, 17, 5).toISOString(), now)).toBe("Yesterday, 17:05");
    expect(whenWords(new Date(2025, 2, 3).toISOString(), now)).toBe("3 March 2025");
    expect(whenWords("nonsense", now)).toBe("");
    expect(whenWords(null, now)).toBe("");
  });
  it("counts the pages in the menu once", () => expect(inMenu([row("/a"), row("/b")], [{ label: "A", href: "/a" }, { label: "A2", href: "/a" }] as never)).toBe(1));
});

describe("dashboard: the screen", () => {
  it("has one main heading, a heading per card, and nothing to load without saving switched on", async () => {
    render(<Dashboard siteName="My site" address="" githubOn={false} round={0} menu={[]} />);
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["My site: Dashboard"]);
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Recent changes", "Worth fixing", "Your pages"]);
    expect(screen.getByText("Your site isn’t live yet")).toBeTruthy();
    expect((await screen.findByRole("link", { name: /All pages/ })).getAttribute("href")).toBe("#/pages");
  });
  it("BoardUI's stylesheet leaves the page with the last BoardUI screen, so it never reaches the editor's canvas", () => {
    const a = render(<BoardScreen>a</BoardScreen>);
    const b = render(<BoardScreen>b</BoardScreen>);
    expect(document.querySelectorAll("style[data-boardui]")).toHaveLength(1);
    a.unmount();
    expect(document.querySelectorAll("style[data-boardui]")).toHaveLength(1);
    b.unmount();
    expect(document.querySelectorAll("style[data-boardui]")).toHaveLength(0);
  });
});
