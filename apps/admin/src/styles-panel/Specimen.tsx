/**
 * F111: "Show every element". While on, the canvas is covered by a specimen of the site's styles: every heading size,
 * text, buttons, a link, cards and each section style, drawn by the same renderer that publishes the site, with the
 * draft styles. No scripts run inside it. The switch lives in the Styles panel; leaving the panel turns it off.
 */
import type { Page, Site, SiteTokens } from "@crust/blocks";
import { config, richParagraphs, sectionStyleIds, sectionStyleNames } from "@crust/blocks";
import baseCss from "@crust/blocks/styles.css?raw";
import { renderPage } from "@crust/render";
import { useDeferredValue, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

// --- on/off, shared by the switch and the overlay ---
let on = false;
const listeners = new Set<() => void>();
export const specimenOn = () => on;
export function setSpecimen(next: boolean) {
  on = next;
  if (typeof document !== "undefined") {
    if (next) document.documentElement.setAttribute("data-specimen", "");
    else document.documentElement.removeAttribute("data-specimen");
  }
  listeners.forEach((l) => l());
}
export const useSpecimen = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => on,
    () => false,
  );

/** A block with the same defaults the builder gives a new one, so the renderer gets every prop it expects. */
const block = (type: string, id: string, props: Record<string, unknown>) => ({
  type,
  props: { ...((config.components as Record<string, { defaultProps?: Record<string, unknown> }>)[type]?.defaultProps ?? {}), id, ...props },
});

/** The specimen page: one section per section style, each with the elements that style colours. */
export function specimenPage(): Page {
  const content = sectionStyleIds.map((style, i) =>
    block("Section", `sp-${style}`, {
      background: style,
      paddingY: "lg",
      content: [
        block("Heading", `sp-${style}-h`, {
          text: i === 0 ? "Every element in your styles" : `${sectionStyleNames[style]} sections`,
          level: i === 0 ? "h1" : "h2",
          size: i === 0 ? "display" : undefined,
          eyebrow: i === 0 ? "Specimen" : undefined,
          align: "left",
        }),
        ...(i === 0
          ? [
              block("Heading", "sp-h2", { text: "A section heading", level: "h2", align: "left" }),
              block("Heading", "sp-h3", { text: "A smaller heading", level: "h3", align: "left" }),
              block("Heading", "sp-h4", { text: "The smallest heading", level: "h4", align: "left" }),
            ]
          : []),
        block("Text", `sp-${style}-t`, {
          text: {
            rich: 1,
            blocks: [
              { type: "p", children: [{ text: "Body text the way visitors read it. A " }, { text: "link in the text", href: "https://example.com" }, { text: " shows the link style." }] },
              { type: "p", children: [{ text: "A second paragraph, to show the space between them." }] },
            ],
          },
          align: "left",
          tone: "default",
        }),
        block("Text", `sp-${style}-m`, { text: richParagraphs("Muted text, for dates and small print."), align: "left", tone: "muted" }),
        block("Button", `sp-${style}-b1`, { label: "Primary button", href: "#", variant: "primary", align: "left" }),
        block("Button", `sp-${style}-b2`, { label: "Secondary button", href: "#", variant: "secondary", align: "left" }),
        block("Button", `sp-${style}-b3`, { label: "Arrow link", href: "#", variant: "arrow", align: "left" }),
        ...(i === 0
          ? [
              block("Columns", "sp-cards", {
                count: "2",
                gap: "md",
                column1: [block("Card", "sp-card-1", { title: "A card", titleLevel: "h3", text: "Cards use the card style.", background: "surface" })],
                column2: [block("Card", "sp-card-2", { title: "Another card", titleLevel: "h3", text: "With a link under the words.", linkLabel: "Read more", linkHref: "#", background: "surface" })],
              }),
            ]
          : []),
      ],
    }),
  );
  return { path: "/specimen", title: "Every element", description: "", puck: { root: { props: {} }, content } } as unknown as Page;
}

function canvasEl(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.Puck [class*="_PuckCanvas_"]');
}

/** The overlay over the canvas. Draw it once in the builder; it shows only while the switch is on. */
export function SpecimenOverlay({ site, tokens }: { site: Omit<Site, "tokens">; tokens: SiteTokens }) {
  const shown = useSpecimen();
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(shown ? canvasEl() : null), [shown]);
  const deferred = useDeferredValue(tokens);
  const page = useMemo(() => specimenPage(), []);
  // The site details arrive as a new object every render; compare them by value.
  const siteKey = JSON.stringify(site);
  const html = useMemo(() => {
    if (!shown) return "";
    try {
      return renderPage({ ...(JSON.parse(siteKey) as Omit<Site, "tokens">), tokens: deferred } as Site, page, baseCss);
    } catch {
      return "";
    }
  }, [shown, siteKey, deferred, page]);
  if (!shown || !host) return null;
  return createPortal(
    <section className="sp-specimen" aria-label="Every element">
      <div className="sp-specimen-bar">
        <p className="sp-specimen-note">Every element, with your styles as they are now. Your page is unchanged underneath.</p>
        <button type="button" className="st-button" onClick={() => setSpecimen(false)}>
          Back to the page
        </button>
      </div>
      <iframe className="sp-specimen-frame" title="Every element in your styles" sandbox="" srcDoc={html} />
    </section>,
    host,
  );
}

/** The switch in the Styles panel. */
export function SpecimenSwitch() {
  const shown = useSpecimen();
  // Leaving the Styles panel puts the page back.
  useEffect(() => () => setSpecimen(false), []);
  return (
    <button type="button" className="st-button sp-specimen-switch" aria-pressed={shown} onClick={() => setSpecimen(!shown)}>
      Show every element
    </button>
  );
}
