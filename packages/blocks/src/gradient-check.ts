/**
 * F121: the publish-time check for Section gradients. A gradient's end colour
 * is a site colour, so changing a colour in Site settings can leave a
 * section's words unreadable. Publishing and the template check stop on it
 * with a message that names the page and section and says how to fix it.
 * It uses the same `gradientProblem` as the builder's own warning.
 */
import { gradientProblem, type GradientProblem } from "./sections-v2";
import { sectionStyleIds, type SectionStyleId } from "./section-styles";
import { colorRoles, type ColorRole, type SiteTokens } from "./tokens";

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

export interface GradientFinding {
  /** Where it is, in the owner's words: `Page "About", section 3 (Gradient)`. */
  where: string;
  problem: GradientProblem;
  message: string;
}

/** Rounded down, so "4.5:1" is never shown for 4.46. */
const ratioText = (n: number) => `${(Math.floor(n * 10) / 10).toFixed(1)}:1`;

/** The plain-language message for one problem. */
export function gradientMessage(where: string, p: GradientProblem): string {
  const words = p.what === "text" ? (p.ink === "light" ? "white text" : "dark text") : `${p.ink === "light" ? "light " : "dark "}${p.what}`;
  // Light words fail on the light end, dark words on the dark end.
  const place = p.where === "middle" ? "in the middle of the gradient" : `on the ${p.ink === "light" ? "light" : "dark"} end of the gradient`;
  const fix =
    p.what === "buttons"
      ? "Pick another gradient colour, or another button style, in Section → Background."
      : p.ink === "light"
        ? "Pick a darker gradient or dark text in Section → Background."
        : "Pick a lighter gradient or light text in Section → Background.";
  return `${where}: ${words} ${place} is ${ratioText(p.ratio)}; it needs ${p.needed}:1. ${fix}`;
}

/**
 * Every Section gradient in `blocks` (a page's, post's or section's content) that no longer reads.
 * `label` is `Page "About"`; sections are numbered from 1 down the page, nested ones under their parent's number.
 */
export function gradientFindings(tokens: SiteTokens, blocks: unknown, label: string): GradientFinding[] {
  const out: GradientFinding[] = [];
  const visit = (list: unknown, number: number) => {
    if (!Array.isArray(list)) return;
    for (const b of list) {
      if (!isObject(b) || typeof b.type !== "string" || !isObject(b.props)) continue;
      const props = b.props;
      if (b.type === "Section" && props.bgKind === "gradient" && isObject(props.gradient)) {
        const style = String(props.background);
        const to = String(props.gradient.to);
        if ((sectionStyleIds as readonly string[]).includes(style) && (colorRoles as readonly string[]).includes(to)) {
          const problem = gradientProblem(tokens, style as SectionStyleId, to as ColorRole);
          if (problem) {
            const where = `${label}, section ${number} (Gradient)`;
            out.push({ where, problem, message: gradientMessage(where, problem) });
          }
        }
      }
      for (const v of Object.values(props)) if (Array.isArray(v)) visit(v, number);
    }
  };
  if (Array.isArray(blocks)) blocks.forEach((b, i) => visit([b], i + 1));
  return out;
}

/** Throws one error listing every gradient that no longer reads; does nothing when all read. */
export function assertGradientsRead(tokens: SiteTokens, blocks: unknown, label: string): void {
  const found = gradientFindings(tokens, blocks, label);
  if (found.length) throw new Error(found.map((f) => f.message).join("\n"));
}
