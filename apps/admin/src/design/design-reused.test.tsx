// @vitest-environment happy-dom
/** F145: Design, part two: special pages, shared sections and templates, each with its own drawing in the preview. */
import { currentDesign, defaultTokens, type LinkedSectionFile, type Post, type Site } from "@crust/blocks";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseRoute } from "../App";
import { resetDesignsStore } from "../designs/store";
import { timeline } from "../undo/timeline";
import { drawDesign, drawSection } from "./drawings";
import { openDesign, settle, testSite } from "./harness.test-helper";
import { usedOn } from "./reused";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 })));
  resetDesignsStore();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  timeline.clear();
  localStorage.clear();
  location.hash = "";
});

const heading = (text: string) => ({ type: "Heading", props: { id: `h-${text}`, text, level: "h2", align: "left" } });
const shared: LinkedSectionFile[] = [
  { id: "cta", name: "Call to action", savedAt: "", content: [heading("Book a visit")] as never },
  { id: "quotes", name: "Client quotes", savedAt: "", content: [heading("What clients say")] as never },
];
const keepShared = () => localStorage.setItem("crust:sections", JSON.stringify(shared));
const frame = () => document.querySelector<HTMLIFrameElement>(".st-preview iframe");
const shownPage = () => (screen.getByLabelText("Show in the preview") as HTMLSelectElement).selectedOptions[0]!.textContent;

describe("design: special pages", () => {
  it("lists the three, says which look each has now, and opens its editor", async () => {
    resetDesignsStore({ status: "ready", designs: { blog: { kind: "blog", savedAt: "", content: currentDesign("blog") } } });
    openDesign("special-pages");
    await settle();
    const rows = [...document.querySelectorAll<HTMLAnchorElement>(".ds-items a")];
    expect(rows.map((a) => a.getAttribute("href"))).toEqual(["#/design?kind=post", "#/design?kind=blog", "#/design?kind=notFound"]);
    expect(rows.map((a) => /Now: ([^.]*)Edit/.exec(a.textContent!)![1])).toEqual(["Built-in look", "Your design", "Built-in look"]);
  });

  it("shows the one the keyboard is on in the preview, and the page you had once you leave", async () => {
    const { go } = openDesign("special-pages");
    await waitFor(() => expect(frame()?.title).toBe("Preview: Post page"));
    fireEvent.focus(screen.getByRole("link", { name: /^Page not found/ }));
    await waitFor(() => expect(frame()?.title).toBe("Preview: Page not found"));
    expect(frame()!.srcdoc).toContain("no page at this address");
    expect(screen.getByRole("link", { name: "Edit this design" }).getAttribute("href")).toBe("#/design?kind=notFound");
    await go();
    await waitFor(() => expect(shownPage()).toBe("Home"));
    expect(frame()!.title).toBe("Preview: Home");
  });

  it("comes back from an editor to the line it came from", async () => {
    openDesign("special-pages", {}, "special-blog");
    await settle();
    expect(document.activeElement?.id).toBe("special-blog");
  });
});

describe("design: shared sections", () => {
  it("lists each with where it is used, and shows it alone in the preview", async () => {
    keepShared();
    openDesign("shared");
    await waitFor(() => expect(frame()?.title).toBe("Preview: Call to action"));
    const link = screen.getByRole("link", { name: /^Client quotes/ });
    expect(link.textContent).toContain("Not on any page yet");
    fireEvent.focus(link);
    await waitFor(() => expect(frame()!.srcdoc).toContain("What clients say"));
    expect(frame()!.srcdoc).not.toContain("Book a visit");
    expect(link.className).toContain("is-shown");
  });

  it("its editor comes back to its line, once the sections have loaded", async () => {
    keepShared();
    openDesign("shared", {}, "shared-quotes");
    await settle();
    expect(document.activeElement?.id).toBe("shared-quotes");
    const route = parseRoute(document.activeElement!.getAttribute("href")!);
    expect(route).toEqual({ name: "section", id: "quotes", from: "#/design?part=shared&field=shared-quotes" });
  });

  it("without any, says how to make one and keeps a page in the preview", async () => {
    openDesign("shared");
    await settle();
    expect(screen.getByText("No shared sections yet.")).toBeTruthy();
    expect(screen.getByText(/press “Make linked”/)).toBeTruthy();
    expect(frame()!.title).toBe("Preview: Home");
  });

  it("names up to four places, then counts", () => {
    const at = (...names: string[]) => names.map((title) => ({ title, path: `/${title}` }));
    expect(usedOn([])).toBe("Not on any page yet");
    expect(usedOn(at("Home"))).toBe("On Home");
    expect(usedOn(at("Home", "Work", "Services"))).toBe("On Home, Work and Services");
    expect(usedOn(at("A", "B", "C", "D", "E"))).toBe("On A, B, C and 2 more");
  });
});

describe("design: templates", () => {
  it("leads to the templates, and saves this site as one", async () => {
    openDesign("templates");
    await settle();
    expect(screen.getByRole("link", { name: "See the templates" }).getAttribute("href")).toBe("#/templates");
    const save = screen.getByRole("button", { name: "Save this site as a template" });
    expect(save.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(save);
    expect(within(document.getElementById("design-save-template-body")!).getByLabelText("Template name")).toBeTruthy();
  });
});

describe("design: the drawings", () => {
  const site: Site = { ...testSite, tokens: defaultTokens };
  const post: Post = { slug: "hello", title: "Hello there", description: "First", date: "2026-11-02", cover: "", coverAlt: "", puck: { root: { props: {} }, content: [heading("Inside the post")] as never } };
  const posts = { blog: { title: "News", intro: "" }, newest: post, posts: [post] };

  it("draws the post with its own blocks and the blog with its posts, designed or not", () => {
    for (const designs of [{}, { post: { kind: "post" as const, savedAt: "", content: currentDesign("post") }, blog: { kind: "blog" as const, savedAt: "", content: currentDesign("blog") } }]) {
      expect(drawDesign("post", designs, posts)(site, [])).toContain("Inside the post");
      expect(drawDesign("blog", designs, posts)(site, [])).toContain("Hello there");
    }
  });

  it("still draws when a design uses a shared section that is gone", () => {
    const content = [...currentDesign("post"), { type: "LinkedSection", props: { id: "l", section: "gone" } }];
    expect(drawDesign("post", { post: { kind: "post", savedAt: "", content } }, posts)(site, [])).toContain("Hello there");
  });

  it("draws a shared section with the site's header and footer hidden", () => {
    const html = drawSection(shared[0]!)(site, []);
    expect(html).toContain("Book a visit");
    expect(html).toContain(".cr-site-header,.cr-site-footer{display:none!important}");
  });
});

it("the new rows are in the builder's accessibility scan", () => {
  const scan = readFileSync("scripts/check-builder-a11y.mjs", "utf8");
  for (const part of ["special-pages", "shared", "templates", "theme-pack"]) expect(scan).toContain(`part=${part}`);
});
