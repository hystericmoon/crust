/**
 * F138: what a change was, in a few words, for "Undid: Primary colour". `key` is the same for changes to the same
 * thing, so a burst of typing or a colour being dragged is one step.
 */
import { colorRoleInfo, colorRoles, matchingLook, sectionStyleIds, sectionStyleNames, sectionStylesOf, type SiteChrome, type SiteTokens } from "@crust/blocks";
import type { ComponentData, Config, Data } from "@puckeditor/core";

export interface SiteSnapshot {
  tokens: SiteTokens;
  chrome: SiteChrome;
}
export interface Change {
  key: string;
  label: string;
}

export const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
type Loose = Record<string, unknown>;
export const changedKeys = (a: object | undefined, b: object | undefined) =>
  [...new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])].filter((k) => !same((a as Loose | undefined)?.[k], (b as Loose | undefined)?.[k]));

const styleLabels: Record<string, string> = {
  typeScale: "text sizes",
  headingWeight: "heading weight",
  headingTracking: "heading spacing",
  displayWeight: "large heading weight",
  displayTracking: "large heading spacing",
  labelStyle: "label style",
  buttonShape: "button shape",
  cardStyle: "card style",
  photoText: "text on photos",
  linkStyle: "link style",
  motion: "motion",
};
const headerLabels: Record<string, string> = {
  show: "showing the header",
  logo: "header logo",
  cta: "header button",
  sticky: "header staying on screen",
  style: "header style",
  search: "header search link",
  layout: "header layout",
  overHero: "header over the first photo",
  topBar: "top bar",
  placeholder: "keeping sample words in the header",
};
const footerLabels: Record<string, string> = {
  show: "showing the footer",
  text: "footer text",
  columns: "footer links",
  copyright: "copyright line",
  style: "footer style",
  kind: "footer type",
  section: "footer section",
  placeholder: "keeping sample words in the footer",
};

/** "new menu link", "removed menu link" or "menu", counting links inside dropdowns too. */
function menuLabel(a: SiteChrome["header"]["menu"], b: SiteChrome["header"]["menu"]): string {
  const count = (menu: SiteChrome["header"]["menu"]) => menu.reduce((n, l) => n + 1 + (l.children?.length ?? 0), 0);
  const grew = count(b) - count(a);
  return grew === 1 ? "new menu link" : grew === -1 ? "removed menu link" : "menu";
}

function styleChanges(a: SiteTokens, b: SiteTokens): Change[] {
  const list: Change[] = [];
  for (const role of colorRoles) {
    if (a.colors[role] !== b.colors[role]) list.push({ key: `colour.${role}`, label: `${colorRoleInfo[role].name} colour` });
  }
  if (a.fonts.heading !== b.fonts.heading) list.push({ key: "font.heading", label: "heading font" });
  if (a.fonts.body !== b.fonts.body) list.push({ key: "font.body", label: "body font" });
  for (const step of changedKeys(a.spacing, b.spacing)) list.push({ key: `spacing.${step}`, label: `${step.toUpperCase()} spacing` });
  if (a.radius !== b.radius) list.push({ key: "radius", label: "corner radius" });
  if (a.maxWidth !== b.maxWidth) list.push({ key: "maxWidth", label: "page width" });
  for (const k of changedKeys(a.style, b.style)) list.push({ key: `style.${k}`, label: styleLabels[k] ?? "styles" });
  const [was, now] = [sectionStylesOf(a), sectionStylesOf(b)];
  for (const id of sectionStyleIds) if (!same(was[id], now[id])) list.push({ key: `section.${id}`, label: `${sectionStyleNames[id]} sections` });
  return list;
}

function chromeChanges(a: SiteChrome, b: SiteChrome): Change[] {
  return [
    ...changedKeys(a.header, b.header).map((k) => ({ key: `header.${k}`, label: k === "menu" ? menuLabel(a.header.menu, b.header.menu) : headerLabels[k] ?? "header" })),
    ...changedKeys(a.footer, b.footer).map((k) => ({ key: `footer.${k}`, label: footerLabels[k] ?? "footer" })),
  ];
}

/** Null when nothing changed. */
export function describeSite(before: SiteSnapshot, after: SiteSnapshot): Change | null {
  const styles = styleChanges(before.tokens, after.tokens);
  const chrome = chromeChanges(before.chrome, after.chrome);
  const all = [...styles, ...chrome];
  if (all.length === 0) return null;
  const key = all.map((c) => c.key).join("|");
  if (all.length === 1) return { key, label: all[0]!.label };
  const every = (start: string) => all.every((c) => c.key.startsWith(start));
  if (every("colour.")) return { key, label: "colours" };
  if (every("font.")) return { key, label: "fonts" };
  if (every("header.")) return { key, label: "header" };
  if (every("footer.")) return { key, label: "footer" };
  if (chrome.length === 0) {
    const look = matchingLook(after.tokens);
    // Several values at once that land on a card of the Style library: that card was picked.
    return { key, label: look ? `${look.look.name} ${look.variation.name} style` : "styles" };
  }
  return { key, label: styles.length ? "styles, header and footer" : "header and footer" };
}

/**
 * `chrome` with only what changed between `from` and `to` taken from `to`: anything else that changed since
 * (a menu link following a renamed page, say) stays.
 */
export function patchChrome(chrome: SiteChrome, from: SiteChrome, to: SiteChrome): SiteChrome {
  const next = { header: { ...chrome.header }, footer: { ...chrome.footer } };
  for (const part of ["header", "footer"] as const) {
    for (const k of changedKeys(from[part], to[part])) {
      const value = (to[part] as unknown as Loose)[k];
      if (value === undefined) delete (next[part] as unknown as Loose)[k];
      else (next[part] as unknown as Loose)[k] = value;
    }
  }
  return next;
}

// --- The page ---------------------------------------------------------------

export interface Placed {
  item: ComponentData;
  /** The block it is in, or "" for the page itself. */
  parent: string;
  own: Loose;
}

const isBlocks = (v: unknown): v is ComponentData[] =>
  Array.isArray(v) && v.length > 0 && v.every((x) => x && typeof x === "object" && typeof (x as ComponentData).type === "string" && !!(x as ComponentData).props);

export function blocksOf(data: Data): Map<string, Placed> {
  const found = new Map<string, Placed>();
  const walk = (items: ComponentData[], parent: string) => {
    for (const item of items) {
      const own: Loose = {};
      const inside: ComponentData[][] = [];
      for (const [k, v] of Object.entries(item.props)) {
        if (isBlocks(v)) inside.push(v);
        else if (!(Array.isArray(v) && v.length === 0)) own[k] = v;
      }
      const id = String(item.props.id);
      found.set(id, { item, parent, own });
      inside.forEach((list) => walk(list, id));
    }
  };
  walk((data.content ?? []) as ComponentData[], "");
  Object.values(data.zones ?? {}).forEach((list) => walk(list as ComponentData[], ""));
  return found;
}

/** Null when the two are the same page. */
export function describePage(before: Data, after: Data, config: Config): string | null {
  if (same(before, after)) return null;
  const [was, now] = [blocksOf(before), blocksOf(after)];
  const name = (p: Placed) => config.components[p.item.type]?.label ?? p.item.type;
  // A block inside a new (or deleted) block came (or went) with it.
  const outer = (list: [string, Placed][], other: Map<string, Placed>) => list.filter(([, p]) => !p.parent || other.has(p.parent));
  const added = outer([...now].filter(([id]) => !was.has(id)), was);
  const gone = outer([...was].filter(([id]) => !now.has(id)), now);
  if (added.length && gone.length) return "replaced blocks";
  if (added.length) return added.length === 1 ? `new ${name(added[0]![1])}` : `${added.length} new blocks`;
  if (gone.length) return gone.length === 1 ? `deleted ${name(gone[0]![1])}` : `${gone.length} deleted blocks`;

  const edited = [...now].filter(([id, p]) => !same(was.get(id)!.own, p.own));
  if (edited.length === 1) {
    const [id, p] = edited[0]!;
    const keys = changedKeys(was.get(id)!.own, p.own).filter((k) => k !== "placeholder");
    const field = keys.length === 1 ? (config.components[p.item.type]?.fields as Record<string, { label?: string }> | undefined)?.[keys[0]!]?.label : undefined;
    return field ? `${name(p)}, ${field}` : name(p);
  }
  if (edited.length > 1) return `${edited.length} blocks`;
  if (!same(before.root, after.root)) return "page settings";
  const moved = [...now].find(([id, p]) => was.get(id)!.parent !== p.parent);
  return moved ? `moved ${name(moved[1])}` : "moved block";
}
