/**
 * Showpieces, part two (F104, direction A of https://claude.ai/artifact/G63KPfRZa9h8YnGn5qurVU):
 * a Sideways gallery (a row of photos that holds on screen and slides left while
 * the visitor scrolls down) and a Pinned story (one photo that stays on screen
 * while short steps of words rise over it on solid cards).
 *
 * Same rules as F103: CSS only, scroll-linked, so nothing moves by itself and no
 * pause button is needed (WCAG 2.2.2). At rest, with Motion off, under Reduce
 * motion, in the builder and in a browser without scroll-linked animation, both
 * are plain stacked lists: a grid of photos, and a photo followed by its steps.
 * Keyboard route: the page's own scrolling (Space, Page Down, arrow keys) moves
 * them; neither block adds a Tab stop, and a link in a step is in reading order.
 */
import type { ComponentConfig } from "@puckeditor/core";
import { headingTag } from "./block-helpers";
import { Img } from "./media-img";
import { safeUrl } from "./url";

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const pick = <T extends string>(list: readonly T[], v: unknown, fallback: T): T => ((list as readonly unknown[]).includes(v) ? (v as T) : fallback);
/** Missing alt is left out on purpose so the publish check can flag it (as for Image). */
const altOf = (alt: unknown) => (str(alt).trim() ? { alt: str(alt).trim() } : {});

/** How many photos / steps each block takes. */
export const sidewaysLimits = { min: 3, max: 12 } as const;
export const storyLimits = { min: 2, max: 6 } as const;

// --- Sideways gallery --------------------------------------------------------------------

export const sidewaysShapes = ["wide", "tall"] as const;
export type SidewaysShape = (typeof sidewaysShapes)[number];
export const sidewaysShapeNames: Record<SidewaysShape, string> = { wide: "Wide", tall: "Tall" };

export type SidewaysPhoto = { src: string; alt: string; caption: string };
export type SidewaysGalleryProps = { images: SidewaysPhoto[]; shape: SidewaysShape };

type Editing = { puck?: { isEditing?: boolean } };

export const SidewaysGallery: ComponentConfig<SidewaysGalleryProps> = {
  label: "Sideways gallery",
  fields: {
    images: {
      type: "array",
      label: "Photos (3 to 12)",
      min: sidewaysLimits.min,
      max: sidewaysLimits.max,
      getItemSummary: (item) => item.alt || item.caption || "Photo",
      defaultItemProps: { src: "", alt: "", caption: "" },
      arrayFields: {
        src: { type: "text", label: "Photo" },
        alt: { type: "text", label: "Alt text (describe the image)" },
        caption: { type: "text", label: "Caption (optional, one short line)" },
      },
    },
    shape: { type: "radio", label: "Shape", options: sidewaysShapes.map((s) => ({ label: sidewaysShapeNames[s], value: s })) },
  },
  defaultProps: {
    images: [
      { src: "", alt: "", caption: "" },
      { src: "", alt: "", caption: "" },
      { src: "", alt: "", caption: "" },
      { src: "", alt: "", caption: "" },
    ],
    shape: "wide",
  },
  render: ({ images, shape, puck }: SidewaysGalleryProps & Editing) => {
    // Photos without an address are only placeholders in the builder.
    const list = (Array.isArray(images) ? images : []).filter((im) => str(im?.src).trim() || puck?.isEditing).slice(0, sidewaysLimits.max);
    if (list.length === 0) return <div className="cr-sideways cr-image-empty">Add photos to the sideways gallery</div>;
    return (
      <div className={`cr-sideways cr-sideways-${pick(sidewaysShapes, shape, "wide")}`} style={{ ["--cr-n" as string]: String(list.length) }}>
        <div className="cr-sideways-stage">
          <ul className="cr-sideways-track" role="list">
            {list.map((im, i) => (
              <li key={i}>
                <figure className="cr-sideways-item">
                  {str(im.src).trim() ? (
                    <Img className="cr-sideways-media" src={safeUrl(str(im.src))} size="half" {...altOf(im.alt)} loading="lazy" decoding="async" />
                  ) : (
                    <div className="cr-image-empty">Choose a photo</div>
                  )}
                  {str(im.caption).trim() ? <figcaption>{str(im.caption).trim()}</figcaption> : null}
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  },
};

// --- Pinned story ------------------------------------------------------------------------

export const storySides = ["left", "right"] as const;
export type StorySide = (typeof storySides)[number];
export const storySideNames: Record<StorySide, string> = { left: "Left", right: "Right" };

export type StoryStep = { title: string; text: string };
export type PinnedStoryProps = { src: string; alt: string; steps: StoryStep[]; titleLevel: "h2" | "h3" | "h4"; side: StorySide };

export const PinnedStory: ComponentConfig<PinnedStoryProps> = {
  label: "Pinned story",
  fields: {
    src: { type: "text", label: "Photo" },
    alt: { type: "text", label: "Alt text (describe the image)" },
    steps: {
      type: "array",
      label: "Steps (2 to 6)",
      min: storyLimits.min,
      max: storyLimits.max,
      getItemSummary: (item) => item.title || "Step",
      defaultItemProps: { title: "", text: "" },
      arrayFields: {
        title: { type: "text", label: "Title" },
        text: { type: "textarea", label: "Words (a sentence or two)" },
      },
    },
    titleLevel: {
      type: "select",
      label: "Title level",
      options: [
        { label: "H2", value: "h2" },
        { label: "H3", value: "h3" },
        { label: "H4", value: "h4" },
      ],
    },
    side: { type: "radio", label: "Words sit on wide screens", options: storySides.map((s) => ({ label: storySideNames[s], value: s })) },
  },
  defaultProps: {
    src: "",
    alt: "",
    steps: [
      { title: "Day one", text: "We leave the city early and climb into the hills before the heat." },
      { title: "Day two", text: "A long ridge walk, lunch in a shepherd's hut, the valley below." },
      { title: "Day three", text: "Down to the lake, a slow swim, and dinner on the terrace." },
    ],
    titleLevel: "h3",
    side: "left",
  },
  render: ({ src, alt, steps, titleLevel, side }) => {
    const Title = headingTag(titleLevel, "h3");
    const image = str(src).trim() ? safeUrl(str(src)) : "#";
    const list = (Array.isArray(steps) ? steps : []).filter((s) => str(s?.title).trim() || str(s?.text).trim()).slice(0, storyLimits.max);
    return (
      <div className={`cr-story cr-story-${pick(storySides, side, "left")}`}>
        <div className="cr-story-media">
          {image !== "#" ? (
            <Img className="cr-story-photo" src={image} size="wide" {...altOf(alt)} loading="lazy" decoding="async" />
          ) : (
            <div className="cr-image-empty">Choose a photo</div>
          )}
        </div>
        {list.length ? (
          <ol className="cr-story-steps" role="list">
            {list.map((s, i) => (
              <li className="cr-story-step" key={i}>
                {str(s.title).trim() ? <Title>{str(s.title).trim()}</Title> : null}
                {str(s.text).trim() ? <p>{str(s.text).trim()}</p> : null}
              </li>
            ))}
          </ol>
        ) : (
          <p className="cr-image-empty">Add a step of words</p>
        )}
      </div>
    );
  },
};

export const sidewaysPinnedBlocks = { SidewaysGallery, PinnedStory };

// CSS lives in sideways-pinned-css.ts (no imports there, so motion.ts can use it without an import cycle).
export { SIDEWAYS_PINNED_CSS, sidewaysPinnedMotionCss } from "./sideways-pinned-css";

/** The classes these blocks put on a page, for `needsShowpiecesCss`. */
export const SIDEWAYS_PINNED_CLASSES = ["sideways", "story"] as const;
