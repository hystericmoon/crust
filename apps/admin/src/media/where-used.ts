/** F149: the screen where a photo's use can be changed; null when there's no screen for it (a saved layout). */
import { designScreenHref } from "../app-frame/SiteNav";
import type { MediaUse } from "../api-client";
import { designHref } from "../designs/DesignLinks";
import { isDesignKind } from "@crust/blocks";
import { editHref } from "../pages-panel/format";
import { sharedEditHref } from "../design/reused";

const POSTS = "/blog/";

export function whereHref(use: MediaUse): string | null {
  const { path, title } = use;
  if (path === "site") return title === "Site header" ? designScreenHref("site-header") : title === "Site footer" ? designScreenHref("footer") : "#/settings";
  if (path.startsWith("section:")) return sharedEditHref(path.slice("section:".length));
  if (path.startsWith("design:")) {
    const kind = path.slice("design:".length);
    return isDesignKind(kind) ? designHref(kind) : null;
  }
  if (path.startsWith(POSTS) && path.length > POSTS.length) return `#/post?slug=${encodeURIComponent(path.slice(POSTS.length).replace(/\/$/, ""))}`;
  return path.startsWith("/") ? editHref(path) : null;
}

/** "On Home", "On Home and Work", "On Home and 3 more", "Not used yet". */
export function usedWords(uses: MediaUse[]): string {
  const names = [...new Set(uses.map((u) => u.title))];
  if (!names.length) return "Not used yet";
  if (names.length === 1) return `On ${names[0]}`;
  return names.length === 2 ? `On ${names[0]} and ${names[1]}` : `On ${names[0]} and ${names.length - 1} more`;
}
