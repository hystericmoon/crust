// @vitest-environment happy-dom
import { defaultTokens, makeThemePack, migrateChrome, type Page, type Site, type SiteChrome, type SiteTokens } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { readLocalLayouts } from "../layouts/mine";
import { openDesign, saveStatus } from "../design/harness.test-helper";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

function setup() {
  const settings = openDesign("theme-pack", { pages: [{ path: "/", title: "Home" }] });
  return () => ({ tokens: settings.tokens(), chrome: settings.chrome() });
}

async function choose(content: string) {
  const input = screen.getByLabelText("Choose a .crust file") as HTMLInputElement;
  const file = new File([content], "look.crust", { type: "application/json" });
  await act(async () => {
    fireEvent.change(input, { target: { files: [file] } });
    await new Promise((r) => setTimeout(r, 0));
  });
}

const otherLook = { ...defaultTokens, colors: { ...defaultTokens.colors, primary: "#0F766E" } };
const goodPack = () =>
  JSON.stringify(
    makeThemePack(
      "Forest look",
      { tokens: true, chrome: true, layouts: true },
      {
        tokens: otherLook,
        chrome: { header: { style: "dark", sticky: true }, footer: { style: "dark" } },
        layouts: [{ name: "FAQ", kind: "section", content: [{ type: "Accordion", props: { id: "a", items: [{ question: "Q?", answer: "A." }], firstOpen: "no", oneAtATime: "no" } }] }],
      },
    ),
  );

describe("theme pack: Design", () => {
  it("downloads this site's look as a .crust file", () => {
    setup();
    const blobs: Blob[] = [];
    URL.createObjectURL = vi.fn((b: Blob) => {
      blobs.push(b);
      return "blob:x";
    }) as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn();
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    act(() => fireEvent.change(screen.getByLabelText("Theme name"), { target: { value: "Haho Studio" } }));
    act(() => fireEvent.click(screen.getByRole("button", { name: "Download theme pack" })));
    expect(clicked).toHaveBeenCalled();
    expect(blobs).toHaveLength(1);
    expect(screen.getByText(/Downloaded haho-studio\.crust/)).toBeTruthy();
    // "My layouts" can't be ticked with none saved.
    expect((screen.getByLabelText("My layouts (none saved yet)") as HTMLInputElement).disabled).toBe(true);
  });

  it("refuses a bad file, says why, and changes nothing", async () => {
    const latest = setup();
    await choose(JSON.stringify({ ...JSON.parse(goodPack()), version: 9 }));
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Nothing was changed. This file can't be used:");
    expect(alert.textContent).toContain("newer Crust");
    expect(latest().tokens).toBe(defaultTokens);
    expect(screen.queryByRole("button", { name: "Use this theme" })).toBeNull();
  });

  it("leaves out a style that's hard to read, and offers the rest", async () => {
    const latest = setup();
    const pale = JSON.parse(goodPack());
    pale.tokens.colors.text = "#dddddd";
    await choose(JSON.stringify(pale));
    expect(screen.getByRole("alert").textContent).toContain("The style was left out because it's hard to read:");
    const card = screen.getByRole("region", { name: "Previewing “Forest look”" });
    expect(within(card).queryByLabelText(/^Style:/)).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Use this theme" })));
    expect(latest().tokens).toBe(defaultTokens);
    expect(readLocalLayouts().map((l) => l.name)).toEqual(["FAQ"]);
  });

  it("shows the pack in the page beside it, only while it is ticked and not used (F145)", async () => {
    setup();
    const html = () => document.querySelector<HTMLIFrameElement>(".st-preview iframe")!.srcdoc;
    await choose(goodPack());
    await waitFor(() => expect(html()).toMatch(/#0f766e/i));
    expect(html()).toContain('class="cr-site-header cr-style-dark');
    expect(screen.getByText("Theme pack, not used yet")).toBeTruthy();
    const card = screen.getByRole("region", { name: "Previewing “Forest look”" });
    act(() => void fireEvent.click(within(card).getByLabelText(/^Style:/)));
    await waitFor(() => expect(html()).not.toMatch(/#0f766e/i));
    act(() => void fireEvent.click(screen.getByRole("button", { name: "Cancel" })));
    await waitFor(() => expect(html()).not.toContain('class="cr-site-header cr-style-dark'));
    expect(screen.getByText("Preview, not live yet")).toBeTruthy();
  });

  it("previews a good pack first, and Cancel leaves everything as it was", async () => {
    const latest = setup();
    await choose(goodPack());
    expect(screen.getByRole("heading", { name: "Previewing “Forest look”" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Its colours" }).textContent).toContain("Primary #0F766E");
    expect(latest().tokens).toBe(defaultTokens);
    act(() => fireEvent.click(screen.getByRole("button", { name: "Cancel" })));
    expect(screen.getByText("“Forest look” wasn't used. Nothing changed.")).toBeTruthy();
  });

  it("uses the ticked parts: style and header look into the draft (unsaved), layouts into My layouts", async () => {
    const latest = setup();
    await choose(goodPack());
    act(() => fireEvent.click(screen.getByLabelText(/^Header and footer look: Dark header/)));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Use this theme" })));
    expect(latest().tokens.colors.primary).toBe("#0F766E");
    expect(latest().chrome.header.style).toBe("background");
    expect(saveStatus()).toBe("Unsaved changes");
    expect(readLocalLayouts().map((l) => l.name)).toEqual(["FAQ"]);
    expect(screen.getByText(/Used “Forest look”\. The style is in place: Save to keep it, or Discard to undo it\. Added 1 layout to My layouts\./)).toBeTruthy();
  });

  it("adds layouts beside yours without replacing them", async () => {
    setup();
    await choose(goodPack());
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Use this theme" })));
    await choose(goodPack());
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Use this theme" })));
    expect(readLocalLayouts().map((l) => l.name).sort()).toEqual(["FAQ", "FAQ (2)"]);
  });
});
