// @vitest-environment happy-dom
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { forgetChosen } from "../browse/browse";
import { openMore } from "../browse/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PageList } from "./PageList";
import type { PageRow } from "./store";

afterEach(() => {
  cleanup();
  forgetChosen();
});

const row = (over: Partial<PageRow>): PageRow => ({ path: "/about", title: "About", lastEdited: null, localChanges: false, inRepo: true, ...over });
const rows = [row({ path: "/", title: "Home", localChanges: true }), row({}), row({ path: "/draft", title: "Draft idea", inRepo: false, localChanges: true })];
const openMenu = openMore;
const tick = () => act(() => new Promise((ok) => setTimeout(ok, 0)));

describe("save-draft: page list", () => {
  it("offers Save only on pages with a browser draft, Home included", () => {
    render(<PageList siteName="Demo" rows={rows} sourceNote="" githubOn onCreate={() => {}} onRename={vi.fn()} onDelete={vi.fn()} onSaveDraft={vi.fn()} />);
    openMenu("Home");
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
    openMenu("About");
    expect(within(screen.getByRole("dialog", { name: "About" })).queryByRole("button", { name: "Save" })).toBeNull();
    openMenu("Draft idea");
    expect(within(screen.getByRole("dialog", { name: "Draft idea" })).getByRole("button", { name: "Save" })).toBeTruthy();
  });

  it("isn't offered before saving to GitHub is switched on", () => {
    render(<PageList siteName="Demo" rows={rows} sourceNote="" onCreate={() => {}} onRename={vi.fn()} onDelete={vi.fn()} onSaveDraft={vi.fn()} />);
    expect(screen.queryByRole("button", { name: /Save/ })).toBeNull();
  });

  it("saves, then announces it and moves focus to the screen's heading", async () => {
    const onSaveDraft = vi.fn(async () => null);
    render(<PageList siteName="Demo" rows={rows} sourceNote="" githubOn onCreate={() => {}} onSaveDraft={onSaveDraft} />);
    openMenu("Home");
    await act(async () => screen.getByRole("button", { name: "Save" }).click());
    await tick();
    expect(onSaveDraft).toHaveBeenCalledWith(expect.objectContaining({ path: "/" }));
    expect(screen.getByText("Saved “Home”. Visitors see it after you publish.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("shows the reason when saving fails", async () => {
    const onSaveDraft = vi.fn(async () => "Not saved: The page needs a title. The draft is still kept in this browser.");
    render(<PageList siteName="Demo" rows={rows} sourceNote="" githubOn onCreate={() => {}} onSaveDraft={onSaveDraft} />);
    openMenu("Draft idea");
    await act(async () => screen.getByRole("button", { name: "Save" }).click());
    expect(screen.getByRole("alert").textContent).toBe("Not saved: The page needs a title. The draft is still kept in this browser.");
  });
});
