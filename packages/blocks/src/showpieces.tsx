/**
 * Showpieces (F103, direction A of https://claude.ai/artifact/2ah2Gng9H9nUER92N36NMx):
 * an Image reveal and a Moving words line. The full-screen hero is a Section
 * (photo or video, header on top); its scroll effect lives in motion.ts.
 *
 * Everything moves only while the visitor scrolls (scroll-linked, CSS only),
 * so nothing plays on its own and no pause button is needed (WCAG 2.2.2).
 * At rest, with Motion off, under Reduce motion, in the builder and in a
 * browser without scroll-linked animation, both blocks are still: the whole
 * photo shows and the words wrap onto as many lines as they need.
 */
import type { ComponentConfig } from "@puckeditor/core";
import { Img } from "./media-img";
import { safeUrl } from "./url";
import { SIDEWAYS_PINNED_CSS } from "./sideways-pinned-css";

const pick = <T extends string>(list: readonly T[], v: unknown, fallback: T): T => ((list as readonly unknown[]).includes(v) ? (v as T) : fallback);
const str = (v: unknown): string => (typeof v === "string" ? v : "");

// --- Image reveal ------------------------------------------------------------------------

export const revealShapes = ["wide", "tall", "screen"] as const;
export type RevealShape = (typeof revealShapes)[number];
export const revealShapeNames: Record<RevealShape, string> = { wide: "Wide", tall: "Tall", screen: "Most of the screen" };

export type ImageRevealProps = { src: string; alt: string; caption: string; shape: RevealShape };

export const ImageReveal: ComponentConfig<ImageRevealProps> = {
  label: "Image reveal",
  fields: {
    src: { type: "text", label: "Photo" },
    alt: { type: "text", label: "Alt text (describe the image)" },
    caption: { type: "text", label: "Caption (optional)" },
    shape: { type: "radio", label: "Shape", options: revealShapes.map((s) => ({ label: revealShapeNames[s], value: s })) },
  },
  defaultProps: { src: "", alt: "", caption: "", shape: "wide" },
  render: ({ src, alt, caption, shape }) => {
    const image = str(src).trim() ? safeUrl(str(src)) : "#";
    // Missing alt is left out on purpose so the publish check can flag it (as for Image).
    const altAttr = str(alt).trim() ? { alt: str(alt).trim() } : {};
    const cap = str(caption).trim();
    return (
      <figure className={`cr-reveal cr-reveal-${pick(revealShapes, shape, "wide")}`}>
        <div className="cr-reveal-frame">
          {image !== "#" ? (
            <Img className="cr-reveal-media" src={image} size="wide" {...altAttr} loading="lazy" decoding="async" />
          ) : (
            <div className="cr-image-empty">Choose a photo</div>
          )}
        </div>
        {cap ? <figcaption>{cap}</figcaption> : null}
      </figure>
    );
  },
};

// --- Moving words ------------------------------------------------------------------------

export const wordsSizes = ["big", "giant"] as const;
export type WordsSize = (typeof wordsSizes)[number];
export const wordsSizeNames: Record<WordsSize, string> = { big: "Big", giant: "Giant" };
export const wordsDirections = ["left", "right"] as const;
export type WordsDirection = (typeof wordsDirections)[number];
export const wordsDirectionNames: Record<WordsDirection, string> = { left: "To the left", right: "To the right" };

export type MovingWordsProps = { text: string; size: WordsSize; direction: WordsDirection };

/**
 * How many times the words repeat after themselves while they move, so the line never runs out.
 * The repeats are drawn by CSS (`::after`, with empty alternative text), not written in the page:
 * screen readers read the words once, and a contrast check never measures a repeat that sits
 * off screen (it would compare it with the wrong background). The words themselves stay real text.
 */
export const WORDS_COPIES = 2;

/** The repeats' text: " · words" as many times as WORDS_COPIES. */
export const wordsCopy = (words: string): string => ` · ${words}`.repeat(WORDS_COPIES);

export const MovingWords: ComponentConfig<MovingWordsProps> = {
  label: "Moving words",
  fields: {
    text: { type: "text", label: "Words (a short line)" },
    size: { type: "radio", label: "Size", options: wordsSizes.map((s) => ({ label: wordsSizeNames[s], value: s })) },
    direction: { type: "radio", label: "Moves", options: wordsDirections.map((d) => ({ label: wordsDirectionNames[d], value: d })) },
  },
  defaultProps: { text: "Slow travel · Open ridges", size: "giant", direction: "left" },
  render: ({ text, size, direction }) => {
    const words = str(text).trim();
    if (!words) return <p className="cr-words cr-image-empty">Type a short line of words</p>;
    return (
      <div className={`cr-words cr-words-${pick(wordsSizes, size, "giant")} cr-words-${pick(wordsDirections, direction, "left")}`}>
        <p className="cr-words-line" data-copy={wordsCopy(words)}>
          {words}
        </p>
      </div>
    );
  },
};

export const showpieceBlocks = { ImageReveal, MovingWords };

// --- CSS ---------------------------------------------------------------------------------

/** Only pages that show one of these blocks (F103 and F104's sideways gallery and pinned story) get their CSS. */
export const needsShowpiecesCss = (html: string): boolean => /class="(?:[^"]*\s)?cr-(?:reveal|words|sideways|story)(?=["\s])/.test(html);

/** The still look: what every visitor sees at rest, and all they see without motion. */
export const SHOWPIECES_CSS = `/* --- F103: Image reveal, Moving words ------------------------------------------------ */
.cr-reveal { margin: 0 0 var(--cr-space-sm); }
.cr-reveal-frame { position: relative; overflow: hidden; border-radius: var(--cr-radius); aspect-ratio: 16 / 9; }
.cr-reveal-tall .cr-reveal-frame { aspect-ratio: 4 / 5; }
.cr-reveal-screen .cr-reveal-frame { aspect-ratio: auto; height: 80vh; height: 80svh; min-height: 320px; }
.cr-reveal-media { display: block; width: 100%; height: 100%; object-fit: cover; }
.cr-reveal-frame > .cr-image-empty { height: 100%; }
.cr-reveal figcaption { margin-top: var(--cr-space-xs); font-size: 0.875rem; color: var(--cr-sec-muted, var(--cr-color-muted)); }
.cr-words { margin: 0 0 var(--cr-space-sm); overflow-x: clip; }
.cr-words-line {
  margin: 0; font-family: var(--cr-font-heading); font-weight: var(--cr-display-weight, var(--cr-heading-weight, 700));
  line-height: 0.95; letter-spacing: var(--cr-display-track, -0.04em); text-wrap: balance; overflow-wrap: anywhere;
}
.cr-words-big .cr-words-line { font-size: clamp(3rem, 10vw, 8rem); }
.cr-words-giant .cr-words-line { font-size: clamp(3.75rem, 16vw, 14rem); }
${SIDEWAYS_PINNED_CSS}`;
