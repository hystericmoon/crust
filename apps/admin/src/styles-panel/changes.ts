/**
 * F111: which style values differ from what is saved, by Fine-tune group and by colour, and how to put one group (or
 * one colour) back to its saved value without touching the rest of the draft.
 */
import { colorRoles, type ColorRole, type SiteTokens, type StyleOptions } from "@crust/blocks";

export type StyleGroup = "colours" | "type" | "buttons" | "cards" | "links" | "spacing" | "motion" | "section-styles";

type StyleKey = keyof StyleOptions | "motion";

/** The style options each group's controls set (StyleGroups.tsx). */
const styleKeys: Partial<Record<StyleGroup, StyleKey[]>> = {
  type: ["typeScale", "headingWeight", "headingTracking", "displayWeight", "displayTracking", "labelStyle"],
  buttons: ["buttonShape"],
  cards: ["cardStyle", "photoText"],
  links: ["linkStyle"],
  motion: ["motion"],
};

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const pickStyle = (t: SiteTokens, keys: StyleKey[]) => keys.map((k) => (t.style as Record<string, unknown> | undefined)?.[k]);

/** The part of the tokens one group edits. */
function part(t: SiteTokens, group: StyleGroup): unknown {
  switch (group) {
    case "colours":
      return t.colors;
    case "type":
      return [t.fonts, pickStyle(t, styleKeys.type!)];
    case "spacing":
      return [t.spacing, t.radius, t.maxWidth];
    case "section-styles":
      return t.sectionStyles;
    default:
      return pickStyle(t, styleKeys[group] ?? []);
  }
}

export function groupChanged(draft: SiteTokens, saved: SiteTokens | undefined, group: StyleGroup): boolean {
  return !!saved && !same(part(draft, group), part(saved, group));
}

/** The draft with one group put back to what is saved. */
export function resetGroup(draft: SiteTokens, saved: SiteTokens, group: StyleGroup): SiteTokens {
  switch (group) {
    case "colours":
      return { ...draft, colors: { ...saved.colors } };
    case "type": {
      const style = { ...draft.style };
      for (const k of styleKeys.type!) (style as Record<string, unknown>)[k] = (saved.style as Record<string, unknown> | undefined)?.[k];
      return { ...draft, fonts: { ...saved.fonts }, style };
    }
    case "spacing":
      return { ...draft, spacing: { ...saved.spacing }, radius: saved.radius, maxWidth: saved.maxWidth };
    case "section-styles":
      return { ...draft, sectionStyles: saved.sectionStyles };
    default: {
      const style = { ...draft.style };
      for (const k of styleKeys[group] ?? []) (style as Record<string, unknown>)[k] = (saved.style as Record<string, unknown> | undefined)?.[k];
      return { ...draft, style };
    }
  }
}

export function changedColours(draft: SiteTokens, saved: SiteTokens | undefined): ColorRole[] {
  if (!saved) return [];
  return colorRoles.filter((role) => draft.colors[role].toLowerCase() !== saved.colors[role].toLowerCase());
}

export function resetColour(draft: SiteTokens, saved: SiteTokens, role: ColorRole): SiteTokens {
  return { ...draft, colors: { ...draft.colors, [role]: saved.colors[role] } };
}
