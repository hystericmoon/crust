/** F119: Latest posts at publish time: filled in on pages and posts, quiet with no posts. */
import { defaultTokens, newPost, type Page, type Post, type Site } from "@crust/blocks";
import { describe, expect, it } from "vitest";
import { renderPost } from "./blog";
import { renderPage } from "./render";

const site: Site = { name: "Haho", baseUrl: "https://haho.test", language: "en-GB", tokens: defaultTokens };
const page = (props: Record<string, unknown> = {}): Page =>
  ({ path: "/", title: "Home", description: "d", puck: { root: { props: {} }, content: [{ type: "LatestPosts", props: { id: "lp-1", heading: "News", count: 3, cover: "yes", linkLabel: "All posts", headingLevel: "h2", ...props } }] } }) as unknown as Page;
const posts: Post[] = [1, 2, 3, 4].map((n) => ({ ...newPost(`Post ${n}`, `post-${n}`, `2026-10-0${n}`), cover: n === 4 ? "/media/c.jpg" : "", coverAlt: n === 4 ? "Newest cover" : "" }));

describe("latest posts, published (F119)", () => {
  it("shows the newest 3 posts on a page", () => {
    const html = renderPage(site, page(), "", { posts });
    expect(html).toContain('<h2 class="cr-heading cr-h2">News</h2>');
    expect(html).toContain('<a href="/blog/post-4/">Post 4</a>');
    expect(html).toContain('<a href="/blog/post-2/">Post 2</a>');
    expect(html).not.toContain("Post 1");
    expect(html.indexOf("post-4")).toBeLessThan(html.indexOf("post-3"));
    expect(html).toContain('<time class="cr-post-date" dateTime="2026-10-04">4 October 2026</time>');
    expect(html).toContain('alt="Newest cover"');
    expect(html).toContain('<a href="/blog/">All posts</a>');
  });

  it("renders nothing when the site has no posts", () => {
    const html = renderPage(site, page(), "", { posts: [] });
    expect(html).not.toContain("cr-latest-posts");
    expect(html).not.toContain("News");
    expect(renderPage(site, page(), "", {})).not.toContain("cr-latest-posts");
  });

  it("also works inside a post's own blocks", () => {
    const html = renderPost(site, { ...posts[0]!, puck: page().puck }, { title: "Blog", intro: "" }, "", { posts });
    expect(html).toContain('<a href="/blog/post-4/">Post 4</a>');
  });
});
