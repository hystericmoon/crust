// @vitest-environment happy-dom
import { config, readTemplate, type Page } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { TemplateLoader } from "../templates/collect";
import { openDesign } from "../design/harness.test-helper";

const home: Page = { path: "/", title: "Home", description: "Hi", puck: { root: { props: {} }, content: [{ type: "Heading", props: { id: "h", text: "Studio", level: "h1", align: "left" } }] } };

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const loader = (pages: Page[]): TemplateLoader => ({
  pages: async () => pages,
  sections: async () => [],
  blog: async () => ({ blog: { title: "News", intro: "" }, posts: [] }),
  media: async () => [],
  photo: async () => null,
});

function setup(pages: Page[] = [home], githubOn = true) {
  const download = vi.fn();
  // The group reads its download function from the anchor trick; capture it through URL.createObjectURL.
  const blobs: Blob[] = [];
  URL.createObjectURL = vi.fn((b: Blob) => {
    blobs.push(b);
    return "blob:x";
  }) as typeof URL.createObjectURL;
  URL.revokeObjectURL = vi.fn();
  openDesign("save-template", { templateLoader: loader(pages), githubOn });
  return { download, blobs };
}

/** What the open form says; the save bar has its own message. */
const message = () => document.querySelector(".sp-row-body:not([hidden]) [role=status]")!.textContent;

describe("template-file: Design → Templates → Save as template (F045)", () => {
  it("has a heading, a named field for the name and description, and one button", () => {
    setup();
    expect(screen.getByRole("heading", { level: 3, name: "Save this site as a template" })).toBeTruthy();
    expect((screen.getByLabelText("Template name") as HTMLInputElement).value).toBe("Test");
    expect(screen.getByLabelText(/Description/)).toBeTruthy();
    expect(screen.getByText(/300 characters left/)).toBeTruthy();
    expect(screen.queryByText(/sample site that comes with the builder/)).toBeNull();
  });

  it("downloads a file cRust can read back, and says what's in it", async () => {
    const { blobs } = setup();
    act(() => fireEvent.change(screen.getByLabelText(/Description/), { target: { value: "For studios." } }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save as template" })));
    expect(blobs).toHaveLength(1);
    const check = readTemplate(await blobs[0]!.text(), config.components);
    expect(check.problems).toEqual([]);
    expect(check.template).toMatchObject({ name: "Test", description: "For studios.", pages: [{ path: "/", title: "Home" }] });
    expect(message()).toMatch(/^Saved test\.crust \(\d+ KB\)\. It's in your Downloads folder\.$/);
    expect(screen.getByRole("heading", { level: 4, name: "In the template" })).toBeTruthy();
    expect(screen.getByText("1 page: Home")).toBeTruthy();
  });

  it("explains why a site can't be a template yet, and downloads nothing", async () => {
    const { blobs } = setup([{ ...home, path: "/about", title: "About" }]);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Save as template" })));
    expect(blobs).toHaveLength(0);
    expect(message()).toBe("Not saved. This site can't be a template yet:");
    expect(screen.getByText("The template needs a Home page (address /).")).toBeTruthy();
  });

  it("says when a preview link uses the sample site", () => {
    setup([home], false);
    expect(screen.getByText(/sample site that comes with the builder/)).toBeTruthy();
  });
});
