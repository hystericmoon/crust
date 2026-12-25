// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { config, newPost, type Components } from "@crust/blocks";
import type { Config } from "@puckeditor/core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { forgetChosen } from "../browse/browse";
import { moreButton, pick, pickButton, rowNames } from "../browse/testing";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseRoute } from "../App";
import { BlogContext, withPostEditing } from "./editing";
import { checkNewPost, PostList } from "./PostList";
import { fromPuckData, getLocalPost, mergePostRows, saveLocalPost, toPuckData } from "./store";

const api = vi.hoisted(() => ({ listPosts: vi.fn(), savePost: vi.fn(), deletePost: vi.fn(), saveBlog: vi.fn(), getPost: vi.fn(), getChanges: vi.fn() }));
vi.mock("../api-client", async (orig) => ({ ...(await orig<typeof import("../api-client")>()), ...api }));

const summary = (slug: string, title: string, date: string) => ({ slug, title, date, description: "", cover: "", coverAlt: "" });

beforeEach(() => {
  Object.values(api).forEach((f) => f.mockReset());
  api.getChanges.mockResolvedValue({ ok: false, error: "" });
  localStorage.clear();
  location.hash = "#/posts";
});
afterEach(() => {
  cleanup();
  forgetChosen();
});

describe("Posts screen (F035)", () => {
  it("lists posts from GitHub newest first, with links to edit them", async () => {
    api.listPosts.mockResolvedValue({ ok: true, posts: [summary("new", "New one", "2026-10-30"), summary("old", "Old one", "2026-01-02")], blog: { title: "News", intro: "" } });
    render(<PostList siteName="Haho" githubOn language="en-GB" />);
    await waitFor(() => expect(rowNames()).toEqual(["New one", "Old one"]));
    expect(screen.getByRole("link", { name: "Edit post: New one" }).getAttribute("href")).toBe("#/post?slug=new");
    expect(pickButton("new").textContent).toContain("30 October 2026");
    pick("Old one");
    expect(screen.getByRole("link", { name: "Edit post: Old one" }).getAttribute("href")).toBe("#/post?slug=old");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect((screen.getByLabelText("Title", { selector: "input[maxlength]" }) as HTMLInputElement).value).toBe("News");
  });

  it("says what to do when there are no posts", async () => {
    // The site's own content/ may have posts, so the empty list is supplied here.
    api.listPosts.mockResolvedValue({ ok: true, posts: [], blog: { title: "Blog", intro: "" } });
    render(<PostList siteName="Haho" githubOn language="en" />);
    await waitFor(() => expect(screen.getByText(/No posts yet/)).toBeTruthy());
  });

  it("creates a post: address from the title, then opens it in the builder", async () => {
    api.listPosts.mockResolvedValue({ ok: true, posts: [], blog: { title: "Blog", intro: "" } });
    api.savePost.mockImplementation(async (p) => ({ ok: true, post: p }));
    render(<PostList siteName="Haho" githubOn language="en" />);
    await waitFor(() => expect(screen.getByText(/No posts yet/)).toBeTruthy());
    act(() => fireEvent.click(screen.getByRole("button", { name: "New post" })));
    const title = screen.getAllByLabelText(/^Title/)[0] as HTMLInputElement;
    expect(document.activeElement).toBe(title);
    act(() => fireEvent.change(title, { target: { value: "Opening day!" } }));
    expect((screen.getByLabelText(/^Address/) as HTMLInputElement).value).toBe("opening-day");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Create and edit" })));
    expect(api.savePost).toHaveBeenCalledWith(expect.objectContaining({ slug: "opening-day", title: "Opening day!" }));
    expect(location.hash).toBe("#/post?slug=opening-day");
    expect(getLocalPost("opening-day")?.savedToGitHub).toBe(true);
  });

  it("explains each problem with a new post and focuses the first", async () => {
    render(<PostList siteName="Haho" githubOn={false} language="en" />);
    act(() => fireEvent.click(screen.getByRole("button", { name: "New post" })));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Create and edit" })));
    expect(screen.getByText("Add a title.")).toBeTruthy();
    expect(document.activeElement?.getAttribute("aria-invalid")).toBe("true");
    expect(checkNewPost({ title: "A", slug: "a", date: "2026-10-30" }, ["a"]).slug).toBe("There's already a post at /blog/a.");
    expect(checkNewPost({ title: "A", slug: "A B", date: "" }, []).date).toBe("Pick a date.");
  });

  it("A110: Delete, in the post's menu, uses the app's one danger colour", async () => {
    api.listPosts.mockResolvedValue({ ok: true, posts: [summary("old", "Old one", "2026-01-02")], blog: { title: "Blog", intro: "" } });
    render(<PostList siteName="Haho" githubOn language="en" />);
    fireEvent.click(await screen.findByRole("button", { name: "More for Old one" }));
    expect(screen.getByRole("button", { name: "Delete" }).className).toContain("text-text-error-primary");
    expect(readFileSync("apps/admin/src/boardui/brand.css", "utf8")).toContain("--color-text-error-primary: var(--color-red-700)");
  });

  it("closes the menu with Escape, and labels only what is out of the ordinary (F148)", async () => {
    api.listPosts.mockResolvedValue({ ok: true, posts: [summary("old", "Old one", "2026-01-02")], blog: { title: "Blog", intro: "" } });
    saveLocalPost(newPost("Draft", "draft", "2026-10-30"), false);
    render(<PostList siteName="Haho" githubOn language="en" />);
    await waitFor(() => expect(rowNames()).toEqual(["Draft", "Old one"]));
    pick("Old one");
    const more = moreButton("Old one");
    expect([...document.querySelectorAll("[data-tag]")].map((t) => t.textContent)).toEqual(["Only in this browser"]);
    more.focus();
    fireEvent.click(more);
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Old one" }), { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Old one" })).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(more));
  });

  it("deletes a post after asking", async () => {
    api.listPosts.mockResolvedValue({ ok: true, posts: [summary("old", "Old one", "2026-01-02")], blog: { title: "Blog", intro: "" } });
    api.deletePost.mockResolvedValue({ ok: true });
    render(<PostList siteName="Haho" githubOn language="en" />);
    fireEvent.click(await screen.findByRole("button", { name: "More for Old one" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    api.listPosts.mockResolvedValue({ ok: true, posts: [], blog: { title: "Blog", intro: "" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Delete post" })));
    expect(api.deletePost).toHaveBeenCalledWith("old");
    await waitFor(() => expect(screen.getByText(/Deleted “Old one”/)).toBeTruthy());
  });
});

describe("Posts screen: finding and what is live (F151)", () => {
  const six = ["Bread", "Coffee", "Opening day", "Café notes", "Winter", "Spring"].map((t, i) => summary(`p${i}`, t, `2026-10-0${6 - i}`));
  const load = async (posts: unknown, changed: unknown[] = []) => {
    api.listPosts.mockResolvedValue({ ok: true, posts, blog: { title: "Blog", intro: "" } });
    api.getChanges.mockResolvedValue({ ok: true, lastPublish: { at: "2026-10-28T09:00:00Z", url: "" }, pages: [], removed: [], moved: [], site: false, redirects: false, posts: changed });
    render(<PostList siteName="Haho" githubOn language="en" />);
    await waitFor(() => expect(rowNames().length).toBeGreaterThan(0));
  };

  it("finds a post by its title, says how many match, and leads back", async () => {
    await load(six);
    fireEvent.change(screen.getByLabelText("Find a post"), { target: { value: "cafe" } });
    expect(rowNames()).toEqual(["Café notes"]);
    expect(screen.getByText("1 of 6 posts").getAttribute("role")).toBe("status");
    fireEvent.change(screen.getByLabelText("Find a post"), { target: { value: "zzz" } });
    expect(screen.getByText("No posts match “zzz”.")).toBeTruthy();
    act(() => screen.getByRole("button", { name: "Show all posts" }).click());
    expect(rowNames()).toHaveLength(6);
  });

  it("splits live from not live only when there are both; a live post with new edits is still live", async () => {
    await load(six.slice(0, 3), [{ slug: "p0", title: "Bread", change: "new" }, { slug: "p1", title: "Coffee", change: "edited" }]);
    expect(screen.queryByLabelText("Find a post")).toBeNull();
    act(() => screen.getByRole("radio", { name: "Not live 1" }).click());
    expect(rowNames()).toEqual(["Bread"]);
    act(() => screen.getByRole("radio", { name: "Live 2" }).click());
    expect(rowNames()).toEqual(["Coffee", "Opening day"]);
    expect([...document.querySelectorAll("[data-tag]")].map((t) => t.textContent)).toEqual(["Edits not live yet"]);
    cleanup();
    await load(six.slice(0, 3));
    expect(screen.queryByRole("radio", { name: /^Live/ })).toBeNull();
  });
});

describe("posts in the builder (F035)", () => {
  it("has its own addresses", () => {
    expect(parseRoute("#/posts")).toEqual({ name: "posts" });
    expect(parseRoute("#/post?slug=opening-day")).toEqual({ name: "post", slug: "opening-day" });
  });

  it("keeps the post's details in the page settings while editing", () => {
    const post = { ...newPost("Hello", "hello", "2026-10-30"), cover: "/media/a.jpg", coverAlt: "A" };
    const data = toPuckData(post);
    expect(data.root.props).toEqual({ title: "Hello", description: "", date: "2026-10-30", cover: "/media/a.jpg", coverAlt: "A" });
    expect(fromPuckData("hello", data)).toEqual(post);
  });

  it("shows the post's top on the canvas, with the post fields", () => {
    const cfg = withPostEditing(config as Config<Components>) as unknown as Config;
    expect(Object.keys(cfg.root!.fields!)).toEqual(["title", "description", "date", "cover", "coverAlt"]);
    const Root = cfg.root!.render as unknown as (p: Record<string, unknown>) => React.ReactElement;
    const html = renderToStaticMarkup(
      <BlogContext.Provider value={{ blog: { title: "News", intro: "" }, language: "en" }}>
        <Root title="Hello" description="Short" date="2026-10-30" cover="" coverAlt="" children={<p>Body</p>} />
      </BlogContext.Provider>,
    );
    expect(html).toContain('<h1 class="cr-heading cr-h1">Hello</h1>');
    expect(html).toContain('<a href="/blog/">News</a>');
    expect(html).toContain("<p>Body</p>");
  });

  it("browser drafts win over GitHub until saved", () => {
    const local = { ...newPost("Draft", "a", "2026-10-30") };
    saveLocalPost(local, false);
    const rows = mergePostRows([summary("a", "On GitHub", "2026-10-01"), summary("b", "B", "2026-01-01")], [{ post: local, updatedAt: "", savedToGitHub: false }]);
    expect(rows.map((r) => [r.slug, r.title, r.localChanges, r.inRepo])).toEqual([
      ["a", "Draft", true, true],
      ["b", "B", false, true],
    ]);
  });
});
