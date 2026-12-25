/**
 * F146: the editor is for one page, without the site menu. "Back" at its top left names the room you came from and
 * returns there: Pages, Posts, Photos, Design (on the same row) or Settings. Opened from an address, a page goes back
 * to Pages and a post to Posts. Kept for this browser tab, so a reload doesn't forget it.
 */
import { legacySettingsHash, NAV_ITEMS, focusHeadingAfter, navCurrent, useHash } from "./SiteNav";
import { FrameIcon } from "./icons";

export interface Room {
  href: string;
  label: string;
}

const KEY = "crust:came-from";
const PAGES: Room = { href: "#/pages", label: "Pages" };
const POSTS: Room = { href: "#/posts", label: "Posts" };

/** The screens for one page, post, design or shared section. They fill the window; the site menu isn't there. */
export function isEditorHash(hash: string): boolean {
  if (legacySettingsHash(hash)) return false;
  const q = new URLSearchParams(hash.split("?")[1] ?? "");
  if (hash.startsWith("#/edit?")) return !!q.get("path");
  if (hash.startsWith("#/post?")) return !!q.get("slug");
  if (hash.startsWith("#/section?")) return !!q.get("id");
  return hash.startsWith("#/design?") && !!q.get("kind");
}

/** The room an address belongs to; null for an editor and for the all-sites screens. */
export function roomOf(hash: string): Room | null {
  if (isEditorHash(hash)) return null;
  const item = NAV_ITEMS.find((i) => i.id === navCurrent(hash));
  if (!item) return null;
  // "#/?focus=publish" and the like are one-time addresses: Back goes to the plain list.
  const at = legacySettingsHash(hash) ?? hash;
  return { label: item.label, href: item.id === "design" || item.id === "settings" ? at : item.href };
}

/** Called on every address: remembers the last room, and forgets it on the all-sites screens (another site may open). */
export function noteRoom(hash: string) {
  if (isEditorHash(hash)) return;
  const room = roomOf(hash);
  try {
    if (room) sessionStorage.setItem(KEY, JSON.stringify(room));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Private windows: Back goes to the editor's own list.
  }
}

export function cameFrom(hash: string): Room {
  try {
    const room = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Room | null;
    // Only ever a screen of this app that exists today.
    const known = room && typeof room.href === "string" && room.href.startsWith("#/") ? roomOf(room.href) : null;
    if (known) return known;
  } catch {
    // Not kept, or not ours: the default below.
  }
  return hash.startsWith("#/post?") ? POSTS : PAGES;
}

/** What Back is called when an address says where it goes (a shared section opened from a page, for example). */
export function placeName(href: string): string {
  if (href.startsWith("#/edit?")) return "Page";
  if (href.startsWith("#/post?")) return "Post";
  return NAV_ITEMS.find((i) => i.id === navCurrent(href))?.label ?? "Pages";
}

/** Back, at the top left of every editor. `to` when the editor knows its own way back. */
export function BackLink({ to, className = "" }: { to?: Room; className?: string }) {
  const hash = useHash();
  const room = to ?? cameFrom(hash);
  return (
    <a
      className={`af-back${className ? ` ${className}` : ""}`}
      href={room.href}
      aria-label={`Back to ${room.label}`}
      title={`Back to ${room.label}`}
      // The new screen's heading gets the focus, unless the address names a field that does.
      onClick={() => focusHeadingAfter(!/[?&]field=/.test(room.href) && !isEditorHash(room.href))}
    >
      <FrameIcon name="back" />
      <span>{room.label}</span>
    </a>
  );
}
