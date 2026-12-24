/**
 * F148: the small pictures in the Pages and Posts lists: the top of the page itself, drawn by the renderer that
 * publishes the site. A picture is read and drawn only when its row comes near the screen, a few at a time.
 * Decoration: the row's words say everything, so screen readers skip it.
 */
import { migrateRichTextBlocks, type BlogSettings, type Page, type Post, type Site } from "@crust/blocks";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { FrameIcon, type FrameIconName } from "../app-frame/icons";
import { drawDesign, drawPage } from "../design/drawings";
import { loadDesigns, useDesigns } from "../designs/store";
import { LinkedSectionsProvider, useLinkedSections } from "../linked/store";
import { loadPage, type PageRow } from "../pages/store";
import type { PreviewSite } from "../phone-sheet/PagePreview";
import { loadPost, type PostRow } from "../posts/store";
import { inTurn } from "./queue";
import "./thumbs.css";

interface ThumbSite {
  site: Site;
  githubOn: boolean;
}
const Ctx = createContext<ThumbSite | null>(null);

/** Without it (a test), or while it isn't known yet where the pages are (`githubOn` null), rows show a plain sheet instead of a picture. */
export function ThumbsProvider({ preview, githubOn, children }: { preview: PreviewSite; githubOn: boolean | null; children: ReactNode }) {
  // The site's details arrive as a new object every render; compare them by value.
  const key = JSON.stringify({ ...preview.site, tokens: preview.tokens });
  const value = useMemo(() => (githubOn === null ? null : { site: JSON.parse(key) as Site, githubOn }), [key, githubOn]);
  return (
    <LinkedSectionsProvider githubOn={githubOn === true}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </LinkedSectionsProvider>
  );
}

/** True from the first time the element is near the screen. */
function useNear(ref: RefObject<HTMLElement | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current || typeof IntersectionObserver === "undefined") return;
    const o = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "200px" });
    o.observe(ref.current);
    return () => o.disconnect();
  }, [near, ref]);
  return near;
}

/** Pages and posts already read in this visit, by address and last change, so coming back to the list reads nothing again. */
const read = new Map<string, Page | Post>();
/** For tests. */
export const forgetThumbs = () => read.clear();

/** What to draw, read when `near`; `stamp` is null when a change could not be noticed, and then nothing is kept. */
function useContent<T extends Page | Post>(near: boolean, id: string, stamp: string | null, load: () => Promise<T | null>): T | null {
  const key = `${id}|${stamp}`;
  const [found, setFound] = useState<{ key: string; value: T } | null>(null);
  useEffect(() => {
    if (!near) return;
    const kept = stamp === null ? undefined : (read.get(key) as T | undefined);
    if (kept) {
      setFound({ key, value: kept });
      return;
    }
    let live = true;
    inTurn(() => (live ? load() : Promise.resolve(null)))
      .then((value) => {
        if (!value) return;
        if (stamp !== null) read.set(key, value);
        if (live) setFound({ key, value });
      })
      // No picture; the row works without it.
      .catch(() => undefined);
    return () => void (live = false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, key]);
  // The last picture stays until the new one is there.
  return found?.value ?? null;
}

function Sheet({ innerRef, icon, children }: { innerRef?: RefObject<HTMLSpanElement | null>; icon: FrameIconName; children?: ReactNode }) {
  return (
    <span className="th" ref={innerRef} aria-hidden="true">
      <FrameIcon name={icon} size={20} />
      {children}
    </span>
  );
}

const Drawn = ({ html }: { html: string }) => (html ? <iframe title="Small picture" tabIndex={-1} sandbox="allow-same-origin" srcDoc={html} /> : null);

export function PageThumb({ row }: { row: PageRow }) {
  const ref = useRef<HTMLSpanElement>(null);
  const ctx = useContext(Ctx);
  const { sections } = useLinkedSections();
  const near = useNear(ref) && ctx !== null;
  const stamp = row.lastEdited && `${row.lastEdited}|${row.localChanges}`;
  const page = useContent<Page>(near, `page:${row.path}`, stamp, async () => (await loadPage(row.path, ctx!.githubOn))?.value ?? null);
  const html = useMemo(() => (ctx && page && sections ? drawPage(page)(ctx.site, sections) : ""), [ctx, page, sections]);
  return (
    <Sheet innerRef={ref} icon="pages">
      <Drawn html={html} />
    </Sheet>
  );
}

/** A post's own photo when it has one; otherwise the top of the post. */
export function PostThumb({ row, blog }: { row: PostRow; blog: BlogSettings }) {
  const [broken, setBroken] = useState("");
  if (row.cover && broken !== row.cover) {
    return (
      <Sheet icon="blog">
        <img src={row.cover} alt="" loading="lazy" onError={() => setBroken(row.cover)} />
      </Sheet>
    );
  }
  return <PostDrawn row={row} blog={blog} />;
}

function PostDrawn({ row, blog }: { row: PostRow; blog: BlogSettings }) {
  const ref = useRef<HTMLSpanElement>(null);
  const ctx = useContext(Ctx);
  const { sections } = useLinkedSections();
  const { designs, status } = useDesigns();
  const near = useNear(ref) && ctx !== null;
  useEffect(() => {
    if (near) void loadDesigns();
  }, [near]);
  // The list doesn't know when a post was last changed, so it is read again each time.
  const post = useContent<Post>(near, `post:${row.slug}`, null, async () => (await loadPost(row.slug, ctx!.githubOn))?.value ?? null);
  const html = useMemo(() => {
    if (!ctx || !post || !sections || status !== "ready") return "";
    const newest = { ...post, puck: { ...post.puck, content: migrateRichTextBlocks(post.puck.content) } };
    return drawDesign("post", designs, { blog, newest, posts: [newest] })(ctx.site, sections);
  }, [ctx, post, sections, status, designs, blog]);
  return (
    <Sheet innerRef={ref} icon="blog">
      <Drawn html={html} />
    </Sheet>
  );
}
