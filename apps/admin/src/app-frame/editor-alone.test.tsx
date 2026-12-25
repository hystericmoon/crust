// @vitest-environment happy-dom
/** F146: the editor is for one page: no site menu, Back to where you came from, and Help in its toolbar. */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { EditorHelp } from "./EditorHelp";
import { cameFrom, isEditorHash, noteRoom, placeName, roomOf } from "./came-from";

vi.mock("../api-client", async (orig) => ({
  ...(await orig<typeof import("../api-client")>()),
  getStatus: async () => ({ ok: false, notConfigured: true, error: "Not switched on yet." }),
}));
// It reads the editor's state; page-first.test.tsx opens it from Help in the real editor.
vi.mock("../page-first/PageFirst", async (orig) => ({ ...(await orig<typeof import("../page-first/PageFirst")>()), NextStepsLink: () => null }));
vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  location.hash = "";
});

const PAGE = "#/edit?path=%2Fabout";
const POST = "#/post?slug=hello";

describe("F146: which screens stand alone", () => {
  it("the page, post, section and page design editors do; rooms and old addresses don't", () => {
    for (const hash of [PAGE, POST, "#/section?id=abc", "#/design?kind=blog"]) expect(isEditorHash(hash), hash).toBe(true);
    for (const hash of ["", "#/", "#/posts", "#/media", "#/design", "#/design?part=fonts", "#/settings", "#/edit", "#/edit?path=%2F&place=blog"])
      expect(isEditorHash(hash), hash).toBe(false);
  });
});

describe("F146: Back", () => {
  it("goes to the room you came from, on the same row in Design and Settings", () => {
    for (const [room, href, label] of [
      ["#/", "#/", "Dashboard"],
      ["#/pages", "#/pages", "Pages"],
      ["#/posts", "#/posts", "Posts"],
      ["#/media", "#/media", "Photos"],
      ["#/design?part=special-pages", "#/design?part=special-pages", "Design"],
      ["#/settings?group=address", "#/settings?group=address", "Settings"],
    ] as const) {
      noteRoom(room);
      expect(cameFrom(PAGE), room).toEqual({ href, label });
    }
  });

  it("remembers the room while you go from page to page", () => {
    noteRoom("#/design?part=colours");
    noteRoom(PAGE);
    noteRoom("#/edit?path=%2F");
    expect(cameFrom("#/edit?path=%2F").label).toBe("Design");
  });

  it("with nothing remembered, a page goes back to Pages and a post to Posts", () => {
    expect(cameFrom(PAGE)).toEqual({ href: "#/pages", label: "Pages" });
    expect(cameFrom(POST)).toEqual({ href: "#/posts", label: "Posts" });
    noteRoom("#/design");
    noteRoom("#/sites"); // another site may open next
    expect(roomOf("#/sites")).toBeNull();
    expect(cameFrom(PAGE).label).toBe("Pages");
  });

  it("only ever leads to a screen of this app, under its real name", () => {
    for (const kept of ['{"href":"https://evil.example","label":"Pages"}', '{"href":"javascript:alert(1)","label":"x"}', "not json", "5", '{"href":"#/edit?path=%2F","label":"x"}']) {
      sessionStorage.setItem("crust:came-from", kept);
      expect(cameFrom(PAGE), kept).toEqual({ href: "#/pages", label: "Pages" });
    }
    sessionStorage.setItem("crust:came-from", '{"href":"#/posts","label":"Wrong"}');
    expect(cameFrom(PAGE).label).toBe("Posts");
  });

  it("is named for an editor that knows its own way back", () => {
    expect([placeName(PAGE), placeName(POST), placeName("#/design?part=shared")]).toEqual(["Page", "Post", "Design"]);
  });

  it("from Posts into a page and back: no menu in the editor, then the menu, with focus on the room's heading", async () => {
    location.hash = "#/posts";
    render(<App />);
    await screen.findByRole("heading", { level: 1, name: /Posts$/ }, { timeout: 5000 });
    const go = (hash: string) =>
      act(() => {
        location.hash = hash;
        window.dispatchEvent(new HashChangeEvent("hashchange"));
      });
    go("#/edit?path=%2F");
    const back = await screen.findByRole("link", { name: "Back to Posts" }, { timeout: 5000 });
    expect(back.textContent).toBe("Posts");
    expect(screen.queryByRole("navigation", { name: "Site" })).toBeNull();
    fireEvent.click(back);
    go(back.getAttribute("href")!);
    const heading = await screen.findByRole("heading", { level: 1, name: /Posts$/ }, { timeout: 5000 });
    await waitFor(() => expect(document.activeElement).toBe(heading));
    expect(screen.getByRole("navigation", { name: "Site" })).toBeTruthy();
  }, 20_000);
});

describe("F146: Help in the editor's toolbar", () => {
  const button = () => screen.getByRole("button", { name: "Help" });

  it("holds the keyboard shortcuts, and quick edit where the page has one", () => {
    render(<EditorHelp quickEdit="#/edit?path=%2F&mode=quick" />);
    expect(button().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("button", { name: "Keyboard shortcuts" })).toBeNull();
    fireEvent.click(button());
    expect(button().getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: "Keyboard shortcuts" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /^Quick edit/ }).getAttribute("href")).toBe("#/edit?path=%2F&mode=quick");
    cleanup();
    render(<EditorHelp />);
    fireEvent.click(button());
    expect(screen.queryByRole("link", { name: /^Quick edit/ })).toBeNull();
  });

  it("closes on Escape with the focus back on its button, and on a press elsewhere", () => {
    render(<EditorHelp />);
    fireEvent.click(button());
    const item = screen.getByRole("button", { name: "Keyboard shortcuts" });
    item.focus();
    fireEvent.keyDown(item, { key: "Escape" });
    expect(button().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button());
    fireEvent.click(button());
    fireEvent.pointerDown(document.body);
    expect(button().getAttribute("aria-expanded")).toBe("false");
  });
});
