/**
 * Showcase (F105, Milestone 11 stage 4): the flagship template. An
 * architectural photography studio, on the Matte look (Oat) with Motion
 * Lively, built to show the 2030 look: a full-screen photo opening with the
 * header on it, moving words, an image reveal, a sideways gallery and a
 * pinned story, then the quieter blocks every site needs.
 *
 * Photos: CC0 only, the architecture shots the other starters already ship
 * (credited in photos/CREDITS.md). Every made-up word, figure and photo is
 * marked "to replace" (F046).
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block, type Kit } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "hello@northlight.example";
const PHONE = "+44 20 7946 0321";
const ADDRESS = "Unit 4, Coal Drops Yard, London N1C 4AB";

/** The made-up projects, one photo each. */
const WORK = [
  { title: "The Long Room", client: "Harbour Studio", year: "2025", photo: "angles.jpg" },
  { title: "Spiral House", client: "Atelier Rook", year: "2025", photo: "wood-spiral.jpg" },
  { title: "Quay Offices", client: "Mast & Co", year: "2024", photo: "grid.jpg" },
  { title: "Orchard Studio", client: "Field Architects", year: "2024", photo: "window-tree.jpg" },
  { title: "Copper Stair", client: "Lumen Hotels", year: "2023", photo: "copper-stair.jpg" },
  { title: "Harbour Steps", client: "City of Leith", year: "2023", photo: "terraces.jpg" },
] as const;

/** A Showpieces block (F103/F104), marked to replace like the kit's own photo blocks. */
const words = (k: Kit, text: string, direction: "left" | "right" = "left") => k.raw("MovingWords", { text, size: "giant", direction, placeholder: ["text"] });
const reveal = (k: Kit, file: string, caption: string) => k.raw("ImageReveal", { src: img(file), alt: altOf(file), caption, shape: "screen", placeholder: ["src"] });
const sideways = (k: Kit, list: readonly { title: string; client: string; year: string; photo: string }[]) =>
  k.raw("SidewaysGallery", {
    shape: "wide",
    images: list.map((w) => ({ src: img(w.photo), alt: altOf(w.photo), caption: `${w.title} · ${w.client}, ${w.year}` })),
    placeholder: ["images"],
  });
const story = (k: Kit, file: string, steps: [string, string][]) =>
  k.raw("PinnedStory", { src: img(file), alt: altOf(file), steps: steps.map(([title, text]) => ({ title, text })), titleLevel: "h3", side: "left", placeholder: ["src", "steps"] });

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Northlight photographs architecture for the studios who design it: houses, libraries, stairs and the light that falls on them. Booked a season ahead.",
    puck: {
      root: { props: {} },
      content: [
        k.section("dark", [
          k.h1("Buildings, in the light they were made for", { eyebrow: "Architectural photography" }),
          k.text("We photograph houses, libraries and public rooms for the architects who design them.", { tone: "default" }),
          k.spacer("xs"),
          k.columns([[k.button("See the work", "/work")], [k.button("Book a shoot", "/contact", "arrow")]], { gap: "sm", widths: "one-three", valign: "middle" }),
        ], { photo: "terraces.jpg", height: "full", valign: "bottom", tint: "medium", parallax: true, focus: { x: 50, y: 55 } }),
        k.section("background", [
          k.heading("A building is finished once. We wait for the morning it looks the way its architect drew it, and photograph that.", { eyebrow: "The studio" }),
          k.link("About the studio", "/studio"),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [words(k, "Houses · Libraries · Stairs · Light")], { width: "full", paddingY: "md" }),
        k.section("background", [reveal(k, "pool-house.jpg", "Valley House for Harbour Studio, photographed at 7:40 on a June morning.")], { width: "full", paddingY: "md" }),
        k.section("background", [
          k.stats([["140", "buildings photographed"], ["11", "countries"], ["48 h", "from the shoot to the first edit"], ["6", "magazine covers this year"]], { look: "lines", size: "lg" }),
        ], { paddingY: "md" }),
        k.section("background", [
          k.columns([[k.heading("Selected work", { mark: false })], [k.link("All the work", "/work", "right")]], { widths: "two-one", valign: "bottom", gap: "sm" }),
          sideways(k, WORK),
        ], { width: "full", paddingY: "lg" }),
        k.section("background", [
          k.heading("How a shoot goes", { eyebrow: "The process", mark: false }),
          story(k, "stair-lights.jpg", [
            ["Walk", "A first visit without a camera: where the sun rises, which rooms wake first, what the architect is proudest of."],
            ["Wait", "We pick the day by the forecast, not the calendar. Most shoots move once; the photos are worth it."],
            ["Shoot", "One building, one long day, from first light to the last lamp switched on inside."],
            ["Edit", "A first edit within 48 hours, the full set within a week, sized for print, web and the awards."],
          ]),
        ], { width: "full", paddingY: "lg" }),
        k.section("surface", [
          k.heading("What we photograph", { mark: false }),
          k.spacer("xs"),
          k.grid([
            { title: "Architecture", text: "Whole buildings, inside and out, for portfolios, awards and the press.", photo: "grid.jpg", link: ["About a building shoot", "/studio"] },
            { title: "Interiors", text: "Rooms, joinery and the details that took the longest to get right.", photo: "shadows.jpg", link: ["About an interior shoot", "/studio"] },
            { title: "Dusk and detail", text: "The building lit from inside at blue hour, and the stair, the handle, the join.", photo: "spiral-amber.jpg", link: ["About a dusk shoot", "/studio"] },
          ], { columns: "3", background: "background" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.quote("They waited three weeks for the right morning and never once asked us to hurry. The photos won us the competition.", "Mara Lindqvist", "Founding architect, Harbour Studio", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("white-stair.jpg")],
            [
              k.heading("Why we photograph stairs first", { eyebrow: "From the journal" }),
              k.text("A stair tells you how a building moves. Photograph it well and the rest of the shoot follows the same line."),
              k.link("Read the post", "/blog/why-we-photograph-stairs-first"),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], {}),
        k.linkedSection("contact-strip"),
      ],
    },
  };
}

function work(): Page {
  const k = kit("work");
  const pair = (w: (typeof WORK)[number]) => [k.image(w.photo), k.heading(w.title, { level: "h3" }), k.text(`For ${w.client}, ${w.year}.`)];
  return {
    path: "/work",
    title: "Work",
    description: "Houses, libraries, offices and stairs photographed by Northlight for architects and designers, 2023 to 2026.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Selected work, 2023 to 2026", { eyebrow: "Work" }),
          k.text("Every building here was photographed on a day we chose for its light, for the studio that designed it."),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.overlay("pool-house.jpg", "Valley House", "A family home above a wooded valley, for Harbour Studio. Shot over two mornings in June.", { height: "large", level: "h2" }),
        ], { paddingY: "sm" }),
        k.section("background", [k.columns([pair(WORK[0]), pair(WORK[1])], { gap: "xl" })], {}),
        k.section("background", [words(k, "First light · Blue hour · Last lamp", "right")], { width: "full", paddingY: "md" }),
        k.section("background", [k.columns([pair(WORK[2]), pair(WORK[3])], { gap: "xl" })], {}),
        k.section("background", [
          k.heading("More from the archive", { mark: false }),
          k.gallery([
            { file: "balconies.jpg", caption: "Quay Apartments, 2024" },
            { file: "concrete-tower.jpg", caption: "Signal Tower, 2023" },
            { file: "atrium.jpg", caption: "The Glass Hall, 2023" },
          ], { columns: "3", shape: "square", lightbox: true }),
        ], {}),
        k.linkedSection("contact-strip"),
      ],
    },
  };
}

function studio(): Page {
  const k = kit("studio");
  return {
    path: "/studio",
    title: "Studio",
    description: "Northlight is two photographers and a producer in London. How we work, what a shoot costs and the questions architects ask first.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Two photographers, one producer, a lot of early mornings", { eyebrow: "The studio" }),
              k.text("We've photographed buildings together since 2016. We still answer our own email, and we still go back to see buildings we shot years ago."),
              k.link("See the work", "/work"),
            ],
            [k.image("home-office.jpg")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("What a shoot includes", { mark: false }),
          k.iconList([
            "A site visit before the shoot, without a camera",
            "One long day on site, from first light to dusk",
            "A first edit within 48 hours",
            "The full set within a week, for print, web and awards",
            "Use for your portfolio, awards and press, for as long as you like",
          ]),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("dark", [
          k.heading("We would rather wait a week for the right light than shoot a building badly.", { display: true, mark: false }),
        ], { photo: "concrete-tower.jpg", tint: "strong", height: "medium", valign: "bottom" }),
        k.section("background", [
          k.columns([
            [k.heading("Questions architects ask", { mark: false }), k.text(`Something else? Write to ${EMAIL} and we'll answer within two working days.`)],
            [
              k.accordion([
                ["What does a shoot cost?", "A day on site, with the visit and the edit, is £2,400. Dusk shoots and second days are quoted with the first."],
                ["How far ahead should we book?", "About six weeks for spring and summer. We keep two days a month for buildings that are ready sooner."],
                ["What if the weather is wrong?", "We move the day, at no cost. We'd rather move it than shoot under a flat grey sky."],
                ["Can magazines use the photos?", "Yes. Press and awards are included; we only ask that the photos are credited."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("contact-strip"),
      ],
    },
  };
}

function contact(): Page {
  const k = kit("contact");
  return {
    path: "/contact",
    title: "Contact",
    description: "Book a shoot with Northlight: tell us about the building and when it's ready. We answer within two working days.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Tell us about the building", { eyebrow: "Book a shoot" }),
              k.text("Where it is, when it's finished and what the photos are for. We answer every message within two working days."),
              k.spacer("xs"),
              k.iconList([[ADDRESS, "map-pin"], [PHONE, "phone"], [EMAIL, "mail"], ["Monday to Friday, 9:00 to 18:00", "clock"]]),
            ],
            [k.form("Tell us about the building", "Send message", "Thank you. Your message is on its way, and we'll reply by email within two working days.")],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [k.image("balconies.jpg", "The studio is in the yard behind the old coal drops. Visitors are welcome by appointment.")], {}),
      ],
    },
  };
}

function contactStrip() {
  const k = kit("strip");
  return {
    id: "contact-strip",
    name: "Contact strip",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("A building almost finished?", { eyebrow: "Book a shoot" })],
          [k.text("Tell us where it is and when it's ready. We answer every message within two working days.", { tone: "default" }), k.button("Book a shoot", "/contact")],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const a = kit("post-stairs");
  const b = kit("post-wait");
  return [
    {
      slug: "why-we-photograph-stairs-first",
      title: "Why we photograph stairs first",
      description: "A stair tells you how a building moves. Why it's the first thing we shoot, and what it teaches us about the rest of the day.",
      date: "2026-10-20",
      cover: img("white-stair.jpg"),
      coverAlt: altOf("white-stair.jpg"),
      puck: {
        root: { props: {} },
        content: [
          a.section("background", [
            a.text([
              "On every shoot, the first frame we take is of the stair. Not because it's the most important room, but because it shows us how the architect thought about moving through the building.",
              "Get the stair right and the rest of the day has a line to follow: the same height, the same direction of light, the same pace.",
            ], { tone: "default" }),
            a.heading("What a stair shows", { mark: false }),
            a.text("Where the light comes from at each floor. How wide the building feels. Whether the architect wanted you to hurry or to stop and look out.", { tone: "default" }),
            a.image("wood-spiral.jpg", "Spiral House: the oak stair took the whole first hour of the shoot."),
            a.text("If your building has a stair you're proud of, tell us when you book. We'll plan the morning around it.", { tone: "default" }),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "the-week-we-waited",
      title: "The week we waited",
      description: "Valley House was ready on a Monday. We photographed it the following Sunday. Why waiting for the light is part of the job.",
      date: "2026-09-08",
      cover: img("pool-house.jpg"),
      coverAlt: altOf("pool-house.jpg"),
      puck: {
        root: { props: {} },
        content: [
          b.section("background", [
            b.text([
              "The house was finished, the furniture was in and the architects were ready. The sky was not: a week of flat grey cloud, the kind that makes white walls look tired.",
              "So we waited. On Sunday the forecast cleared, and at 7:40 the sun came over the trees and lit the terrace the way the first drawings showed it.",
            ], { tone: "default" }),
            b.heading("Why it's worth it", { mark: false }),
            b.text("Photos outlast the opening party by decades. A week's wait is nothing next to the years a good photo will be used.", { tone: "default" }),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
  ];
}

function chrome(): SiteChrome {
  return {
    header: {
      show: true,
      logo: { text: "Northlight", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Work", href: "/work" },
        { label: "Studio", href: "/studio" },
        { label: "Journal", href: "/blog" },
        { label: "Contact", href: "/contact" },
      ],
      cta: { label: "", href: "" },
      sticky: false,
      style: "background",
      layout: "classic",
      overHero: true,
    },
    footer: {
      show: true,
      text: `Architectural photography for the studios who design the buildings. ${ADDRESS}.`,
      columns: [
        { title: "Studio", links: [{ label: "Work", href: "/work" }, { label: "About the studio", href: "/studio" }, { label: "Journal", href: "/blog" }] },
        { title: "Get in touch", links: [{ label: "Book a shoot", href: "/contact" }, { label: EMAIL, href: `mailto:${EMAIL}` }] },
      ],
      copyright: "© {year} {name}",
      style: "surface",
    },
  };
}

function designs(): TemplateDesign[] {
  const k = kit("design");
  return [
    {
      kind: "post",
      content: [
        k.section("background", [
          k.raw("PostDetails", { show: "both", align: "left" }),
          k.raw("PostTitle", { size: "display", align: "left" }),
          k.raw("PostSummary", { align: "left" }),
        ], { width: "narrow", paddingY: "lg" }),
        k.section("background", [k.raw("PostCover", { ratio: "wide" })], { paddingY: "xs" }),
        k.raw("PostContent", {}),
        k.linkedSection("contact-strip"),
      ],
    },
    {
      kind: "blog",
      content: [
        k.section("background", [
          k.raw("BlogTitle", { size: "display", align: "left" }),
          k.raw("BlogIntro", { align: "left" }),
          k.raw("PostList", { look: "list", columns: "auto", count: "all", photo: "yes", date: "yes", summary: "yes", titleLevel: "h2" }),
        ], { width: "narrow", paddingY: "xl" }),
      ],
    },
    {
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("Nothing to see at this address", { level: "h1", display: true, eyebrow: "Page not found", mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped, or the page has moved. The work and the studio are a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.columns([[k.button("Go to the home page", "/")], [k.button("See the work", "/work", "arrow")]], { gap: "sm", widths: "one-three", valign: "middle" }),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const showcaseParts: StarterParts = {
  pages: () => [home(), work(), studio(), contact()],
  sections: () => [contactStrip()],
  posts,
  blog: { title: "Journal", intro: "Notes from shoots: buildings we waited for, stairs we started with, and what the light taught us." },
  chrome,
  designs,
};
