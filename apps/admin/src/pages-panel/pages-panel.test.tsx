// @vitest-environment happy-dom
/** F091: the Pages panel: groups from the header menu, reordering by buttons and drag, labels only for exceptions. */
import type { MenuLink } from "@crust/blocks";
import { act, cleanup, createEvent, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { forgetChosen } from "../browse/browse";
import { moreButton, openMore, pick, rowNames } from "../browse/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PageRow } from "../pages/store";
import { addPage, groupPages, moveBefore, moveStep, otherLinks, takeOut } from "./model";
import { PagesPanel } from "./PagesPanel";
import { parseRoute } from "../App";
import { settingsHref } from "./format";

afterEach(() => {
  cleanup();
  forgetChosen();
});

const row = (path: string, title: string, over: Partial<PageRow> = {}): PageRow => ({ path, title, lastEdited: null, localChanges: false, inRepo: true, ...over });
const rows = [row("/", "Home"), row("/about", "About"), row("/contact", "Contact"), row("/thanks", "Thank you", { inRepo: false, localChanges: true })];
const link = (href: string, label = href): MenuLink => ({ label, href });
const menu = [link("/", "Home"), link("https://example.com", "Shop"), link("/about", "About"), link("/contact", "Contact")];
const isPage = (href: string) => rows.some((r) => r.path === href);

describe("pages-panel: the rules", () => {
  it("puts the pages the menu links to first, in menu order, and the rest by address", () => {
    const g = groupPages(rows, menu);
    expect(g.inMenu.map((e) => e.row.path)).toEqual(["/", "/about", "/contact"]);
    expect(g.notInMenu.map((r) => r.path)).toEqual(["/thanks"]);
  });

  it("counts a page inside a dropdown as in the menu, with its dropdown named", () => {
    const g = groupPages(rows, [link("/"), { label: "More", href: "", children: [link("/about")] }]);
    expect(g.inMenu.map((e) => [e.row.path, e.under])).toEqual([["/", undefined], ["/about", "More"]]);
  });

  it("moves a page one step, jumping over links that are not pages", () => {
    const next = moveStep(menu, [2], -1, isPage)!;
    expect(next.map((l) => l.href)).toEqual(["/about", "/", "https://example.com", "/contact"]);
    expect(moveStep(menu, [0], -1, isPage)).toBeNull();
    expect(moveStep(menu, [3], 1, isPage)).toBeNull();
  });

  it("moves inside a dropdown only among its own links", () => {
    const m = [{ label: "More", href: "", children: [link("/about"), link("/contact")] }];
    const next = moveStep(m, [0, 0], 1, isPage)!;
    expect(next[0]!.children!.map((c) => c.href)).toEqual(["/contact", "/about"]);
  });

  it("moves before another item for drag and drop", () => {
    expect(moveBefore(menu, [3], [0])!.map((l) => l.href)).toEqual(["/contact", "/", "https://example.com", "/about"]);
    expect(moveBefore(menu, [0], [0])).toBeNull();
    expect(moveBefore(menu, [0], null)!.map((l) => l.href)).toEqual(["https://example.com", "/about", "/contact", "/"]);
  });

  it("adds a page by its title, once, and not past the menu's limit", () => {
    expect(addPage(menu, rows[3]!)!.at(-1)).toEqual({ label: "Thank you", href: "/thanks" });
    expect(addPage(menu, rows[1]!)).toBeNull();
    const full = Array.from({ length: 8 }, (_, i) => link(`/p${i}`));
    expect(addPage(full, rows[3]!)).toBeNull();
  });

  it("takes a page out and leaves the other links alone", () => {
    expect(takeOut(menu, [2]).map((l) => l.href)).toEqual(["/", "https://example.com", "/contact"]);
  });
});

describe("pages-panel: the panel", () => {
  const show = (props: Partial<React.ComponentProps<typeof PagesPanel>> = {}) => {
    const onMenuChange = vi.fn();
    render(<PagesPanel rows={rows} menu={menu} onMenuChange={onMenuChange} githubOn liveKnown {...props} />);
    return onMenuChange;
  };
  const group = (name: string) => screen.getByRole("region", { name });
  const names = (name: string) => rowNames(group(name));
  const opened = openMore;

  const move = (title: string, way: "up" | "down") => screen.getByRole("button", { name: `Move ${title} ${way} in the menu` });
  const hrefs = (call: unknown[]) => (call[0] as MenuLink[]).map((l) => l.href);

  it("shows Home, the menu and the rest in three groups", () => {
    show();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["First page visitors see", "In your site’s menu", "Not in the menu", "Home"]);
    expect(names("First page visitors see")).toEqual(["Home"]);
    expect(names("In your site’s menu")).toEqual(["About", "Contact"]);
    expect(names("Not in the menu")).toEqual(["Thank you"]);
  });

  it("leaves out Not in the menu when every page is in it", () => {
    show({ rows: rows.slice(0, 3) });
    expect(screen.queryByRole("region", { name: "Not in the menu" })).toBeNull();
  });

  it("says that Home is in the menu too, and names the menu's links that are not pages", () => {
    show();
    expect(group("First page visitors see").textContent).toContain("also in your site’s menu");
    expect(screen.getByText(/Also in the menu: Shop\./)).toBeTruthy();
    expect(otherLinks([{ label: "More", href: "#", children: [link("/blog", "Notes"), link("/about")] }], ["/about"])).toEqual(["Notes"]);
  });

  it("labels only exceptions", () => {
    show();
    const item = (path: string) => document.querySelector(`[data-item="${path}"]`)!;
    expect(item("/").querySelector("[data-tag]")).toBeNull();
    expect(item("/thanks").querySelector("[data-tag]")!.textContent).toBe("Only in this browser");
  });

  it("points out the pages with sample content left, and leads to the first", () => {
    show({ rows: [rows[0]!, row("/about", "About", { placeholders: 3 }), row("/contact", "Contact", { placeholders: 1 })] });
    expect(screen.getByText("About and 1 more page still have sample text or photos.")).toBeTruthy();
    expect(screen.getByRole("link", { name: /^Show me/ }).getAttribute("href")).toBe("#/edit?path=%2Fabout");
    expect(document.querySelector('[data-item="/about"] [data-tag]')!.textContent).toBe("3 things to replace");
  });

  it("moves a page with its buttons, past links that are not listed, says so, and keeps focus on the button", () => {
    const onMenuChange = vi.fn();
    const props = { rows, onMenuChange, githubOn: true, liveKnown: true };
    const { rerender } = render(<PagesPanel {...props} menu={menu} />);
    fireEvent.click(move("Contact", "up"));
    expect(hrefs(onMenuChange.mock.calls[0]!)).toEqual(["/", "https://example.com", "/contact", "/about"]);
    expect(screen.getByText(/Moved Contact up\. Position 1 of 2 in the list\./)).toBeTruthy();
    rerender(<PagesPanel {...props} menu={onMenuChange.mock.calls[0]![0]} />);
    expect(names("In your site’s menu")).toEqual(["Contact", "About"]);
    expect(document.activeElement).toBe(move("Contact", "up"));
  });

  it("says so when a menu change can't be saved to the site, and Try again saves it again", async () => {
    const onMenuChange = vi.fn().mockResolvedValueOnce("The menu change wasn't saved to your site: offline.").mockResolvedValueOnce(null);
    render(<PagesPanel rows={rows} menu={menu} onMenuChange={onMenuChange} githubOn liveKnown />);
    fireEvent.click(move("Contact", "up"));
    expect((await screen.findByRole("alert")).textContent).toContain("wasn't saved to your site");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(onMenuChange).toHaveBeenCalledTimes(2);
    expect(onMenuChange.mock.calls[1]![0]).toEqual(onMenuChange.mock.calls[0]![0]);
  });

  it("says when a page is already at the end instead of doing nothing", () => {
    const onMenuChange = show();
    expect(move("About", "up").getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(move("About", "up"));
    expect(onMenuChange).not.toHaveBeenCalled();
    expect(screen.getByText("About is already first in the list.")).toBeTruthy();
  });

  it("has Add to menu and Take out of menu in each page's menu", () => {
    const onMenuChange = show();
    {
      const menu = opened("Contact");
      act(() => within(menu).getByRole("button", { name: "Take out of menu" }).click());
    }
    expect(hrefs(onMenuChange.mock.calls[0]!)).toEqual(["/", "https://example.com", "/about"]);
    {
      const menu = opened("Thank you");
      act(() => within(menu).getByRole("button", { name: "Add to menu" }).click());
    }
    expect(onMenuChange.mock.calls[1]![0].at(-1)).toEqual({ label: "Thank you", href: "/thanks" });
  });

  it("says why a page can't be added when the menu is full", () => {
    const full = Array.from({ length: 8 }, (_, i) => link(`/p${i}`));
    const onMenuChange = show({ menu: full });
    {
      const menu = opened("Thank you");
      act(() => within(menu).getByRole("button", { name: "Add to menu" }).click());
    }
    expect(onMenuChange).not.toHaveBeenCalled();
    expect(screen.getByText(/The menu is full\./)).toBeTruthy();
  });

  it("reorders by dragging a row onto another, and adds or removes by dragging between groups", () => {
    const onMenuChange = show();
    const item = (path: string) => document.querySelector(`[data-item="${path}"]`)!;
    const dragOnto = (from: string, to: Element) => {
      fireEvent.dragStart(item(from).querySelector("[data-row]")!);
      fireEvent.dragOver(to);
      fireEvent.drop(to);
    };
    dragOnto("/contact", item("/about"));
    expect(onMenuChange.mock.calls[0]![0].map((l: MenuLink) => l.href)).toEqual(["/", "https://example.com", "/contact", "/about"]);
    dragOnto("/thanks", group("In your site’s menu").querySelector("ul")!);
    expect(onMenuChange.mock.calls[1]![0].at(-1).href).toBe("/thanks");
    dragOnto("/about", group("Not in the menu").querySelector("ul")!);
    expect(onMenuChange.mock.calls[2]![0].map((l: MenuLink) => l.href)).toEqual(["/", "https://example.com", "/contact"]);
  });

  it("keeps drag out of a panel that can't save the menu", () => {
    show({ onMenuChange: undefined });
    expect(document.querySelector("[data-row][draggable='true']")).toBeNull();
    expect(screen.queryByRole("button", { name: /^Move / })).toBeNull();
  });

  it("puts a page's settings behind its menu: a link to the page with settings open", () => {
    show();
    expect(within(opened("Contact")).getByRole("link", { name: "Page settings" }).getAttribute("href")).toBe(settingsHref("/contact"));
  });

  it("offers Duplicate and announces it", async () => {
    const onDuplicate = vi.fn(async () => null);
    show({ onDuplicate });
    const menu = opened("About");
    await act(async () => within(menu).getByRole("button", { name: "Duplicate" }).click());
    expect(onDuplicate).toHaveBeenCalledWith(expect.objectContaining({ path: "/about" }));
    expect(screen.getByText(/Made a copy of “About”/)).toBeTruthy();
  });

  it("moves the keyboard into a menu when it opens", async () => {
    show();
    const menu = opened("About");
    await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));
  });

  it("closes a menu with Escape and puts focus back on its button", async () => {
    show();
    pick("About");
    const button = moreButton("About");
    button.focus();
    act(() => button.click());
    await waitFor(() => expect(screen.getByRole("dialog", { name: "About" }).contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(screen.getByRole("dialog", { name: "About" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "About" })).toBeNull();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    await waitFor(() => expect(document.activeElement).toBe(button));
  });

  it("escapes page titles", () => {
    show({ rows: [row("/x", "<img src=x onerror=alert(1)>")], menu: [] });
    expect(document.querySelector("[data-item] img, h2 img")).toBeNull();
    expect(screen.getAllByText("<img src=x onerror=alert(1)>")[0]).toBeTruthy();
  });

  it("uses only the app's colour tokens", () => {
    const css = readFileSync("apps/admin/src/pages-panel/pages-panel.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
  });
});

describe("pages-panel: Page settings for another page", () => {
  it("opens that page in the editor, with the settings link still a normal edit address", () => {
    expect(parseRoute(settingsHref("/about"))).toEqual({ name: "edit", path: "/about" });
    expect(settingsHref("/about")).toBe("#/edit?path=%2Fabout&settings=1");
  });
});
