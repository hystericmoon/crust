/**
 * F108: the page drawn in the sidebar. Pure functions over Puck's page data: the nested boxes (sections, columns,
 * elements), the order the keyboard walks them in, and which sections changed since the page was opened.
 */
import type { ComponentData, Config, Data } from "@puckeditor/core";
import { visibleSlots } from "../keyboard/moves";

export type DrawKind = "section" | "columns" | "column" | "element";

export interface DrawNode {
  /** Unique in the tree: the block id, or "<blockId>:<slot>" for a column. */
  key: string;
  /** The block this box selects (a column selects its Columns block). */
  blockId: string;
  kind: DrawKind;
  label: string;
  /** A few words from the block itself (its heading, text or label), to tell boxes apart. */
  hint: string;
  level: number;
  children: DrawNode[];
  /** Columns side by side: how many. */
  cols?: number;
}

const HINT_PROPS = ["title", "heading", "text", "label", "quote", "name", "caption", "alt"];

/** Plain words from a prop value: markup removed, spaces collapsed, cut at 48 characters. */
export function plainHint(value: unknown): string {
  if (typeof value !== "string") return "";
  const text = value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 48 ? `${text.slice(0, 47).trimEnd()}…` : text;
}

export function hintOf(item: ComponentData): string {
  for (const key of HINT_PROPS) {
    const hint = plainHint((item.props as Record<string, unknown>)[key]);
    if (hint) return hint;
  }
  return "";
}

const labelOf = (config: Config, type: string) => config.components[type]?.label ?? type;
const isBlockList = (v: unknown): v is ComponentData[] => Array.isArray(v) && v.every((x) => x && typeof x === "object" && "type" in x);

function slotName(slot: string, index: number): string {
  const n = /(\d+)$/.exec(slot)?.[1];
  return `Column ${n ?? index + 1}`;
}

function drawBlock(config: Config, item: ComponentData, level: number, top: boolean): DrawNode {
  const id = String(item.props.id);
  const props = item.props as Record<string, unknown>;
  const slots = visibleSlots(config, item);
  const list = (slot: string): ComponentData[] => (isBlockList(props[slot]) ? props[slot] : []);
  const node: DrawNode = {
    key: id,
    blockId: id,
    kind: top ? "section" : slots.length ? "columns" : "element",
    label: labelOf(config, item.type),
    hint: hintOf(item),
    level,
    children: [],
  };
  if (slots.length === 1) {
    node.children = list(slots[0]![0]).map((child) => drawBlock(config, child, level + 1, false));
  } else if (slots.length > 1) {
    node.cols = slots.length;
    node.children = slots.map(([slot], i) => {
      return {
        key: `${id}:${slot}`,
        blockId: id,
        kind: "column" as const,
        label: slotName(slot, i),
        hint: "",
        level: level + 1,
        children: list(slot).map((child) => drawBlock(config, child, level + 2, false)),
      };
    });
  }
  return node;
}

/** The whole page as nested boxes, top to bottom. */
export function drawPage(data: Data, config: Config): DrawNode[] {
  return (data.content ?? []).map((item) => drawBlock(config, item, 1, true));
}

/** The boxes the keyboard can reach, in reading order (children of a folded box are skipped). */
export function walkOrder(nodes: DrawNode[], folded: ReadonlySet<string>): DrawNode[] {
  const out: DrawNode[] = [];
  const visit = (list: DrawNode[]) => {
    for (const node of list) {
      out.push(node);
      if (node.children.length && !folded.has(node.key)) visit(node.children);
    }
  };
  visit(nodes);
  return out;
}

/** The box that holds this one, or null at the top. */
export function parentOf(nodes: DrawNode[], key: string): DrawNode | null {
  const find = (list: DrawNode[], parent: DrawNode | null): DrawNode | null | undefined => {
    for (const node of list) {
      if (node.key === key) return parent;
      const found = find(node.children, node);
      if (found !== undefined) return found;
    }
    return undefined;
  };
  return find(nodes, null) ?? null;
}

/** Top-level sections that are new, different or moved since the page was opened. */
export function changedSections(before: Data | null | undefined, now: Data): Set<string> {
  const changed = new Set<string>();
  if (!before) return changed;
  // A section counts as changed when its settings or contents differ, or when it moved to another place on the page.
  const was = new Map((before.content ?? []).map((item, index) => [String(item.props.id), `${index}|${JSON.stringify(item.props)}`]));
  for (const [index, item] of (now.content ?? []).entries()) {
    const id = String(item.props.id);
    if (was.get(id) !== `${index}|${JSON.stringify(item.props)}`) changed.add(id);
  }
  return changed;
}

/** What a screen reader hears after a box's visible words: its column count and whether it changed. */
export function spokenExtra(node: DrawNode, changed: boolean): string {
  const cols = node.kind === "columns" && node.cols ? `, ${node.cols} columns` : "";
  return `${cols}${changed ? ", changed" : ""}`;
}

/** What a screen reader says for a box: the visible words first (so voice control matches), then the extras. */
export function spokenName(node: DrawNode, changed: boolean): string {
  return `${node.hint ? `${node.label} ${node.hint}` : node.label}${spokenExtra(node, changed)}`;
}
