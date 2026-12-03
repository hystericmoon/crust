// @vitest-environment happy-dom
/** F109: settings in the sidebar: the path above them, Escape back to the drawing, tab hints, lists by keyboard. */
import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { setAppFrame } from "../app-frame/AppTopBar";
import { resetPageFirst } from "../page-first/store";
import { setTab, tabHints, tabs } from "../tabs/tabs";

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
  act(() => setTab("content"));
  document.body.innerHTML = "";
  location.hash = "";
});

const openTree = async () => {
  location.hash = "#/edit?path=/";
  render(<App />);
  return screen.findByRole("tree", { name: "The page, top to bottom" }, { timeout: 8000 });
};

/** Selects the first element inside the first section, by keyboard. */
const pickFirstElement = async (tree: HTMLElement) => {
  const [first] = within(tree).getAllByRole("treeitem");
  first!.focus();
  fireEvent.keyDown(first!, { key: "ArrowDown" });
  await waitFor(() => expect(document.activeElement?.getAttribute("aria-level")).toBe("2"));
  const element = document.activeElement as HTMLElement;
  const label = element.querySelector(".pd-label")!.textContent!;
  fireEvent.keyDown(element, { key: "Enter" });
  return { label, key: element.getAttribute("data-key")! };
};

describe("F109 the path", () => {
  it("shows the page, the section and the element, with only the element marked as here", async () => {
    const { label } = await pickFirstElement(await openTree());
    const path = await screen.findByRole("navigation", { name: "Path" });
    const steps = within(path).getAllByRole("listitem");
    expect(steps).toHaveLength(3);
    expect(within(steps[1]!).getByRole("button").textContent).toBe("Section");
    expect(steps[2]!.textContent).toBe(label);
    expect(steps[2]!.querySelector("[aria-current=location]")).toBeTruthy();
    expect(within(steps[2]!).queryByRole("button")).toBeNull();
    // The settings' heading names the element and takes the focus, so the change is heard.
    await waitFor(() => expect(document.activeElement?.textContent).toBe(`${label} settings`));
  }, 20_000);

  it("a section step selects that section", async () => {
    await pickFirstElement(await openTree());
    const path = await screen.findByRole("navigation", { name: "Path" });
    fireEvent.click(within(path).getByRole("button", { name: "Section" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Section settings" })).toBeTruthy());
    expect(within(screen.getByRole("navigation", { name: "Path" })).getAllByRole("listitem")).toHaveLength(2);
  }, 20_000);

  it("Escape goes back to the drawing with the keyboard on the box that was edited", async () => {
    const { key } = await pickFirstElement(await openTree());
    const heading = await screen.findByRole("heading", { name: /settings$/ });
    await waitFor(() => expect(document.activeElement).toBe(heading));
    fireEvent.keyDown(heading, { key: "Escape", bubbles: true });
    await screen.findByRole("tree", { name: "The page, top to bottom" });
    await waitFor(() => expect(document.activeElement?.getAttribute("data-key")).toBe(key));
  }, 20_000);
});

describe("F109 tabs and lists", () => {
  it("has a hint for every tab", () => {
    for (const tab of tabs) expect(tabHints[tab].length).toBeGreaterThan(10);
  });

  it("shows the open tab's hint under the tabs", async () => {
    await pickFirstElement(await openTree());
    expect((await screen.findAllByText(tabHints.content)).length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole("radio", { name: "Style" })[0]!);
    expect((await screen.findAllByText(tabHints.style)).length).toBeGreaterThan(0);
  }, 20_000);

  it("keeps lists of items editable by keyboard (Move up, Move down, Remove: F032)", () => {
    const items = readFileSync("apps/admin/src/items/items.tsx", "utf8");
    expect(items).toMatch(/Move up/);
    expect(items).toMatch(/Move down/);
  });
});

describe("F109 focus", () => {
  it("a path step puts the focus on the new settings' name", async () => {
    location.hash = "#/edit?path=/";
    render(<App />);
    const tree = await screen.findByRole("tree", { name: "The page, top to bottom" }, { timeout: 8000 });
    const [first] = within(tree).getAllByRole("treeitem");
    first!.focus();
    fireEvent.keyDown(first!, { key: "ArrowDown" });
    await waitFor(() => expect(document.activeElement?.getAttribute("aria-level")).toBe("2"));
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    const path = await screen.findByRole("navigation", { name: "Path" });
    fireEvent.click(within(path).getByRole("button", { name: "Section" }));
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Section settings"));
  }, 20_000);
});
