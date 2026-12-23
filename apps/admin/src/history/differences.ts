/**
 * F140: how two versions of a page differ, in words and as the blocks to point out on each side. Differences are never
 * shown by colour alone (WCAG 1.4.1), so everything outlined on the page is also a line here.
 */
import { config, isRichText, type Page, type RichSpan } from "@crust/blocks";
import type { ComponentData, Config, Data } from "@puckeditor/core";
import { plainHint } from "../page-drawing/tree";
import { toPuckData } from "../pages/store";
import { blocksOf, changedKeys, same, type Placed } from "../undo/describe";

export interface Difference {
  /** A whole sentence: "Heading was “Supper by the oven”, now “Come and eat”". */
  text: string;
  /** For the list of versions: "Heading", "new Card". */
  short: string;
  /** The block to outline then, and now; null when it isn't there, or when it isn't a block (the page's title). */
  then: string | null;
  now: string | null;
}

const blocksConfig = config as unknown as Config;
type Loose = Record<string, unknown>;

/** Words from a field: plain text, or a rich text's letters. */
function words(value: unknown): string {
  if (isRichText(value)) {
    const line = (spans: RichSpan[]) => spans.map((s) => s.text).join("");
    return plainHint(value.blocks.map((b) => (b.type === "p" ? line(b.children) : b.items.map(line).join(", "))).join(" "));
  }
  return plainHint(value);
}

const HINTS = ["title", "heading", "text", "label", "quote", "name", "caption", "alt"];
const wordsOf = (props: Loose): string => {
  for (const key of HINTS) {
    const found = words(props[key]);
    if (found) return found;
  }
  return "";
};

/** Fields whose words can be quoted as they are; the others hold ids and choices ("lg", "/media/a.jpg"). */
const QUOTED = new Set(["text", "textarea"]);
const ADDRESS = /src$|href$|image$|url$|^id$/i;

/** The ids that are out of order: everything outside the longest run that kept its order. */
function outOfOrder(was: string[], now: string[]): string[] {
  const place = new Map(was.map((id, i) => [id, i]));
  const kept = now.filter((id) => place.has(id));
  const best: { length: number; before: number }[] = [];
  kept.forEach((id, i) => {
    let [length, before] = [1, -1];
    for (let j = 0; j < i; j++) {
      if (place.get(kept[j]!)! < place.get(id)! && best[j]!.length + 1 > length) [length, before] = [best[j]!.length + 1, j];
    }
    best.push({ length, before });
  });
  const inOrder = new Set<string>();
  let at = best.reduce((top, b, i) => (top < 0 || b.length > best[top]!.length ? i : top), -1);
  while (at >= 0) {
    inOrder.add(kept[at]!);
    at = best[at]!.before;
  }
  return kept.filter((id) => !inOrder.has(id));
}

/** Every list of blocks on the page, by where it is: "" for the page, "<block>:<field>" inside a block. */
function listsOf(data: Data): Map<string, string[]> {
  const lists = new Map<string, string[]>();
  const walk = (items: ComponentData[], where: string) => {
    lists.set(where, items.map((i) => String(i.props.id)));
    for (const item of items) {
      for (const [k, v] of Object.entries(item.props)) {
        if (Array.isArray(v) && v.length && v.every((x) => x && typeof x === "object" && typeof (x as ComponentData).type === "string" && (x as ComponentData).props)) {
          walk(v as ComponentData[], `${String(item.props.id)}:${k}`);
        }
      }
    }
  };
  walk((data.content ?? []) as ComponentData[], "");
  Object.entries(data.zones ?? {}).forEach(([zone, list]) => walk(list as ComponentData[], zone));
  return lists;
}

/** In the order they are met on the page as it is now, then what is gone, then the page's own details. */
export function differences(thenPage: Page, nowPage: Page): Difference[] {
  // Read the way the editor reads them, so an older way of storing the same words isn't a difference.
  const [a, b] = [toPuckData(thenPage), toPuckData(nowPage)];
  const [was, now] = [blocksOf(a), blocksOf(b)];
  const name = (p: Placed) => blocksConfig.components[p.item.type]?.label ?? p.item.type;
  const named = (p: Placed) => {
    const hint = wordsOf(p.item.props as Loose);
    return hint ? `${name(p)} “${hint}”` : name(p);
  };
  const [wasLists, nowLists] = [listsOf(a), listsOf(b)];
  const listOf = (lists: Map<string, string[]>) => new Map([...lists].flatMap(([where, ids]) => ids.map((id) => [id, where] as const)));
  const [wasIn, nowIn] = [listOf(wasLists), listOf(nowLists)];
  const moved = new Set([...nowLists].flatMap(([where, ids]) => outOfOrder((wasLists.get(where) ?? []).filter((id) => nowIn.get(id) === where), ids)));

  const list: Difference[] = [];
  for (const [id, p] of now) {
    const old = was.get(id);
    if (!old || old.item.type !== p.item.type) {
      // A block inside a new block came with it.
      if (!p.parent || was.has(p.parent)) list.push({ text: `${named(p)} wasn’t there`, short: `new ${name(p)}`, then: null, now: id });
      continue;
    }
    const keys = changedKeys(old.own, p.own).filter((k) => k !== "placeholder");
    const label = (k: string) => (blocksConfig.components[p.item.type]?.fields as Record<string, { label?: string; type?: string }> | undefined)?.[k];
    if (keys.length) {
      const k = keys[0]!;
      const [before, after] = [words(old.own[k]), words(p.own[k])];
      const quotable = keys.length === 1 && !ADDRESS.test(k) && (QUOTED.has(label(k)?.type ?? "") || HINTS.includes(k) || isRichText(p.own[k]));
      const field = label(k)?.label;
      const what = !field || field.toLowerCase() === name(p).toLowerCase() || k === "text" ? name(p) : `${name(p)}, ${field.toLowerCase()}`;
      // The same first words mean the change is further on: quoting both would show no difference.
      const text =
        quotable && before !== after
          ? `${what} ${before ? `was “${before}”` : "was empty"}, ${after ? `now “${after}”` : "now empty"}`
          : keys.length === 1 && field && what !== name(p)
            ? `${named(p)}: ${field.toLowerCase()} changed`
            : keys.length === 1 && quotable
              ? `${named(p)}: words changed`
              : `${named(p)}: ${keys.length === 1 ? "a setting" : `${keys.length} settings`} changed`;
      list.push({ text, short: name(p), then: id, now: id });
    }
    if (moved.has(id) || wasIn.get(id) !== nowIn.get(id)) list.push({ text: `${named(p)} was in another place`, short: `moved ${name(p)}`, then: id, now: id });
  }
  for (const [id, p] of was) {
    const still = now.get(id);
    if (still && still.item.type === p.item.type) continue;
    if (!p.parent || now.has(p.parent)) list.push({ text: `${named(p)} was on the page`, short: `removed ${name(p)}`, then: id, now: null });
  }

  const [before, after] = [(a.root?.props ?? {}) as Loose, (b.root?.props ?? {}) as Loose];
  const details = changedKeys(before, after);
  const quote = (v: unknown) => (words(v) ? `“${words(v)}”` : "empty");
  if (details.includes("title")) list.push({ text: `Page title was ${quote(before.title)}, now ${quote(after.title)}`, short: "page title", then: null, now: null });
  if (details.includes("description")) {
    const [x, y] = [quote(before.description), quote(after.description)];
    list.push({ text: x === y ? "Page description changed" : `Page description was ${x}, now ${y}`, short: "page description", then: null, now: null });
  }
  if (details.some((k) => k !== "title" && k !== "description")) list.push({ text: "Search and sharing settings were different", short: "search and sharing", then: null, now: null });
  if (!list.length && !same(a, b)) list.push({ text: "A setting was different", short: "a setting", then: null, now: null });
  return list;
}

/** What changed between two versions, for one line in the list: "Heading, new Card and 3 more". */
export function summary(list: Difference[]): string {
  if (!list.length) return "No changes";
  const counts = new Map<string, number>();
  for (const d of list) counts.set(d.short, (counts.get(d.short) ?? 0) + 1);
  const names = [...counts].map(([short, n]) => (n > 1 ? `${short} (${n})` : short));
  const shown = names.length <= 3 ? names : names.slice(0, 2);
  const more = names.length - shown.length;
  const text = more ? `${shown.join(", ")} and ${more} more` : shown.length > 1 ? `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}` : shown[0]!;
  return text[0]!.toUpperCase() + text.slice(1);
}
