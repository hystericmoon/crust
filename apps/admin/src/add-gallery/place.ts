/**
 * F112: where a new section lands. Three choices, in the owner's words: after the selected section (the default when
 * one is selected), at the top, at the bottom. Pure functions over the page's top-level sections, so they can be
 * tested without the editor.
 */
import type { ComponentData, Config } from "@puckeditor/core";
import { blockName, topLevelIndexOf } from "../layouts/library";

export type Place = "after" | "top" | "bottom";

export interface Placement {
  place: Place;
  /** The top-level section "after" means, or null when there is none to name. */
  anchor: string | null;
}

/** The top-level section that is or holds `id`, as its id. */
export function sectionOf(content: ComponentData[], id: string | null | undefined): string | null {
  const i = topLevelIndexOf(content, id);
  return i === null ? null : String(content[i]!.props.id);
}

/**
 * Where the gallery starts. `at` is a spot chosen on the canvas (a "+" between sections), or null for "the button":
 * then after the selected (or last visited) section, else at the bottom. "After" the last section is the bottom.
 */
export function startPlacement(content: ComponentData[], at: number | null, selected: string | null): Placement {
  let anchor = sectionOf(content, selected);
  if (at !== null && at > 0 && at < content.length) anchor = String(content[at - 1]!.props.id);
  if (anchor && topLevelIndexOf(content, anchor) === content.length - 1) {
    // After the last one is the same place as the bottom: one name for it, not two.
    return { place: at === 0 && content.length ? "top" : "bottom", anchor: null };
  }
  if (at === null) return { place: anchor ? "after" : "bottom", anchor };
  if (at <= 0 && content.length) return { place: "top", anchor };
  if (at >= content.length) return { place: "bottom", anchor };
  return { place: "after", anchor };
}

/** The index in the page's sections the new blocks go in at. */
export function placeIndex(content: ComponentData[], { place, anchor }: Placement): number {
  if (place === "top") return 0;
  if (place === "after") {
    const i = topLevelIndexOf(content, anchor);
    if (i !== null) return i + 1;
  }
  return content.length;
}

/** The choices to show, with their words. "After" only when there is a section to name. */
export function placeOptions(config: Config, content: ComponentData[], anchor: string | null): { value: Place; label: string }[] {
  const i = topLevelIndexOf(content, anchor);
  return [
    ...(i !== null ? [{ value: "after" as const, label: `After ${blockName(config, content[i]!)}` }] : []),
    { value: "top", label: "At the top" },
    { value: "bottom", label: "At the bottom" },
  ];
}

/** Where it went, for the announcement: "at the top of the page", "after “Welcome”". Empty for an empty page. */
export function landedWords(config: Config, before: ComponentData[], index: number): string {
  if (!before.length) return "";
  if (index <= 0) return "at the top of the page";
  if (index >= before.length) return "at the bottom of the page";
  return `after ${blockName(config, before[index - 1]!)}`;
}
