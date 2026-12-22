/**
 * Showcase (F105, redone in F123): an architectural photography studio.
 * F130 (D-01, D-02): photo first. One wide photograph across the page, the
 * headline beneath it, then the work as a gallery before any long words; the
 * page's one moment is a full-width photograph that opens as you scroll; the
 * closing call to action is the only dark band. Look: Journal ·
 * Bone from the Style library (Newsreader + Inter Tight, 2px corners).
 *
 * Photos: CC0 / public domain from Wikimedia Commons, its own set in
 * photos/showcase/ (credited in photos/CREDITS.md). Every made-up word,
 * figure and photo is marked "to replace" (F046).
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "hello@northlight.example";
const ADDRESS = "Coal Drops Yard, London";

/** One photo per slot; a project keeps its photo wherever it appears. */
const PH = {
  hero: "congress-bowls-wide.jpg",
  moment: "campus-roof.jpg",
  process: "concrete-colonnade.jpg",
  journal: "stairwell-lamp.jpg",
  about: "brick-corner-sky.jpg",
  band: "campus-roof.jpg",
  contact: "odense-brick.jpg",
} as const;

const PROJECTS = {
  reading: { title: "The Reading Room", client: "Wren & Hale Architects", year: "2025", photo: "library-enclosure.jpg", line: "A Victorian library room restored for a university: oak shelves, stained glass, lamps lit one by one. For Wren & Hale Architects, 2025." },
  timber: { title: "Pine House", client: "Atelier Rook", year: "2025", photo: "timber-kitchen.jpg", line: "A pine-lined house for a family of four, built around one wood stove. For Atelier Rook, 2025." },
  screen: { title: "Screen House", client: "Field Architects", year: "2024", photo: "breeze-blocks.jpg", line: "A 1970s house in the sun, wrapped in a screen of concrete blocks that paints the veranda with shadow. For Field Architects, 2024." },
  library: { title: "Hafen Library", client: "Mast & Co", year: "2024", photo: "brick-library.jpg", line: "A university library in dark red brick, with tall slot windows facing the trees. For Mast & Co, 2024." },
  cast: { title: "Cast House", client: "Lumen Hotels", year: "2023", photo: "tower-shadows.jpg", line: "A hotel tower in pale stone, its deep-set windows ruled into bands of shadow, photographed from the pavement against a clear sky. For Lumen Hotels, 2023." },
  orchard: { title: "Orchard Studio", client: "Field Architects", year: "2023", photo: "white-village.jpg", line: "A whitewashed painter's studio under a hard blue sky, its walls left bare but for two small windows. For Field Architects, 2023." },
} as const;

/** Each link says what it opens: the project's own post if it has one, else the work page (from that page, the booking form). */
const card = (p: { title: string; photo: string; line: string }, on: "home" | "work" = "home"): { title: string; line: string; photo: string; link: [string, string] } => ({
  title: p.title,
  line: p.line,
  photo: p.photo,
  link:
    p.title === PROJECTS.library.title
      ? [`Read about ${p.title}`, "/blog/the-week-we-waited"]
      : on === "home"
        ? [`${p.title} on the work page`, "/work"]
        : [`Book a shoot like ${p.title}`, "/contact"],
});

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Northlight photographs architecture for the studios who design it: houses, libraries, stairs and the light that falls on them. Booked six weeks ahead.",
    puck: {
      root: { props: {} },
      content: [
        ...k.photoHero({
          photo: PH.hero,
          phonePhoto: "congress-bowls.jpg",
          eyebrow: "Architectural photography \u00b7 London",
          title: "Buildings photographed in the light they were drawn for",
          line: "Two photographers and a producer, shooting for the architects who design houses, libraries and public rooms.",
          button: ["Book a shoot", "/contact"],
          layout: "split",
          display: false,
        }),
        k.section("surface", [
          k.columns([[k.heading("Selected work", { mark: false })], [k.link("All the work", "/work", "right")]], { widths: "two-one", valign: "bottom", gap: "sm" }),
          k.spacer("sm"),
          k.gallery(Object.values(PROJECTS).map((p) => ({ file: p.photo, caption: `${p.title}, for ${p.client}, ${p.year}` })), { columns: "2", shape: "wide" }),
        ], { paddingY: "lg" }),
        k.section("background", [
          k.stats([["2", "photographers and a producer"], ["48 h", "to the first edit"], ["6 weeks", "usual wait for a shoot"], ["3", "buildings a month"]], { look: "lines", size: "md" }),
        ], { paddingY: "lg" }),
        // The page's one moment: a photograph that opens as you scroll.
        k.section("surface", [k.raw("ImageReveal", { src: img(PH.moment), alt: altOf(PH.moment), caption: "", shape: "screen", placeholder: ["src"] })], { width: "full", paddingY: "xl" }),
        k.section("background", [
          k.quote("They waited three weeks for the right morning and never once asked us to hurry. The photos look the way we drew the building.", "Mara Lindqvist", "Founding architect, Wren & Hale", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [
              k.heading("Four steps, one long day", { eyebrow: "How a shoot goes", mark: false }),
              k.text("The two people who walk the building are the two who shoot it. Nothing is handed to a stranger on the day."),
              k.steps([
                "Walk. A first visit without a camera: where the sun rises, which rooms wake first, what the architect is proudest of.",
                "Wait. We pick the day by the forecast, not the calendar. If the sky is wrong, we move it.",
                "Shoot. One building, one long day, from first light to the last lamp switched on inside.",
                "Edit. A first edit within 48 hours and the full set within a week, sized for print, web and awards entries.",
              ]),
            ],
            [k.image(PH.process, "", "portrait")],
          ], { widths: "two-one", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("What we photograph", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["building", "Architecture", "Whole buildings, inside and out, for portfolios, awards entries and the press.", "See architecture work", "/work"],
              ["house", "Interiors", "Rooms, joinery and the details that took the longest to get right.", "See interiors work", "/work"],
              ["moon", "Dusk and detail", "The building lit from inside at blue hour, then the stair, the handle and the join.", "How dusk shoots are priced", "/studio"],
            ].map(([ic, title, body, label, href]) => [k.icon(ic!, "circle"), k.heading(title!, { level: "h3" }), k.text(body!), k.link(label!, href!)]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("A building is finished once. We wait for the morning it looks the way its architect drew it, and photograph that.", { eyebrow: "The studio" }),
          k.link("About the studio", "/studio"),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.image(PH.journal, "", "wide")],
            [
              k.heading("Why we photograph stairs first", { eyebrow: "From the journal" }),
              k.text("A stair tells you how a building moves. Photograph it well and the rest of the shoot follows the same line."),
              k.link("Read the post", "/blog/why-we-photograph-stairs-first"),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("contact-strip"),
      ],
    },
  };
}

function work(): Page {
  const k = kit("work");
  return {
    path: "/work",
    title: "Work",
    description: "Houses, libraries and stairs photographed by Northlight for architects and designers.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Selected work", { eyebrow: "Work" }),
          k.text("Every building here was photographed on a day we chose for its light, for the studio that designed it."),
        ], { paddingY: "xl", entrance: "rise" }),
        k.section("surface", [k.largeAndTwo([PROJECTS.reading, PROJECTS.timber, PROJECTS.screen].map((p) => card(p, "work")), "h2")], { paddingY: "xl" }),
        k.section("background", [k.heading("We would rather wait a week for the right light than shoot a building badly.", { display: true, align: "center", mark: false })], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [k.largeAndTwo([PROJECTS.library, PROJECTS.cast, PROJECTS.orchard].map((p) => card(p, "work")), "h2")], { paddingY: "xl" }),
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
            [k.image(PH.about, "", "portrait", { x: 50, y: 55 })],
          ], { widths: "two-one", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl", entrance: "rise" }),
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
        k.section("background", [
          k.heading("We take on three buildings a month, so every one gets the whole of our attention.", { display: true, mark: false }),
          k.spacer("sm"),
          k.image(PH.band, "", "wide"),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Questions architects ask", { mark: false }), k.text(`Something else? Write to ${EMAIL} and we'll answer within two working days.`)],
            [
              k.accordion([
                ["What does a shoot cost?", "A day on site, with the visit and the edit, is \u00a32,400. Dusk shoots and second days are quoted with the first."],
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
              k.iconList([[ADDRESS, "map-pin"], [EMAIL, "mail"], ["Monday to Friday, 9:00 to 18:00", "clock"]]),
            ],
            [k.form("Tell us about the building", "Send message", "Thank you. Your message is on its way, and we'll reply by email within two working days.")],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl", entrance: "rise" }),
        k.section("surface", [
          k.columns([
            [k.image(PH.contact, "", "wide")],
            [
              k.heading("Visitors are welcome by appointment", { mark: false }),
              k.text("The studio is in the yard behind the old coal drops. Write first and we'll have the kettle on."),
            ],
          ], { widths: "two-one", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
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
      cover: img(PH.journal),
      coverAlt: altOf(PH.journal),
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
            a.text("If your building has a stair you're proud of, tell us when you book. We'll plan the morning around it.", { tone: "default" }),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "the-week-we-waited",
      title: "The week we waited",
      description: "Hafen Library was ready on a Monday. We photographed it the following Sunday. Why waiting for the light is part of the job.",
      date: "2026-09-08",
      cover: img(PROJECTS.library.photo),
      coverAlt: altOf(PROJECTS.library.photo),
      puck: {
        root: { props: {} },
        content: [
          b.section("background", [
            b.text([
              "The library was finished, the shelves were full and the architects were ready. The sky was not: a week of flat grey cloud, the kind that makes white walls look tired.",
              "So we waited. On Sunday the forecast cleared, and at 7:40 the sun came over the trees and lit the brick the way the first drawings showed it.",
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
      cta: { label: "Book a shoot", href: "/contact" },
      sticky: false,
      style: "background",
      layout: "classic",
      overHero: false,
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
