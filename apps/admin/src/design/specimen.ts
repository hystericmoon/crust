/**
 * F111: "Every element": a specimen of the site's styles for the Design preview: every heading size, text, buttons, a
 * link, cards and each section style, drawn by the same renderer that publishes the site.
 */
import type { Page } from "@crust/blocks";
import { config, richParagraphs, sectionStyleIds, sectionStyleNames } from "@crust/blocks";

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
