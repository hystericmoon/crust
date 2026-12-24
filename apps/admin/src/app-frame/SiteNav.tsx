/**
 * F100: the left menu inside a site (level 2 of the two-level menu,
 * DECISIONS 2026-11-25). "← All sites" (desktop app only), then Pages, Posts,
 * Photos, and Design, Settings; Help and Sign out at the foot.
 * F142: one shape on every screen, the editor included. It is wide or folded to
 * icons only when the person presses the button at its top (menu-size.ts).
 * One nav landmark named "Site". On a phone: a bottom bar with the same five
 * (F144; All sites and Sign out are at the end of the Settings screen there).
 */
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { KeyboardHelp, openKeyboardHelp } from "../keyboard/KeyboardHelp";
import { SIGN_OUT_URL } from "../sign-out";
import { FrameIcon, type FrameIconName } from "./icons";
import { setMenuFolded, useMenuFolded } from "./menu-size";
import { useAppFrame } from "./AppTopBar";

export type NavId = "pages" | "posts" | "media" | "design" | "settings";
export type NavMode = "list" | "all";
export type AllId = "sites" | "templates" | "settings";

interface Item {
  id: NavId;
  label: string;
  href: string;
  icon: FrameIconName;
  /** A line above it: what follows is about the whole site, not its content. */
  divider?: boolean;
}

/** The places of the editor's "Your site" list. F144, F145: what every page shares is on the Design screen. */
export const SITE_PLACES = ["pages", "blog", "media", "help"] as const;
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
export const SETTINGS_GROUPS = ["address", "people"] as const;
export type SettingsGroup = (typeof SETTINGS_GROUPS)[number];
const groupOf = (hash: string) => new URLSearchParams(hash.split("?")[1] ?? "").get("group");
export const settingsGroup = (hash: string): SettingsGroup | undefined => SETTINGS_GROUPS.find((g) => g === groupOf(hash));

/** The rows of the Design screen: five for the look (F144), three for what is used in several places (F145). */
export const DESIGN_PARTS = ["styles", "colours", "fonts", "shapes", "header", "special-pages", "shared", "templates"] as const;
export type DesignPart = (typeof DESIGN_PARTS)[number];
/** What an address can open there: a row, or one group inside a row. */
const DESIGN_GROUPS = {
  styles: "styles",
  "theme-pack": "styles",
  colours: "colours",
  "section-styles": "colours",
  fonts: "fonts",
  shapes: "shapes",
  buttons: "shapes",
  cards: "shapes",
  links: "shapes",
  spacing: "shapes",
  motion: "shapes",
  header: "header",
  "site-header": "header",
  footer: "header",
  "special-pages": "special-pages",
  shared: "shared",
  templates: "templates",
  "save-template": "templates",
} as const satisfies Record<string, DesignPart>;
export type DesignGroup = keyof typeof DESIGN_GROUPS;
export const designPartOf = (group: DesignGroup): DesignPart => DESIGN_GROUPS[group];
const isDesignGroup = (g: string | null): g is DesignGroup => g !== null && Object.hasOwn(DESIGN_GROUPS, g);

/** The Design screen, on a row or group; `field` gets the keyboard. ("#/design?kind=…" is a page design.) */
export function designScreenHref(group?: DesignGroup, field?: string): string {
  return `#/design${group ? `?part=${group}${field ? `&field=${encodeURIComponent(field)}` : ""}` : ""}`;
}
export function designScreen(hash: string): { group?: DesignGroup; field?: string } {
  const q = new URLSearchParams(hash.split("?")[1] ?? "");
  const part = q.get("part");
  return isDesignGroup(part) ? { group: part, field: q.get("field") ?? undefined } : {};
}

/** Names the old settings groups and editor places had, where they differ. */
const OLD_GROUPS: Record<string, DesignGroup> = { presets: "styles", typography: "fonts", shape: "spacing", header: "site-header", template: "save-template", designs: "special-pages" };

/**
 * An address from before a screen moved, and where it leads now; null for any other address. F117: #/settings?group=x
 * was the old Site settings screen, then the editor's "Your site" list had it all. F143: Settings and People are the
 * Settings screen. F144: header, footer and the look are the Design screen. F145: so are page designs, shared sections,
 * templates and theme packs.
 */
export function legacySettingsHash(hash: string): string | null {
  const design = (name: string | null) => {
    const group = OLD_GROUPS[name ?? ""] ?? name;
    return designScreenHref(isDesignGroup(group) ? group : undefined);
  };
  if (hash.startsWith("#/edit")) {
    const place = new URLSearchParams(hash.split("?")[1] ?? "").get("place");
    if (place === "settings") return "#/settings";
    if (place === "people") return "#/settings?group=people";
    return ["look", "header", "footer", "shared", "designs"].includes(place ?? "") ? design(place) : null;
  }
  if (!hash.startsWith("#/settings")) return null;
  const group = groupOf(hash);
  if (settingsGroup(hash) || (group === null && /^#\/settings\/?(\?|$)/.test(hash))) return null;
  return design(group);
}

export const NAV_ITEMS: Item[] = [
  { id: "pages", label: "Pages", href: "#/", icon: "pages" },
  { id: "posts", label: "Posts", href: "#/posts", icon: "blog" },
  { id: "media", label: "Photos", href: "#/media", icon: "media" },
  { id: "design", label: "Design", href: designScreenHref(), icon: "brush", divider: true },
  { id: "settings", label: "Settings", href: "#/settings", icon: "site" },
];

/** Which menu item a screen belongs to (null: none, like the all-sites screen). */
export function navCurrent(hash: string): NavId | null {
  const h = legacySettingsHash(hash) ?? (hash || "#/");
  if (h.startsWith("#/sites")) return null;
  if (h.startsWith("#/posts") || h.startsWith("#/post?")) return "posts";
  if (h.startsWith("#/media")) return "media";
  // F145: page designs, shared sections and templates are part of Design.
  if (["#/design", "#/section?", "#/templates"].some((d) => h.startsWith(d))) return "design";
  if (h.startsWith("#/settings")) return "settings";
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
  const [help, setHelp] = useState(false);
  const helpId = useId();
  const helpBox = useRef<HTMLDivElement>(null);
  const helpButton = useRef<HTMLButtonElement>(null);

  // Help closes on Escape, on any move and on a press elsewhere.
  useEffect(() => setHelp(false), [live]);
  useEffect(() => {
    if (!help) return;
    const onAway = (e: Event) => {
      if (![helpBox.current, helpButton.current].some((el) => el?.contains(e.target as Node))) setHelp(false);
    };
    document.addEventListener("pointerdown", onAway);
    document.addEventListener("focusin", onAway);
    return () => {
      document.removeEventListener("pointerdown", onAway);
      document.removeEventListener("focusin", onAway);
    };
  }, [help]);

  return (
    <Menu
      label="Site"
      name={name}
      onEscape={() => {
        if (!help) return false;
        helpButton.current?.focus();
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
          <li key={i.id} className={`sn-item${i.divider ? " sn-item-divider" : ""}`}>
            <a className="sn-link" href={i.href} aria-current={here === i.id ? "page" : undefined} onClick={() => (focusHeadingNext = true)}>
              <FrameIcon name={i.icon} size={18} />
              <span className="sn-label">{i.label}</span>
            </a>
          </li>
        ))}
      </ul>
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
