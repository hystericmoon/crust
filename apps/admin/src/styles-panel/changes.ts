/**
 * F111: which style values differ from what is saved, by Fine-tune group and by colour, and how to put one group (or
 * one colour) back to its saved value without touching the rest of the draft.
 */
import { colorRoles, sectionStylesOf, type ColorRole, type SiteTokens, type StyleOptions } from "@crust/blocks";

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
      // Case alone is not a change (the hex field writes upper case), as in changedColours.
      return colorRoles.map((role) => t.colors[role].toLowerCase());
    case "type":
      return [t.fonts, pickStyle(t, styleKeys.type!)];
    case "buttons": {
      // "Main button" sets the button look of Page and Muted sections (ButtonOptions).
      const looks = sectionStylesOf(t);
      return [pickStyle(t, styleKeys.buttons!), looks.background.button, looks.surface.button];
    }
    case "spacing":
      return [t.spacing, t.radius, t.maxWidth];
    case "section-styles":
      // Missing section styles are the defaults; compare what each section actually gets.
      return sectionStylesOf(t);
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
    case "buttons": {
      const style = { ...draft.style, buttonShape: saved.style?.buttonShape };
      const looks = sectionStylesOf(draft);
      const was = sectionStylesOf(saved);
      if (looks.background.button === was.background.button && looks.surface.button === was.surface.button) return { ...draft, style };
      const sectionStyles = { ...looks, background: { ...looks.background, button: was.background.button }, surface: { ...looks.surface, button: was.surface.button } };
      return { ...draft, style, sectionStyles };
    }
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
