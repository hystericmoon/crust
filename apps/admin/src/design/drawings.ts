/**
 * F145: what the Design preview can show besides a page: a post, the blog page and "Page not found" as they will be
 * published, and one shared section by itself. All drawn by the renderer that publishes the site.
 */
import { migrateRichTextBlocks, sortPosts, type BlogSettings, type DesignKind, type LinkedSectionFile, type Page, type PageDesigns, type Post, type Site } from "@crust/blocks";
import baseCss from "@crust/blocks/styles.css?raw";
import { renderNotFound } from "@crust/render";
import { renderBlogIndex, renderPost } from "@crust/render/src/blog";
import { useEffect, useState } from "react";
import { previewHtml, sectionsFor } from "../phone-sheet/PagePreview";
import { loadPost, loadPostRows } from "../posts/store";

/** Gives the page's HTML; empty when it can't be drawn. */
export type Draw = (site: Site, sections: LinkedSectionFile[]) => string;

export const drawPage = (page: Page): Draw => ({ tokens, ...site }, sections) => previewHtml({ site, tokens }, page, sections, undefined, false);

const ONLY_SECTION = "<style>.cr-site-header,.cr-site-footer{display:none!important}</style>";
/** The section without the header and footer around it. */
export const drawSection = (s: LinkedSectionFile): Draw => {
  const draw = drawPage({ path: "/", title: s.name, description: "", puck: { root: { props: {} }, content: migrateRichTextBlocks(s.content) } });
  return (site, sections) => draw(site, sections).replace("</head>", `${ONLY_SECTION}</head>`);
};

export interface PreviewPosts {
  blog: BlogSettings;
  /** The newest post in full, or a sample on a site without posts. */
  newest: Post;
  posts: Post[];
}

const NO_BLOCKS: Post["puck"] = { root: { props: {} }, content: [] };
const samplePost: Post = {
  slug: "sample",
  title: "A post title, as long as a real one",
  description: "The post's summary: one or two sentences about what it says.",
  date: "2026-11-02",
  cover: "",
  coverAlt: "",
  puck: { root: { props: {} }, content: [{ type: "Text", props: { id: "sample-text", text: "The words of the post go here.", align: "left", tone: "default" } }] },
};

export function drawDesign(kind: DesignKind, designs: PageDesigns, { blog, newest, posts }: PreviewPosts): Draw {
  return (site, sections) => {
    const { tokens, ...rest } = site;
    const puck = { root: { props: {} }, content: [...(designs[kind]?.content ?? []), ...(kind === "post" ? newest.puck.content : [])] } as Page["puck"];
    const options = { designs, posts, linkedSections: sectionsFor({ site: rest, tokens }, { puck }, sections) };
    try {
      if (kind === "notFound") return renderNotFound(site, baseCss, options);
      return kind === "blog" ? renderBlogIndex(site, posts, blog, baseCss, options) : renderPost(site, newest, blog, baseCss, options);
    } catch {
      return "";
    }
  };
}

/** The posts the drawings show, read the first time they are needed; null until then. */
export function usePreviewPosts(githubOn: boolean, needed: boolean): PreviewPosts | null {
  const [data, setData] = useState<PreviewPosts | null>(null);
  const read = data !== null;
  useEffect(() => {
    if (!needed || read) return;
    let live = true;
    void (async () => {
      const { rows, blog } = await loadPostRows(githubOn);
      const posts = sortPosts(rows).map((r): Post => ({ slug: r.slug, title: r.title, description: r.description, date: r.date, cover: r.cover, coverAlt: r.coverAlt, puck: NO_BLOCKS }));
      const newest = posts[0] ? ((await loadPost(posts[0].slug, githubOn))?.value ?? posts[0]) : null;
      if (live) setData({ blog, posts: posts.length ? posts : [samplePost], newest: newest ? { ...newest, puck: { ...newest.puck, content: migrateRichTextBlocks(newest.puck.content) } } : samplePost });
    })();
    return () => void (live = false);
  }, [githubOn, needed, read]);
  return data;
}
