/**
 * Site-wide style options (F028): type scale, heading weight and spacing,
 * button shape, card style and link style. Stored as `tokens.style`; every
 * option is optional and falls back to the look sites had before F028, so
 * nothing changes until the owner picks something.
 *
 * Like section styles, these are plain choices from short lists, never CSS
 * typed by the owner.
 */
import { AA, contrastRatio } from "./contrast";
import { mixHex, resolveSectionStyle, sectionStyleIds } from "./section-styles";
import { motionLevelNames, motionLevels } from "./motion";
import type { SiteTokens } from "./tokens";

export const typeScales = ["subtle", "balanced", "bold", "dramatic"] as const;
export type TypeScale = (typeof typeScales)[number];
// F071: Light and Regular for display-style headings (H3, H4 never go below 500).
export const headingWeights = [300, 400, 500, 600, 700, 800] as const;
export type HeadingWeight = (typeof headingWeights)[number];
export const headingTrackings = ["tightest", "tighter", "tight", "snug", "normal", "wide"] as const;
export type HeadingTracking = (typeof headingTrackings)[number];
export const buttonShapes = ["square", "rounded", "pill"] as const;
export type ButtonShape = (typeof buttonShapes)[number];
export const cardStyles = ["flat", "outline", "shadow"] as const;
export type CardStyle = (typeof cardStyles)[number];
export const linkStyles = ["underline", "thick", "highlight"] as const;
export type LinkStyle = (typeof linkStyles)[number];
/** F071: how the small label above a heading looks. */
export const labelStyles = ["plain", "caps", "mono", "chip"] as const;
export type LabelStyle = (typeof labelStyles)[number];

/** F102: how words on a photo are kept readable. "scrim" adds a dark fade under the words of an Image overlay. */
export const photoTexts = ["tint", "scrim"] as const;
export type PhotoText = (typeof photoTexts)[number];

export interface StyleOptions {
  typeScale: TypeScale;
  headingWeight: HeadingWeight;
  headingTracking: HeadingTracking;
  buttonShape: ButtonShape;
  cardStyle: CardStyle;
  linkStyle: LinkStyle;
  /** F071: Display headings. */
  displayWeight: HeadingWeight;
  displayTracking: HeadingTracking;
  labelStyle: LabelStyle;
  /** F102: Text on photos. */
  photoText: PhotoText;
}

/** The look before F028: "Balanced" is exactly the old heading sizes. */
export const defaultStyleOptions: StyleOptions = {
  typeScale: "balanced",
  headingWeight: 700,
  headingTracking: "snug",
  buttonShape: "rounded",
  cardStyle: "flat",
  linkStyle: "underline",
  displayWeight: 700,
  displayTracking: "tight",
  labelStyle: "caps",
  photoText: "tint",
};

export const styleOptionNames = {
  typeScale: { subtle: "Subtle", balanced: "Balanced", bold: "Bold", dramatic: "Dramatic" },
  headingWeight: { 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold", 800: "Heavy" },
  headingTracking: { tightest: "Tightest", tighter: "Tighter", tight: "Tight", snug: "Snug", normal: "Normal", wide: "Wide" },
  buttonShape: { square: "Square", rounded: "Rounded", pill: "Pill" },
  cardStyle: { flat: "Flat", outline: "Outline", shadow: "Shadow" },
  linkStyle: { underline: "Underline", thick: "Thick", highlight: "Highlight" },
  displayWeight: { 300: "Light", 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold", 800: "Heavy" },
  displayTracking: { tightest: "Tightest", tighter: "Tighter", tight: "Tight", snug: "Snug", normal: "Normal", wide: "Wide" },
  labelStyle: { plain: "Plain", caps: "Caps", mono: "Mono", chip: "Chip" },
  photoText: { tint: "Even tint", scrim: "Fade under the words" },
} as const;

/** Largest size of h1–h4 in rem; h1 and h2 shrink on small screens. */
const sizes: Record<TypeScale, [number, number, number, number]> = {
  subtle: [2.5, 2, 1.375, 1.1875],
  balanced: [3.5, 2.5, 1.5, 1.25],
  bold: [4, 2.75, 1.625, 1.3125],
  dramatic: [4.75, 3.125, 1.75, 1.375],
};

/** Letter spacing in em: [h1, h2, h3 and h4]. "Snug" is the old look. */
const tracking: Record<HeadingTracking, [number, number, number]> = {
  tightest: [-0.05, -0.04, -0.02],
  tighter: [-0.04, -0.03, -0.015],
  tight: [-0.03, -0.025, -0.01],
  snug: [-0.02, -0.015, 0],
  normal: [0, 0, 0],
  wide: [0.01, 0.01, 0.01],
};

const round = (n: number) => Math.round(n * 1000) / 1000;

/** Display headings (F071): about 1.35× the scale's H1, fluid on small screens. */
export function displaySize(scale: TypeScale): string {
  const top = round(sizes[scale][0] * 1.35);
  return `clamp(${round(top * 0.5)}rem, 8vw, ${top}rem)`;
}

/** Whether the site's labels use the bundled mono font (Geist Mono). */
export const labelsUseMono = (tokens: SiteTokens): boolean => {
  const style = tokens.style?.labelStyle;
  return style === "mono" || style === "chip";
};

/** h1–h4 font sizes as CSS values (h1/h2 fluid, like before). */
export function headingSizes(scale: TypeScale): [string, string, string, string] {
  const [h1, h2, h3, h4] = sizes[scale];
  return [`clamp(${round((h1 * 9) / 14)}rem, 5vw, ${h1}rem)`, `clamp(${round(h2 * 0.7)}rem, 3.5vw, ${h2}rem)`, `${h3}rem`, `${h4}rem`];
}

/** A site's options, with defaults for anything not set. */
export function styleOptionsOf(tokens: SiteTokens): StyleOptions {
  return { ...defaultStyleOptions, ...(tokens.style ?? {}) };
}

/** F122: the most a highlighted link may tint its card: a share of the surrounding text colour. */
export const HIGHLIGHT_SHARE = 10;
const highlightMix = (ink: string, share = HIGHLIGHT_SHARE) => `color-mix(in srgb, ${ink} ${share}%, transparent)`;

/**
 * F122: the strongest share (down to none) at which the link colour still reads
 * (4.5:1) on the tint it sits on: the text colour over the card's own colour.
 */
export function highlightShare(link: string, ink: string, bg: string): number {
  for (let share = HIGHLIGHT_SHARE; share > 0; share--) if (contrastRatio(link, mixHex(ink, bg, share / 100)) >= AA) return share;
  return 0;
}

/**
 * CSS variables for the options, plus card rules. Empty for sites that
 * never set any, so their published CSS stays byte-for-byte the same.
 */
export function styleOptionsCss(tokens: SiteTokens, scope = ""): string {
  if (!tokens.style) return "";
  const o = styleOptionsOf(tokens);
  const [h1, h2, h3, h4] = headingSizes(o.typeScale);
  const [t1, t2, t34] = tracking[o.headingTracking];
  const radius = { square: "2px", rounded: "var(--cr-radius)", pill: "999px" }[o.buttonShape];
  const vars = [
    `--cr-h1-size: ${h1};`,
    `--cr-h2-size: ${h2};`,
    `--cr-h3-size: ${h3};`,
    `--cr-h4-size: ${h4};`,
    `--cr-h1-track: ${t1}em;`,
    `--cr-h2-track: ${t2}em;`,
    `--cr-h34-track: ${t34}em;`,
    `--cr-heading-weight: ${o.headingWeight};`,
    `--cr-display-size: ${displaySize(o.typeScale)};`,
    // Unset, Display follows the heading weight and spacing.
    `--cr-display-weight: ${tokens.style.displayWeight ?? o.headingWeight};`,
    `--cr-display-track: ${tracking[tokens.style.displayTracking ?? o.headingTracking][0]}em;`,
    `--cr-button-radius: ${radius};`,
    `--cr-link-thickness: ${o.linkStyle === "thick" ? "0.14em" : "auto"};`,
    `--cr-link-bg: ${o.linkStyle === "highlight" ? highlightMix("var(--cr-color-text)", highlightShare(tokens.colors.primary, tokens.colors.text, tokens.colors.background)) : "none"};`,
  ];
  const pre = scope ? `${scope} ` : "";
  const root = scope || ":root";
  const cards =
    o.cardStyle === "outline"
      ? `${pre}.cr-card, ${pre}.cr-card.cr-bg-background { border: 1.5px solid color-mix(in srgb, var(--cr-color-muted) 45%, transparent); }`
      : o.cardStyle === "shadow"
        ? `${pre}.cr-card, ${pre}.cr-card.cr-bg-background { border: 0; box-shadow: 0 1px 2px rgb(0 0 0 / 0.08), 0 8px 24px rgb(0 0 0 / 0.1); }`
        : "";
  // F071: small labels above headings. `.cr-hgroup .cr-eyebrow` outranks the base rule, which comes after this CSS.
  // F122: the highlight is the surrounding text colour at low alpha, so it is a darker (or lighter) shade of
  // whatever card or section it sits on, not a grey block. The innermost surface wins (cards come last).
  const c = tokens.colors;
  const rule = (sel: string, ink: string, share: number) => `${pre}${sel} { --cr-link-bg: ${highlightMix(ink, share)}; }`;
  const link =
    o.linkStyle === "highlight"
      ? [
          ...sectionStyleIds.map((id) => {
            const r = resolveSectionStyle(tokens, id);
            return rule(`.cr-style-${id}`, "var(--cr-sec-ink)", highlightShare(r.accent, r.ink, r.bg));
          }),
          rule(".cr-bg-background", "var(--cr-color-text)", highlightShare(c.primary, c.text, c.background)),
          rule(".cr-bg-surface", "var(--cr-color-text)", highlightShare(c.primary, c.text, c.surface)),
          rule(".cr-bg-primary", "var(--cr-color-onPrimary)", highlightShare(c.onPrimary, c.onPrimary, c.primary)),
        ].join("\n")
      : "";
  const label = {
    plain: "",
    caps: "",
    mono: `${pre}.cr-hgroup .cr-eyebrow { font-family: var(--cr-font-label); letter-spacing: 0.12em; }`,
    chip: `${pre}.cr-hgroup .cr-eyebrow { font-family: var(--cr-font-label); letter-spacing: 0.1em; display: inline-flex; align-items: center; gap: 0.5em; padding: 0.45em 0.8em; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: 999px; }\n${pre}.cr-hgroup .cr-eyebrow::before { content: ""; width: 0.5em; height: 0.5em; border-radius: 1px; background: var(--cr-label-dot, currentColor); }`,
  }[o.labelStyle];
  const plain = o.labelStyle === "plain" ? `${pre}.cr-hgroup .cr-eyebrow { text-transform: none; letter-spacing: 0; font-size: 0.875rem; }` : "";
  return [`${root} {\n  ${vars.join("\n  ")}\n}`, link, cards, label, plain, o.photoText === "scrim" ? scrimCss(pre) : ""].filter(Boolean).join("\n");
}

/**
 * F102: a dark fade under the words of an Image overlay. It only ever adds
 * darkness on top of the style's own tint (which already keeps text readable
 * on any photo), and only on the dark style, whose text is light. So the
 * contrast guarantee of the tint still holds; the fade is for looks.
 */
export function scrimCss(pre = ""): string {
  const from = (dir: string) => `linear-gradient(${dir}, rgb(8 8 8 / 0.7), rgb(8 8 8 / 0.28) 55%, rgb(8 8 8 / 0.08))`;
  return [
    `${pre}.cr-overlay.cr-style-dark::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; background: ${from("to top")}; }`,
    `${pre}.cr-overlay.cr-style-dark.cr-overlay-top-left::after { background: ${from("to bottom")}; }`,
    `${pre}.cr-overlay.cr-style-dark.cr-overlay-center::after { background: rgb(8 8 8 / 0.3); }`,
  ].join("\n");
}

export interface StyleOptionProblem {
  path: string;
  message: string;
}

const lists: { [K in keyof StyleOptions]: readonly StyleOptions[K][] } & { motion: readonly string[] } = {
  motion: motionLevels,
  displayWeight: headingWeights,
  displayTracking: headingTrackings,
  labelStyle: labelStyles,
  photoText: photoTexts,
  typeScale: typeScales,
  headingWeight: headingWeights,
  headingTracking: headingTrackings,
  buttonShape: buttonShapes,
  cardStyle: cardStyles,
  linkStyle: linkStyles,
};

const labels: Record<keyof StyleOptions | "motion", string> = {
  motion: "Motion",
  displayWeight: "Display heading weight",
  displayTracking: "Display heading letter spacing",
  labelStyle: "Small labels",
  photoText: "Text on photos",
  typeScale: "Type scale",
  headingWeight: "Heading weight",
  headingTracking: "Heading letter spacing",
  buttonShape: "Button shape",
  cardStyle: "Card style",
  linkStyle: "Link style",
};

export function validateStyleOptions(tokens: SiteTokens): StyleOptionProblem[] {
  const style = tokens.style as Record<string, unknown> | undefined;
  if (style === undefined) return [];
  if (typeof style !== "object" || style === null || Array.isArray(style)) return [{ path: "style", message: "The style options are damaged." }];
  const problems: StyleOptionProblem[] = [];
  for (const [key, value] of Object.entries(style)) {
    const list = (lists as Record<string, readonly unknown[]>)[key];
    if (!list) problems.push({ path: `style.${key}`, message: `Unknown style option "${key}".` });
    else if (!list.includes(value)) {
      const names = Object.values(key === "motion" ? motionLevelNames : styleOptionNames[key as keyof StyleOptions]).join(", ");
      problems.push({ path: `style.${key}`, message: `${labels[key as keyof StyleOptions | "motion"]}: pick one of ${names}.` });
    }
  }
  return problems;
}
