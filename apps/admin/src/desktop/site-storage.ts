/**
 * The desktop app shows every site in the same window, and the window has
 * one browser storage. What the builder keeps there (drafts, header, colours,
 * name, address) belongs to one site, so it's put aside when another site
 * opens and brought back with its own. The site folder stays the truth: only
 * what may not be saved there yet is worth keeping.
 */
const OPEN_KEY = "crust:open-site";
const ASIDE = "crust:site/";

const DRAFT = /^crust:(page|post|design):/;
/** In content/site.json as soon as they're saved. */
const SETTINGS = "crust:draft:";
const OTHERS = ["crust:sections", "crust:my-layouts", "crust:template-base", "crust:before-template"];
const isSiteKey = (key: string) => DRAFT.test(key) || key.startsWith(SETTINGS) || OTHERS.includes(key);
const aside = (id: string) => `${ASIDE}${encodeURIComponent(id)}/`;

const keysOf = (s: Storage) => Array.from({ length: s.length }, (_, i) => s.key(i)).filter((k): k is string => k !== null);

function move(s: Storage, from: string, to: string) {
  const value = s.getItem(from);
  if (value === null) return;
  // Removed first, so a nearly full storage still has room for it.
  s.removeItem(from);
  s.setItem(to, value);
}

function isSavedDraft(s: Storage, key: string): boolean {
  try {
    return DRAFT.test(key) && (JSON.parse(s.getItem(key)!) as { savedToGitHub?: boolean }).savedToGitHub === true;
  } catch {
    return false;
  }
}

/** Before the builder starts: makes the window's storage the open site's own. */
export function openSiteStorage(id: string) {
  try {
    const s = localStorage;
    const before = s.getItem(OPEN_KEY);
    if (before === id) return;
    for (const key of keysOf(s).filter(isSiteKey)) {
      // Before this existed nobody noted whose copy it was. Settings and saved drafts are in the site's folder, so start from there.
      if (isSavedDraft(s, key) || (before === null && key.startsWith(SETTINGS))) s.removeItem(key);
      else if (before !== null) move(s, key, aside(before) + key);
    }
    for (const key of keysOf(s).filter((k) => k.startsWith(aside(id)))) move(s, key, key.slice(aside(id).length));
    s.setItem(OPEN_KEY, id);
  } catch {
    // Storage unavailable: the builder reads the site folder.
  }
}

/** A renamed site keeps what was put aside for it. Its name in the settings copy follows. */
export function renameSiteStorage(from: string, to: string, name: string) {
  try {
    const s = localStorage;
    const open = s.getItem(OPEN_KEY) === from;
    if (from !== to) {
      for (const key of keysOf(s).filter((k) => k.startsWith(aside(from)))) move(s, key, aside(to) + key.slice(aside(from).length));
      if (open) s.setItem(OPEN_KEY, to);
    }
    const details = `${open ? "" : aside(to)}crust:draft:details`;
    const raw = s.getItem(details);
    if (raw) s.setItem(details, JSON.stringify({ ...(JSON.parse(raw) as object), name }));
  } catch {
    // Nothing kept.
  }
}

/** A new site never starts with what an earlier site of the same name left behind. */
export function forgetSiteStorage(id: string) {
  try {
    const s = localStorage;
    for (const key of keysOf(s).filter((k) => k.startsWith(aside(id)))) s.removeItem(key);
    if (s.getItem(OPEN_KEY) === id) {
      for (const key of keysOf(s).filter(isSiteKey)) s.removeItem(key);
      s.removeItem(OPEN_KEY);
    }
  } catch {
    // Nothing kept.
  }
}
