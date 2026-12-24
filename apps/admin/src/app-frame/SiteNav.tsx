/**
 * F100: the left menu inside a site (level 2 of the two-level menu,
 * DECISIONS 2026-11-25). "← All sites" (desktop app only), then Pages, Posts,
 * Photos, and Layout, Styles, Settings; Help and Sign out at the foot.
 * F142: one shape on every screen, the editor included. It is wide or folded to
 * icons only when the person presses the button at its top (menu-size.ts).
 * One nav landmark named "Site". On a phone: a bottom bar (Pages, Posts,
 * Layout, Styles, More; More holds Photos, Settings, All sites).
 */
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { KeyboardHelp, openKeyboardHelp } from "../keyboard/KeyboardHelp";
import { SIGN_OUT_URL } from "../sign-out";
import { FrameIcon, type FrameIconName } from "./icons";
import { setMenuFolded, useMenuFolded } from "./menu-size";
import { useAppFrame } from "./AppTopBar";

export type NavId = "pages" | "posts" | "layout" | "styles" | "media" | "settings";
export type NavMode = "list" | "all";
export type AllId = "sites" | "templates" | "settings";

interface Item {
  id: NavId;
  label: string;
  href: string;
  icon: FrameIconName;
  /** On a phone these sit behind "More". */
  more?: boolean;
  /** A line above it: what follows is about the whole site, not its content. */
  divider?: boolean;
}

/** F117: the places of the editor's "Your site" list that Layout and Styles open (one list, everywhere). */
export const SITE_PLACES = ["pages", "blog", "media", "header", "footer", "shared", "designs", "look", "help"] as const;
export type SitePlaceId = (typeof SITE_PLACES)[number];

/** The editor with "Your site" open on a place. `mode=full` keeps phones in the editor (they get quick edit otherwise). */
export function placeHref(place: SitePlaceId, path = "/"): string {
  return `#/edit?path=${encodeURIComponent(path)}&mode=full&place=${place}`;
}

/** The place named in an editor address, or null. */
export function placeFromHash(hash: string): SitePlaceId | null {
  if (!hash.startsWith("#/edit")) return null;
  const p = new URLSearchParams(hash.split("?")[1] ?? "").get("place");
  return SITE_PLACES.find((x) => x === p) ?? null;
}

/** F143: the parts of the Settings screen an address can name (#/settings?group=address). */
export const SETTINGS_GROUPS = ["address", "people", "template", "theme-pack"] as const;
export type SettingsGroup = (typeof SETTINGS_GROUPS)[number];
const groupOf = (hash: string) => new URLSearchParams(hash.split("?")[1] ?? "").get("group");
export const settingsGroup = (hash: string): SettingsGroup | undefined => SETTINGS_GROUPS.find((g) => g === groupOf(hash));

/**
 * An address from before a screen moved, and where it leads now; null for any other address. F117: #/settings?group=x
 * was the old Site settings screen; header, footer and the look are in the editor's "Your site" list. F143: Settings
 * and People were places of that list; they are the Settings screen now.
 */
export function legacySettingsHash(hash: string): string | null {
  if (hash.startsWith("#/edit")) {
    const place = new URLSearchParams(hash.split("?")[1] ?? "").get("place");
    return place === "settings" ? "#/settings" : place === "people" ? "#/settings?group=people" : null;
  }
  if (!hash.startsWith("#/settings")) return null;
  const group = groupOf(hash);
  if (group === "header" || group === "footer") return placeHref(group);
  if (settingsGroup(hash) || (group === null && /^#\/settings\/?(\?|$)/.test(hash))) return null;
  return placeHref("look");
}

export const NAV_ITEMS: Item[] = [
  { id: "pages", label: "Pages", href: "#/", icon: "pages" },
  { id: "posts", label: "Posts", href: "#/posts", icon: "blog" },
  { id: "media", label: "Photos", href: "#/media", icon: "media", more: true },
  { id: "layout", label: "Layout", href: placeHref("header"), icon: "layout", divider: true },
  { id: "styles", label: "Styles", href: placeHref("look"), icon: "brush" },
  { id: "settings", label: "Settings", href: "#/settings", icon: "site", more: true },
];

/** Which menu item a screen belongs to (null: none, like the all-sites screen). */
export function navCurrent(hash: string): NavId | null {
  const h = legacySettingsHash(hash) ?? (hash || "#/");
  if (h.startsWith("#/sites")) return null;
  if (h.startsWith("#/posts") || h.startsWith("#/post?")) return "posts";
  if (h.startsWith("#/media")) return "media";
  if (h.startsWith("#/design?")) {
    const kind = new URLSearchParams(h.split("?")[1] ?? "").get("kind");
    return kind === "notFound" ? "pages" : "posts";
  }
  const place = placeFromHash(h);
  if (place) return place === "header" || place === "footer" ? "layout" : place === "look" ? "styles" : "pages";
  if (h.startsWith("#/settings")) return "settings";
  // Pages, the page editor, a linked section and Start from a template all live under Pages.
  return "pages";
}

/** Which menu a screen gets. F101: all sites only exists in the desktop app; the web version edits one site. */
export function navMode(hash: string, desktop = false): NavMode {
  return desktop && hash.startsWith("#/sites") ? "all" : "list";
}

/** F101: level 1 of the menu. */
export const ALL_ITEMS: { id: AllId; label: string; href: string; icon: FrameIconName }[] = [
  { id: "sites", label: "Sites", href: "#/sites", icon: "layers" },
  { id: "templates", label: "Templates", href: "#/sites?view=templates", icon: "layout" },
  { id: "settings", label: "Settings", href: "#/sites?view=settings", icon: "site" },
];
export function allCurrent(hash: string): AllId {
  const view = new URLSearchParams(hash.split("?")[1] ?? "").get("view");
  return view === "templates" || view === "settings" ? view : "sites";
}

function subscribeHash(l: () => void) {
  window.addEventListener("hashchange", l);
  return () => window.removeEventListener("hashchange", l);
}
export function useHash(): string {
  return useSyncExternalStore(subscribeHash, () => location.hash, () => "");
}

/** Set when the menu was used, so the new screen's heading gets focus (a level change is announced). */
let focusHeadingNext = false;
export function takeFocusHeading(): boolean {
  const v = focusHeadingNext;
  focusHeadingNext = false;
  return v;
}
export function focusScreenHeading(): boolean {
  const h = document.querySelector<HTMLElement>("main h1, h1:not(.af-sr)") ?? document.querySelector<HTMLElement>("h1");
  if (!h) return false;
  h.setAttribute("tabindex", "-1");
  h.focus({ preventScroll: true });
  return true;
}

/** The nav landmark both levels share: skip button, name and fold button at the top, and names beside the icons once folded. */
function Menu({ label, name, className = "", children, onEscape }: { label: string; name: string; className?: string; children: ReactNode; onEscape?: () => boolean }) {
  const folded = useMenuFolded();
  // WCAG 1.4.13: Escape hides the name shown beside a folded icon, until the pointer or focus moves on.
  const [hushed, setHushed] = useState(false);
  const unhush = () => setHushed(false);
  return (
    <nav
      className={`sn${className}${hushed ? " sn-hushed" : ""}`}
      aria-label={label}
      onPointerOver={(e) => {
        const from = e.relatedTarget as Element | null;
        if ((e.target as Element).closest(".sn-link") !== from?.closest?.(".sn-link")) unhush();
      }}
      onFocus={unhush}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        if (onEscape?.()) e.stopPropagation();
        else setHushed(true);
      }}
    >
      {/* A button, not a "#main" link: the address is the router's (#/…), so a fragment link would change the screen. */}
      <button
        type="button"
        className="sn-skip"
        onClick={() => {
          const main = document.querySelector<HTMLElement>("main") ?? document.querySelector<HTMLElement>("[role=main]");
          if (main) {
            main.setAttribute("tabindex", "-1");
            main.focus();
          } else focusScreenHeading();
        }}
      >
        Skip to content
      </button>
      <div className="sn-head">
        <span className="af-logo" aria-hidden="true">
          {name.trim().charAt(0).toUpperCase() || "C"}
        </span>
        <span className="sn-site-name" aria-hidden="true">
          {name}
        </span>
        <button type="button" className="sn-link sn-fold" onClick={() => setMenuFolded(!folded)}>
          <FrameIcon name={folded ? "expand" : "collapse"} size={18} />
          <span className="sn-label">{folded ? "Expand menu" : "Collapse menu"}</span>
        </button>
      </div>
      {children}
    </nav>
  );
}

/** Level 1: Sites, Templates, Settings. Choosing a site on the Sites screen drills into level 2. */
export function AllSitesNav({ hash }: { hash?: string }) {
  const live = useHash();
  const here = allCurrent(hash ?? live);
  const frame = useAppFrame();
  return (
    <Menu label="Crust" name="Crust" className=" sn-mode-all">
      <ul className="sn-items">
        {ALL_ITEMS.map((i) => (
          <li key={i.id} className="sn-item">
            <a className="sn-link" href={i.href} aria-current={here === i.id ? "page" : undefined} onClick={() => (focusHeadingNext = true)}>
              <FrameIcon name={i.icon} size={18} />
              <span className="sn-label">{i.label}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="sn-foot">
        <a className="sn-link sn-open-site" href="#/" onClick={() => (focusHeadingNext = true)}>
          <FrameIcon name="next" size={18} />
          <span className="sn-label">Back to {frame.siteName}</span>
        </a>
      </div>
    </Menu>
  );
}

export function SiteNav({ hash, desktop, siteName }: { hash?: string; desktop?: boolean; siteName?: string }) {
  const live = useHash();
  const frame = useAppFrame();
  const here = navCurrent(hash ?? live);
  const isDesktop = desktop ?? frame.desktop;
  const name = siteName ?? frame.siteName;
  const [more, setMore] = useState(false);
  const moreId = useId();
  const [help, setHelp] = useState(false);
  const helpId = useId();
  const moreBox = useRef<HTMLDivElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const helpBox = useRef<HTMLDivElement>(null);
  const helpButton = useRef<HTMLButtonElement>(null);

  // The phone's More sheet and Help close on Escape, on any move and on a press elsewhere.
  useEffect(() => {
    setMore(false);
    setHelp(false);
  }, [live]);
  useEffect(() => {
    if (!more && !help) return;
    const outside = (e: Event, ...els: (HTMLElement | null)[]) => !els.some((el) => el?.contains(e.target as Node));
    const onAway = (e: Event) => {
      if (outside(e, moreBox.current, moreButton.current)) setMore(false);
      if (outside(e, helpBox.current, helpButton.current)) setHelp(false);
    };
    document.addEventListener("pointerdown", onAway);
    document.addEventListener("focusin", onAway);
    return () => {
      document.removeEventListener("pointerdown", onAway);
      document.removeEventListener("focusin", onAway);
    };
  }, [more, help]);

  const moreHasCurrent = NAV_ITEMS.some((i) => i.more && i.id === here);

  return (
    <Menu
      label="Site"
      name={name}
      onEscape={() => {
        if (!more && !help) return false;
        (more ? moreButton : helpButton).current?.focus();
        setMore(false);
        setHelp(false);
        return true;
      }}
    >
      <ul className="sn-items">
        {isDesktop ? (
          <li className="sn-all">
            <a className="sn-link" href="#/sites" onClick={() => (focusHeadingNext = true)}>
              <FrameIcon name="back" size={18} />
              <span className="sn-label">All sites</span>
            </a>
          </li>
        ) : null}
        {NAV_ITEMS.map((i) => (
          <li key={i.id} className={`sn-item${i.more ? " sn-item-more" : ""}${i.divider ? " sn-item-divider" : ""}`}>
            <a className="sn-link" href={i.href} aria-current={here === i.id ? "page" : undefined} onClick={() => (focusHeadingNext = true)}>
              <FrameIcon name={i.icon} size={18} />
              <span className="sn-label">{i.label}</span>
            </a>
          </li>
        ))}
        <li className="sn-item sn-more-button">
          <button ref={moreButton} type="button" className="sn-link" aria-expanded={more} aria-controls={moreId} aria-current={moreHasCurrent && !more ? "true" : undefined} onClick={() => setMore((m) => !m)}>
            <FrameIcon name="more" size={18} />
            <span className="sn-label">More</span>
          </button>
        </li>
      </ul>
      {/* Phone only: Photos, Settings and All sites, shown by More. */}
      <div ref={moreBox} id={moreId} className="sn-sheet" hidden={!more}>
        <ul>
          {NAV_ITEMS.filter((i) => i.more).map((i) => (
            <li key={i.id}>
              <a className="sn-link" href={i.href} aria-current={here === i.id ? "page" : undefined} onClick={() => (focusHeadingNext = true)}>
                <FrameIcon name={i.icon} size={18} />
                <span className="sn-label">{i.label}</span>
              </a>
            </li>
          ))}
          {isDesktop ? (
            <li>
              <a className="sn-link" href="#/sites" onClick={() => (focusHeadingNext = true)}>
                <FrameIcon name="back" size={18} />
                <span className="sn-label">All sites</span>
              </a>
            </li>
          ) : (
            <li>
              <a className="sn-link" href={SIGN_OUT_URL}>
                <FrameIcon name="signout" size={18} />
                <span className="sn-label">Sign out</span>
              </a>
            </li>
          )}
        </ul>
      </div>
      <div className="sn-foot">
        <button ref={helpButton} type="button" className="sn-link" aria-expanded={help} aria-controls={helpId} onClick={() => setHelp((h) => !h)}>
          <FrameIcon name="help" size={18} />
          <span className="sn-label">Help</span>
        </button>
        <div ref={helpBox} id={helpId} className="sn-help" hidden={!help}>
          <p>Changes in the editor save on their own. Visitors see them after you press Publish.</p>
          <button
            type="button"
            className="af-panel-link"
            onClick={() => {
              // The dialog gives focus back to where it was: Help, which stays when this panel closes.
              helpButton.current?.focus();
              setHelp(false);
              openKeyboardHelp();
            }}
          >
            Keyboard shortcuts
          </button>
        </div>
        {isDesktop ? null : (
          // F069: last, so a slip doesn't sign the owner out.
          <a className="sn-link" href={SIGN_OUT_URL}>
            <FrameIcon name="signout" size={18} />
            <span className="sn-label">Sign out</span>
          </a>
        )}
      </div>
      <KeyboardHelp />
    </Menu>
  );
}
