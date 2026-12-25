/** F150: what the dashboard says about the site, worked out from what the other screens already load. */
import { siteHost, type MediaItem, type MenuLink } from "@crust/blocks";
import type { PendingChanges } from "../api-client";
import type { PageRow } from "../pages/store";
import { editHref } from "../pages-panel/format";
import { photosToDescribe } from "../media/filters";
import type { PostRow } from "../posts/store";

export interface Todo {
  key: string;
  title: string;
  why: string;
  action: string;
  href: string;
}

/** What is worth fixing, most visible to visitors first. */
export function worthFixing(rows: PageRow[], posts: PostRow[], photos: MediaItem[]): Todo[] {
  const bare = photos.filter((p) => !p.alt.trim()).length;
  return [
    ...rows
      .filter((r) => r.placeholders)
      .map((r) => ({ key: `sample:${r.path}`, title: `${r.title} still has sample text or photos`, why: `${r.placeholders} ${r.placeholders === 1 ? "thing" : "things"} from the template to replace`, action: "Replace", href: editHref(r.path) })),
    ...(bare ? [{ key: "photos", title: bare === 1 ? "1 photo has no description" : `${bare} photos have no description`, why: "People using a screen reader can’t tell what they show", action: "Describe", href: photosToDescribe }] : []),
    ...posts
      .filter((p) => !p.description.trim())
      .map((p) => ({ key: `post:${p.slug}`, title: `“${p.title}” has no summary`, why: "The blog page and Google show it under the title", action: "Write it", href: `#/post?slug=${encodeURIComponent(p.slug)}` })),
  ];
}

export interface Change {
  key: string;
  name: string;
  kind: string;
  what: string;
  when: string | null;
  live: boolean | null;
  href?: string;
}

/** The latest changes: everything not live yet, then the pages changed last. `changes` null: unknown, so no status. */
export function recentChanges(rows: PageRow[], changes: PendingChanges | null, max = 6): Change[] {
  const known = !!changes?.lastPublish;
  const pages = rows
    .filter((r) => r.lastEdited || r.localChanges)
    .map((r): Change => {
      const waiting = r.localChanges || !!r.unpublished;
      return { key: r.path, name: r.title, kind: "Page", what: r.localChanges ? "Changed in this browser" : r.unpublished === "new" ? "New page" : "Edited", when: r.lastEdited, live: waiting ? false : known ? true : null, href: editHref(r.path) };
    });
  const other: Change[] = known
    ? [
        ...(changes.posts ?? []).map((p) => ({ key: `post:${p.slug}`, name: p.title, kind: "Post", what: p.change === "new" ? "New post" : p.change === "removed" ? "Deleted" : "Edited", when: null, live: false, ...(p.change === "removed" ? {} : { href: `#/post?slug=${encodeURIComponent(p.slug)}` }) })),
        ...changes.removed.map((path) => ({ key: `removed:${path}`, name: path, kind: "Page", what: "Deleted", when: null, live: false })),
        ...(changes.site ? [{ key: "site", name: "Design and settings", kind: "Whole site", what: "Edited", when: null, live: false, href: "#/design" }] : []),
        ...(changes.sections ?? []).map((s) => ({ key: `section:${s.name}`, name: s.name, kind: "Shared section", what: s.change === "new" ? "New" : s.change === "removed" ? "Deleted" : "Edited", when: null, live: false })),
      ]
    : [];
  const newest = (a: Change, b: Change) => (b.when ?? "").localeCompare(a.when ?? "");
  return [...pages.filter((p) => p.live === false).sort(newest), ...other, ...pages.filter((p) => p.live !== false).sort(newest)].slice(0, max);
}

const flat = (menu: MenuLink[]): string[] => menu.flatMap((m) => [m.href, ...flat((m as { children?: MenuLink[] }).children ?? [])]);
export const inMenu = (rows: PageRow[], menu: MenuLink[]) => {
  const links = new Set(flat(menu));
  return rows.filter((r) => links.has(r.path)).length;
};

/** "Today, 09:12", "Yesterday, 17:05", "24 November", "3 March 2025". */
export function whenWords(iso: string | null | undefined, now = new Date()): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / 86_400_000);
  if (days === 0 || days === 1) return `${days ? "Yesterday" : "Today"}, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", ...(d.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) });
}

export const addressWords = (url: string | null) => (url ? siteHost(url) || url : "");
