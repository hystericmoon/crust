/** F119: the Latest posts block: defaults, builder preview, empty state, escaping, headings. */
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { config } from "./config";
import { latestCount, latestPostsDefaults } from "./latest-posts";
import { PageDesignContext, type DesignPost } from "./page-design-blocks";
import { defaultBlog } from "./posts";

type Render = (p: Record<string, unknown>) => ReactElement;
const block = (config.components as unknown as Record<string, { render: Render; defaultProps: Record<string, unknown> }>).LatestPosts!;
const post = (n: number, extra: Partial<DesignPost> = {}): DesignPost => ({ slug: `p-${n}`, title: `Post ${n}`, description: "", date: `2026-10-0${n}`, cover: "", coverAlt: "", ...extra });
const many = [6, 5, 4, 3, 2, 1].map((n) => post(n));

function html(props: Record<string, unknown> = {}, posts: DesignPost[] | null = many, editing = false) {
  const Block = block.render;
  const el = <Block {...block.defaultProps} {...props} puck={{ isEditing: editing }} />;
  return renderToStaticMarkup(posts ? <PageDesignContext.Provider value={{ posts, blog: defaultBlog, language: "en" }}>{el}</PageDesignContext.Provider> : el);
}

describe("latest-posts block (F119)", () => {
  it("is registered in the Content category with its defaults", () => {
    expect(config.categories?.content?.components).toContain("LatestPosts");
    expect(block.defaultProps).toEqual({ heading: "", count: 3, cover: "yes", linkLabel: "All posts", headingLevel: "h2" });
    expect(latestPostsDefaults.count).toBe(3);
  });

  it("shows the newest 3 by default as a list of one link each, with a time", () => {
    const out = html();
    expect(out.match(/<li /g)).toHaveLength(3);
    expect(out).toContain('<a href="/blog/p-6/">Post 6</a>');
    expect(out).not.toContain("Post 3");
    expect(out).toContain('<time class="cr-post-date" dateTime="2026-10-06">');
    expect(out.match(/<a href="\/blog\/p-/g)).toHaveLength(3);
    expect(out).toContain('<a href="/blog/">All posts</a>');
  });

  it("clamps the count to 1 to 6 and falls back to 3", () => {
    expect(latestCount(0)).toBe(1);
    expect(latestCount(99)).toBe(6);
    expect(latestCount("x")).toBe(3);
    expect(html({ count: 1 }).match(/<li /g)).toHaveLength(1);
    expect(html({ count: 9 }).match(/<li /g)).toHaveLength(6);
  });

  it("keeps heading order: a heading, then titles one level lower; none without one", () => {
    const withHeading = html({ heading: "From the blog" });
    expect(withHeading).toContain('<h2 class="cr-heading cr-h2">From the blog</h2>');
    expect(withHeading).toContain('<h3 class="cr-heading cr-h3"><a');
    expect(html({ heading: "x", headingLevel: "h3" })).toContain("<h4 ");
    expect(html()).toContain('<h2 class="cr-heading cr-h3"><a');
    expect(html({ headingLevel: "script" })).not.toContain("<script");
  });

  it("covers are decorative unless the post has alt text, and can be turned off", () => {
    const posts = [post(2, { cover: "/media/a.jpg", coverAlt: "A red door" }), post(1, { cover: "/media/b.jpg" })];
    const out = html({}, posts);
    expect(out).toMatch(/src="\/media\/a.jpg"[^>]*alt="A red door"/);
    expect(out).toMatch(/src="\/media\/b.jpg"[^>]*alt=""/);
    expect(html({ cover: "no" }, posts)).not.toContain("<img");
  });

  it("escapes post titles and leaves out the link when its words are empty", () => {
    const out = html({ heading: "<b>Hi</b>", linkLabel: "  " }, [post(1, { title: '<script>alert(1)</script> & "q"' })]);
    expect(out).not.toContain("<script");
    expect(out).toContain("&lt;script&gt;");
    expect(out).toContain("&lt;b&gt;Hi&lt;/b&gt;");
    expect(out).not.toContain('href="/blog/"');
  });

  it("builder preview: sample posts when the site's posts aren't known", () => {
    const out = html({}, null, true);
    expect(out).toContain("Sample posts");
    expect(out.match(/<li /g)).toHaveLength(3);
  });

  it("empty state: a friendly hint in the builder, nothing on the site", () => {
    expect(html({}, [], true)).toContain("Your newest posts will show here");
    expect(html({}, [], false)).toBe("");
    expect(html({}, null, false)).toBe("");
  });
});
