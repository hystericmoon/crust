/**
 * F112 part B: the checks the Publish place can make before publishing, from what the builder already knows.
 * Publishing itself checks the same photos again (a photo without alt text stops it), so this says so first.
 */

import type { EveryPageItem } from "../placeholders/every-page";

/** Photo fields and the alt text field that goes with each (the same pairs as media/fields.ts). */
const PHOTO_ALT: [photo: string, alt: string][] = [
  ["src", "alt"],
  ["imageSrc", "imageAlt"],
];

/** A photo on the page with no description: the block it is in, and the field to fill in. */
export interface MissingAlt {
  /** The block's id. */
  id: string;
  type: string;
  /** The alt field's name, such as "alt" or "imageAlt". */
  field: string;
  /** For a photo in one of the block's lists (a slide, a card): the list's field and the item's place in it. */
  list?: { field: string; index: number };
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isBlock = (v: unknown): v is { type: string; props: Obj } => isObj(v) && typeof v.type === "string" && isObj(v.props);
const filled = (v: unknown) => typeof v === "string" && v.trim() !== "";

function missingIn(props: Obj): string[] {
  return PHOTO_ALT.filter(([photo, alt]) => alt in props && filled(props[photo]) && !filled(props[alt])).map(([, alt]) => alt);
}

/** Every photo without alt text, in page order, inside sections and columns too. */
export function findMissingAlt(blocks: unknown): MissingAlt[] {
  const out: MissingAlt[] = [];
  const visit = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const b of list) {
      if (!isBlock(b)) continue;
      const id = typeof b.props.id === "string" ? b.props.id : "";
      for (const field of missingIn(b.props)) out.push({ id, type: b.type, field });
      for (const [key, value] of Object.entries(b.props).sort(([a], [z]) => a.localeCompare(z, "en", { numeric: true }))) {
        if (!Array.isArray(value)) continue;
        if (value.some(isBlock)) visit(value);
        else
          value.forEach((item, index) => {
            if (isObj(item)) for (const field of missingIn(item)) out.push({ id, type: b.type, field, list: { field: key, index } });
          });
      }
    }
  };
  visit(blocks);
  return out;
}

/** Where a Fix goes: a block's field (selected, its settings open) or the page's own settings. */
export type CheckFix = { kind: "block"; id: string; field?: string; list?: { field: string; index: number } } | { kind: "page"; field: "description" } | { kind: "everyPage"; item: EveryPageItem };

/** One line in the checks: a problem with a way to it, or a pass. */
export interface Check {
  key: string;
  ok: boolean;
  title: string;
  detail: string;
  fix?: CheckFix;
  /** What Fix says to a screen reader, such as "Fix: photo description in Image". Starts with the visible "Fix". */
  fixLabel?: string;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export interface CheckInput {
  /** The page's sections (Puck's content, columns inside their blocks' props). */
  content: unknown;
  /** The page's own summary for search, and the site's default one that fills in for it (F094). */
  description: string;
  siteDescription?: string;
  /** The block's name in the owner's words. */
  nameOf: (type: string) => string;
  /** The page's things to replace (F046), from findPlaceholders. */
  placeholders: { id: string; type: string; preview: string; fields: unknown[] }[];
  /** F137: and those in the header, top bar and footer. */
  everyPage?: EveryPageItem[];
}

/**
 * The checks for this page, problems first in page order, then what passed. The same rules publishing applies
 * (crust-publish stops without a summary; every photo needs a description; sample content waits), said before.
 */
export function pageChecks({ content, description, siteDescription = "", nameOf, placeholders, everyPage = [] }: CheckInput): Check[] {
  const out: Check[] = [];
  const hasSummary = description.trim() !== "" || siteDescription.trim() !== "";
  out.push(
    hasSummary
      ? { key: "summary", ok: true, title: "Summary for search", detail: description.trim() ? "This page has its own." : "The site's default fills in." }
      : {
          key: "summary",
          ok: false,
          title: "Add a summary for search",
          detail: "Publishing stops without one. Search engines show it under the page's name.",
          fix: { kind: "page", field: "description" },
          fixLabel: "Fix: the page's summary for search",
        },
  );
  const missing = findMissingAlt(content);
  if (!missing.length) out.push({ key: "alt", ok: true, title: "Photo descriptions", detail: "Every photo has one." });
  missing.forEach((m, i) => {
    const where = `${nameOf(m.type)}${m.list ? `, item ${m.list.index + 1}` : ""}`;
    out.push({
      key: `alt:${m.id}:${m.list ? `${m.list.field}.${m.list.index}.` : ""}${m.field}:${i}`,
      ok: false,
      title: "A photo needs a description",
      detail: `In ${where}. People who can't see it hear the description.`,
      fix: { kind: "block", id: m.id, field: m.field, ...(m.list ? { list: m.list } : {}) },
      fixLabel: `Fix: photo description in ${where}`,
    });
  });
  if (!placeholders.length && !everyPage.length) out.push({ key: "samples", ok: true, title: "Sample content", detail: "Nothing from the template is left." });
  for (const item of everyPage)
    out.push({
      key: `sample:every:${item.key}`,
      ok: false,
      title: "Sample content on every page",
      detail: `${item.text}. Publishing waits until it's replaced or kept.`,
      fix: { kind: "everyPage", item },
      fixLabel: `Fix: ${item.name}`,
    });
  placeholders.forEach((p, i) => {
    const where = `${nameOf(p.type)}${p.preview ? ` ${p.preview}` : ""}`;
    out.push({
      key: `sample:${p.id}:${i}`,
      ok: false,
      title: "Sample content to replace",
      detail: `${where}. Publishing waits until it's replaced or kept.`,
      fix: { kind: "block", id: p.id },
      fixLabel: `Fix: sample content in ${where}`,
    });
  });
  return [...out.filter((c) => !c.ok), ...out.filter((c) => c.ok)];
}
