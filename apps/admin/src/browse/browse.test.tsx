// @vitest-environment happy-dom
/** F151: the list beside the chosen page: what is chosen, and one at a time on a narrow screen with the browser's Back. */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PagesPanel } from "../pages-panel/PagesPanel";
import type { PageRow } from "../pages/store";
import { choose, forgetChosen } from "./browse";
import { openMore, pick, pickButton } from "./testing";

const row = (path: string, title: string, over: Partial<PageRow> = {}): PageRow => ({ path, title, lastEdited: null, localChanges: false, inRepo: true, ...over });
const rows = [row("/", "Home"), row("/about", "About"), row("/contact", "Contact", { placeholders: 2 })];
const menu = [{ label: "About", href: "/about" }, { label: "Contact", href: "/contact" }];
const show = (over: Partial<React.ComponentProps<typeof PagesPanel>> = {}) => render(<PagesPanel rows={rows} menu={menu} onMenuChange={vi.fn()} githubOn liveKnown {...over} />);
const detail = () => document.querySelector<HTMLElement>("[data-detail]")!;
const list = () => screen.getByRole("region", { name: /all pages/i });

afterEach(() => {
  cleanup();
  forgetChosen();
  vi.unstubAllGlobals();
  history.replaceState(null, "");
});

describe("browse: on a wide screen", () => {
  it("starts on the first, shows the chosen one's facts, and marks its row", () => {
    show();
    expect(detail().dataset.detail).toBe("/");
    pick("Contact");
    expect(detail().dataset.detail).toBe("/contact");
    expect(pickButton("/contact").getAttribute("aria-current")).toBe("true");
    expect(pickButton("/").getAttribute("aria-current")).toBeNull();
    expect(within(detail()).getByText("2 of 2")).toBeTruthy();
    expect(within(detail()).getByText("2 things to replace")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Edit page: Contact" }).getAttribute("href")).toBe("#/edit?path=%2Fcontact");
  });

  it("remembers the choice, and what was opened in the editor from elsewhere", () => {
    const first = show();
    pick("About");
    first.unmount();
    show();
    expect(detail().dataset.detail).toBe("/about");
    cleanup();
    choose("page", "/contact");
    show();
    expect(detail().dataset.detail).toBe("/contact");
    cleanup();
    choose("page", "/deleted");
    show();
    expect(detail().dataset.detail).toBe("/");
  });

  it("opens the editor with a double click on the row", () => {
    show();
    fireEvent.doubleClick(pickButton("/about"));
    expect(location.hash).toBe("#/edit?path=%2Fabout");
  });

  it("chooses the new address after a rename", async () => {
    show({ onRename: vi.fn(async () => null), onDelete: vi.fn(async () => null) });
    const more = openMore("About");
    act(() => within(more).getByRole("button", { name: "Change address" }).click());
    const dialog = screen.getByRole("dialog", { name: /New address/ });
    fireEvent.change(within(dialog).getByLabelText("New address"), { target: { value: "team" } });
    await act(async () => within(dialog).getByRole("button", { name: "Change address" }).click());
    cleanup();
    show({ rows: [rows[0]!, row("/team", "About"), rows[2]!] });
    expect(detail().dataset.detail).toBe("/team");
  });
});

describe("browse: on a narrow screen", () => {
  beforeEach(() => vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("max-width"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })));
  const listHidden = () => list().className.split(" ").includes("hidden");

  it("shows the list, then the chosen page with the focus on its name", async () => {
    show();
    expect(listHidden()).toBe(false);
    pick("About");
    expect(listHidden()).toBe(true);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "About" })));
    expect((screen.getByRole("radio", { name: "Phone" }) as HTMLInputElement).getAttribute("aria-checked")).toBe("true");
  });

  it("goes back to the list, and to the row, with the browser's Back", async () => {
    show();
    pick("About");
    act(() => {
      history.replaceState(null, "");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(listHidden()).toBe(false);
    await waitFor(() => expect(document.activeElement).toBe(pickButton("/about")));
  });

  it("“All pages” uses that same Back, so there is no extra step in the history", () => {
    const back = vi.spyOn(history, "back").mockImplementation(() => {});
    show();
    pick("About");
    act(() => screen.getByRole("button", { name: "All pages" }).click());
    expect(back).toHaveBeenCalledTimes(1);
  });
});
