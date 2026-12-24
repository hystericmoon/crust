/**
 * F141 client mode: what a client may change on a page, and nothing else. A client never sends a page, only a list of
 * edits ("this field was X, now Y"). The browser and the server both use this file, so what the screen offers and what
 * the server accepts are the same list. Words, photos (with their description) and table cells (opening hours) are in it;
 * buttons, links, layout, colours and anything shared between pages are not. (Subpath imports keep the blocks' own
 * code out of the server.)
 */
import type { Page } from "@crust/blocks/content";
import { isMediaFile, mediaLimits, mediaSrc } from "@crust/blocks/media";
import { checkRichText, isRichText, richTextToPlain, toRichText, type RichText } from "@crust/blocks/rich-text";
import type { ComponentData, Data } from "@puckeditor/core";
import { applyQuickEdit, quickGroups, type QuickField } from "../quick/quick";

export type ClientValue = string | RichText;
export type ClientKind = "text" | "textarea" | "rich" | "image" | "alt" | "cell";

export interface ClientField {
  /** Block, and place in it: "hero:title", "hours:rows:1:2". */
  id: string;
  blockId: string;
  /** "Heading", "Card 2 of 3 · Grid of cards". */
  group: string;
  label: string;
  kind: ClientKind;
  key: string;
  list?: string;
  index?: number;
  row?: number;
  col?: number;
  value: ClientValue;
  /** Table cells: where the cell stands in the drawn table, which leaves out empty rows. */
  shownRow?: number;
  /** For a photo: the id of the field with its description. */
  altId?: string;
}

/** One change. `was` is what the client had in front of them, so a change you made meanwhile is noticed. */
export interface ClientEdit {
  id: string;
  was: ClientValue;
  now: ClientValue;
}

export const clientLimits = { edits: 300, text: 2_000, textarea: 10_000, note: 1_000, tableRows: 50, tableColumns: 8, tableCell: 300 } as const;

/** Buttons and links belong to the design: where they go and what they promise are the designer's. */
const LOCKED_KEYS = new Set(["linkLabel", "buttonLabel"]);
const LOCKED_BLOCKS = new Set(["Button"]);
const ALT_KEY = /^(alt|imageAlt)$/;

export const sameValue = (a: ClientValue | undefined, b: ClientValue | undefined): boolean =>
  a === b || (a !== undefined && b !== undefined && (isRichText(a) || isRichText(b)) && JSON.stringify(toRichText(a)) === JSON.stringify(toRichText(b)));

/** A value in plain words, for lists of changes. */
export const plainValue = (v: ClientValue): string => (typeof v === "string" ? v : richTextToPlain(v));

const isBlock = (v: unknown): v is ComponentData => typeof v === "object" && v !== null && typeof (v as ComponentData).type === "string" && typeof (v as ComponentData).props === "object";

/** Every block on the page by id, walking into sections and columns. */
function blocksById(content: unknown): Map<string, ComponentData> {
  const found = new Map<string, ComponentData>();
  const visit = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const b of list) {
      if (!isBlock(b)) continue;
      const id = b.props.id;
      if (typeof id === "string" && id && !found.has(id)) found.set(id, b);
      for (const v of Object.values(b.props)) if (Array.isArray(v) && v.some(isBlock)) visit(v);
    }
  };
  visit(content);
  return found;
}

/** A table's cells as saved, tidied the way the Table block does, without leaving out empty rows. */
const rawCells = (rows: unknown): string[][] =>
  (Array.isArray(rows) ? rows : [])
    .slice(0, clientLimits.tableRows)
    .map((r) => (Array.isArray(r) ? r : []).slice(0, clientLimits.tableColumns).map((v) => (typeof v === "string" ? v : "").replace(/\s+/g, " ").trim().slice(0, clientLimits.tableCell)));

const fromQuick = (f: QuickField, group: string): ClientField => ({
  id: f.id,
  blockId: f.blockId,
  group,
  label: f.label,
  kind: ALT_KEY.test(f.key) ? "alt" : f.kind,
  key: f.key,
  ...(f.list !== undefined ? { list: f.list, index: f.index } : {}),
  value: f.kind === "rich" ? toRichText(f.rich) : f.value,
});

/** Everything a client may change on a page, in reading order. */
export function clientFields(page: Page): ClientField[] {
  const data = page.puck as Data;
  const blocks = blocksById(data.content);
  const fields: ClientField[] = [];
  const seen = new Set<string>();
  const add = (f: ClientField) => {
    if (!seen.has(f.id)) fields.push(f);
    seen.add(f.id);
  };
  const cells = (block: ComponentData) => {
    const id = String(block.props.id);
    const grid = rawCells(block.props.rows);
    // The drawn table leaves out empty rows and the empty columns at the end; so does this list, but ids keep the saved place.
    const width = Math.max(0, ...grid.map((r) => r.reduce((n, v, i) => (v ? i + 1 : n), 0)));
    let shownRow = 0;
    grid.forEach((row, r) => {
      if (!row.some(Boolean)) return;
      for (let c = 0; c < width; c++)
        add({ id: `${id}:rows:${r}:${c}`, blockId: id, group: "Table", label: `Row ${shownRow + 1}, column ${c + 1}`, kind: "cell", key: "rows", row: r, col: c, shownRow, value: row[c] ?? "" });
      shownRow++;
    });
  };
  for (const g of quickGroups(data)) {
    const block = blocks.get(g.blockId);
    if (!block || LOCKED_BLOCKS.has(block.type)) continue;
    for (const f of g.fields) {
      if (LOCKED_KEYS.has(f.key)) continue;
      const field = fromQuick(f, g.title);
      if (f.kind !== "image" || !f.altKey) {
        add(field);
        continue;
      }
      // A photo and its description change together; some blocks list no field of its own for the description.
      const altId = f.id.slice(0, f.id.length - f.key.length) + f.altKey;
      add({ ...field, altId });
      const holder = f.list !== undefined ? ((block.props[f.list] as Record<string, unknown>[] | undefined)?.[f.index!] ?? {}) : block.props;
      const alt = holder[f.altKey];
      add({ ...field, id: altId, key: f.altKey, label: "Photo description", kind: "alt", value: typeof alt === "string" ? alt : "" });
    }
    if (block.type === "Table") cells(block);
  }
  return fields;
}

/** A photo in the site's own library: a client can't point a page at another website. */
const isLibraryPhoto = (v: string) => v.startsWith(mediaSrc("")) && isMediaFile(v.slice(mediaSrc("").length));

const linksIn = (v: unknown) => new Set(toRichText(v).blocks.flatMap((b) => (b.type === "p" ? b.children : b.items.flat())).flatMap((s) => (s.href ? [s.href] : [])));

function valueProblem(field: ClientField, value: unknown): string | null {
  const name = `${field.group}, ${field.label}`;
  if (field.kind === "rich") {
    if (!isRichText(value)) return `${name}: these aren't words cRust can keep.`;
    const problems = checkRichText(value);
    if (problems.length) return `${name}: ${problems[0]}`;
    // Where a link goes is the designer's: words may change around the links that are there, new addresses may not come in.
    const known = linksIn(field.value);
    return [...linksIn(value)].every((href) => known.has(href)) ? null : `${name}: links are looked after by your designer. Ask for one in the note.`;
  }
  if (typeof value !== "string") return `${name}: these aren't words cRust can keep.`;
  if (field.kind === "image") return isLibraryPhoto(value) ? null : `${name}: choose a photo from this site's photos.`;
  const max = { textarea: clientLimits.textarea, alt: mediaLimits.alt, cell: clientLimits.tableCell, text: clientLimits.text }[field.kind];
  if (field.kind === "cell" && value !== value.replace(/\s+/g, " ").trim()) return `${name}: this has line breaks or extra spaces.`;
  return value.length > max ? `${name}: this is longer than ${max} characters.` : null;
}

export type CheckedEdits = { ok: true; edits: ClientEdit[] } | { ok: false; problem: string };

/**
 * The server's lock. Every edit has to name a field a client may change on this page, with a value that fits it;
 * one that doesn't refuses the whole list. Edits that change nothing are left out.
 */
export function checkEdits(page: Page, edits: unknown): CheckedEdits {
  if (!Array.isArray(edits)) return { ok: false, problem: "The changes are missing." };
  if (edits.length > clientLimits.edits) return { ok: false, problem: `That's more than ${clientLimits.edits} changes at once.` };
  const fields = new Map(clientFields(page).map((f) => [f.id, f]));
  const kept: ClientEdit[] = [];
  const seen = new Set<string>();
  for (const e of edits as Partial<ClientEdit>[]) {
    const field = typeof e?.id === "string" ? fields.get(e.id) : undefined;
    if (!field) return { ok: false, problem: "One of these changes is to a part your designer looks after, or that isn't on the page any more." };
    if (seen.has(field.id)) return { ok: false, problem: "The same part is in the list twice." };
    seen.add(field.id);
    if (sameValue(field.value, e.now)) continue;
    const problem = valueProblem(field, e.now);
    if (problem) return { ok: false, problem };
    // What it was is only words to compare with: anything odd counts as "what is there now".
    const was = typeof e.was === "string" || (isRichText(e.was) && !checkRichText(e.was).length) ? e.was : field.value;
    kept.push({ id: field.id, was, now: e.now! });
  }
  return { ok: true, edits: kept };
}

/** The page with one field set. */
function setField(page: Page, field: ClientField, value: ClientValue): Page {
  const data = page.puck as Data;
  if (field.kind !== "cell") return { ...page, puck: applyQuickEdit(data, field, value) as Page["puck"] };
  const rows = rawCells(blocksById(data.content).get(field.blockId)?.props.rows);
  const row = rows[field.row!];
  if (!row) return page;
  while (row.length <= field.col!) row.push("");
  row[field.col!] = value as string;
  return { ...page, puck: applyQuickEdit(data, { blockId: field.blockId, key: "rows" }, rows as unknown as string) as Page["puck"] };
}

/** The page with the edits on it. Parts that are gone are left alone. */
export function applyEdits(page: Page, edits: readonly ClientEdit[]): Page {
  const fields = new Map(clientFields(page).map((f) => [f.id, f]));
  return edits.reduce((p, e) => {
    const field = fields.get(e.id);
    return field ? setField(p, field, e.now) : p;
  }, page);
}

export interface ReviewLine extends ClientEdit {
  field: ClientField | null;
  /**
   * "ready": goes on as it is. "conflict": this part changed since the client saw it, so someone has to choose.
   * "done": the page says this already. "gone": the part isn't on the page any more.
   */
  state: "ready" | "conflict" | "done" | "gone";
  /** What the page says now. */
  current: ClientValue;
}

/** Each change next to the page as it is now. */
export function reviewEdits(page: Page, edits: readonly ClientEdit[]): ReviewLine[] {
  const fields = new Map(clientFields(page).map((f) => [f.id, f]));
  return edits.map((e) => {
    const field = fields.get(e.id) ?? null;
    if (!field) return { ...e, field, state: "gone", current: e.was };
    const state = sameValue(field.value, e.now) ? "done" : sameValue(field.value, e.was) ? "ready" : "conflict";
    return { ...e, field, state, current: field.value };
  });
}
