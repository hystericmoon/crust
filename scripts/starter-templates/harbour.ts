/**
 * Harbour (F084, redone in F123): an architecture and interiors studio.
 * Direction B "Framed": a type-led opening on a flat ground with one photo
 * in a tall frame and three hard facts on a hairline row; the sections
 * below alternate flat grounds and show "one large photo, two smaller";
 * the closing call to action is the page's only dark band. Look: Gallery ·
 * Moss from the Style library (Instrument Serif + Instrument Sans, 2px
 * corners).
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "studio@harbour.example";
const ADDRESS = "Touwbaan, Rotterdam";

/** One photo per slot; a project keeps its photo wherever it appears. */
const PH = {
  hero: "balconies-orebro.jpg",
  moment: "glass-gallery.jpg",
  process: "stairs-glass.jpg",
  journal: "corner-staircase.jpg",
  about: "stair-windows.jpg",
  band: "frederick-house.jpg",
  contact: "round-balconies.jpg",
} as const;

const PROJECTS = {
  valley: { title: "Valley House", photo: "midcentury-house.jpg", line: "A low family home of stone and timber in a clearing of old pines: four rooms and one long terrace. 2025." },
  longRoom: { title: "The Long Room", photo: "library-interior.jpg", line: "A library for a school of 400, with one long glass wall facing the pines. 2024." },
  spiral: { title: "Spiral House", photo: "spiral-stair.jpg", line: "A five-storey town house turned around one glass and steel stair. 2023." },
  orchard: { title: "Orchard Studio", photo: "dining-window.jpg", line: "A painter's studio in an old stone house, its one great window looking over the park. 2022." },
  grid: { title: "Quay Offices", photo: "grid-facade.jpg", line: "Twenty floors of offices for a shipping firm behind one steady grid of glass and steel. 2021." },
  quay: { title: "Quay Apartments", photo: "curved-apartments.jpg", line: "Thirty-two flats on a curve, around a glass stair tower that lights every landing. 2024." },
} as const;

/** Each link says what it opens: the project's own post if it has one, else the projects page (from that page, the contact form). */
const card = (p: { title: string; photo: string; line: string }, on: "home" | "work" = "home"): { title: string; line: string; photo: string; link: [string, string] } => ({
  title: p.title,
  line: p.line,
  photo: p.photo,
  link:
    p.title === PROJECTS.valley.title
      ? [`Read about ${p.title}`, "/blog/valley-house-one-year-on"]
      : on === "home"
        ? [`${p.title} on the projects page`, "/work"]
        : [`Ask about a project like ${p.title}`, "/contact"],
});

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Harbour Studio designs houses, interiors and gardens that stay calm for decades. Eight projects a year, from the first walk on site to the last shelf.",
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "Architecture & interiors · Rotterdam",
          title: "Architects for houses, studios and public rooms",
          line: "One team from the first sketch to the keys, and a visit a year after you move in.",
          buttons: [["See the projects", "/work"], ["Start a project", "/contact"]],
          facts: [["4", "architects and makers"], ["8", "projects a year"], ["14", "years in practice"]],
          photo: PH.hero,
        }),
        k.section("surface", [
          k.heading("We take on eight projects a year and see each one through, from the first walk around the site to the last shelf.", { eyebrow: "The studio" }),
          k.link("Meet the studio", "/about"),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.columns([[k.heading("Selected projects", { mark: false })], [k.link("See all projects", "/work", "right")]], { widths: "two-one", valign: "bottom", gap: "sm" }),
          k.spacer("sm"),
          k.largeAndTwo([PROJECTS.valley, PROJECTS.longRoom, PROJECTS.spiral].map((p) => card(p))),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image(PH.process, "", "portrait")],
            [
              k.heading("Four stages, one team", { eyebrow: "How we work", mark: false }),
              k.text("The people who sketch your house are the people who stand on site with the builder. Nothing gets lost in a handover, because there isn't one."),
              k.steps([
                "Listen. A day on the site with you, in whatever weather it has.",
                "Sketch. Three honest options with a cost for each, then one we develop together.",
                "Build. We're on site every week until the builder hands you the keys.",
                "Live. A year later we come back, see how the house is used, and fix what needs fixing.",
              ]),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("What we do", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["house", "Architecture", "New houses, extensions and studios, from the planning application to the last fitting."],
              ["lightbulb", "Interiors", "Rooms that work: joinery, lighting, colour and furniture chosen with you, not for you."],
              ["trees", "Landscape", "Gardens, courtyards and terraces planted to look better every year than the one before."],
            ].map(([ic, title, body]) => [k.icon(ic!, "circle"), k.heading(title!, { level: "h3" }), k.text(body!), k.link(`More on ${title!.toLowerCase()}`, "/services")]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        // The page's one moment: a photograph that opens as you scroll.
        k.section("surface", [k.raw("ImageReveal", { src: img(PH.moment), alt: altOf(PH.moment), caption: "", shape: "screen", placeholder: ["src"] })], { width: "full", paddingY: "xl" }),
        k.section("background", [
          k.quote("They listened longer than anyone else we met, and it shows in every room. A year on, we still find small things they thought of for us.", "Ingrid Solberg", "Owner, Valley House", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image(PH.journal, "", "wide")],
            [
              k.heading("Why every project starts with a walk", { eyebrow: "From the journal" }),
              k.text("Before we draw a line we spend a day on the site: where the light falls at four o'clock, where the wind comes from, which tree the neighbours love."),
              k.link("Read the post", "/blog/why-we-walk-first"),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("contact-strip"),
      ],
    },
  };
}

function about(): Page {
  const k = kit("about");
  return {
    path: "/about",
    title: "Studio",
    description: "Harbour Studio is four architects and makers in a former rope works in Rotterdam. Who we are, how we work and what we've been recognised for.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("A small studio for houses and the rooms inside them", { eyebrow: "The studio" }),
              k.text("Four architects and makers in a former rope works by the river. We've worked together since 2012, and we still answer our own phone."),
              k.link("See the projects", "/work"),
            ],
            [k.image(PH.about, "", "portrait", { x: 45, y: 55 })],
          ], { widths: "two-one", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl", entrance: "rise" }),
        k.section("surface", [
          k.heading("Why we stay small", { mark: false }),
          k.text([
            "Most studios grow until the founders stop drawing. We decided early that we wouldn't. Eight projects a year is what four people can do properly, with time to visit every site each week and to pick up the phone when a builder has a question.",
            "It also means we choose our clients as carefully as they choose us. If we're not the right studio for your project, we'll say so in the first call, and we'll usually know someone who is.",
          ]),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.heading("The people", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["Mara Lindqvist", "Founding architect. Leads every project's first sketches and still draws by hand."],
              ["Joost de Vries", "Architect. Runs the building sites and keeps budgets honest."],
              ["Ana Ferreira", "Interiors and joinery. Designs the rooms, the cupboards and the light."],
              ["Sam Okoye", "Landscape. Plants gardens that take ten years to be at their best."],
            ].map(([name, line]) => [k.heading(name!, { level: "h3" }), k.text(line!)]),
            { dividers: true, gap: "lg" },
          ),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("We'd rather do eight projects well than twenty in a hurry.", { display: true, mark: false }),
          k.spacer("sm"),
          k.image(PH.band, "", "wide"),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Recognition", { mark: false }), k.text("Awards matter less to us than a client who calls back five years later. These ones we're glad of.")],
            [
              k.table("Awards and shortlists", [
                ["Year", "Award", "Project"],
                ["2026", "Houses of the Year, winner", "Valley House"],
                ["2025", "Interior Design Awards, residential", "Spiral House"],
                ["2024", "Public Building Prize, shortlist", "The Long Room"],
                ["2022", "Timber in Architecture, winner", "Orchard Studio"],
                ["2019", "Young Practice Award", "Harbour Studio"],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("contact-strip"),
      ],
    },
  };
}

function services(): Page {
  const k = kit("services");
  return {
    path: "/services",
    title: "Services",
    description: "Architecture, interiors and landscape by Harbour Studio: what each includes, how we charge and the questions clients ask first.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Three ways in, one team all the way", { eyebrow: "Services" }),
          k.text("Most projects start with a site study and grow from there. Some only need a room. Either way, you work with the same four people from the first call."),
        ], { width: "narrow", paddingY: "xl", entrance: "rise" }),
        k.section("surface", [
          k.columns(
            [
              ["Architecture", "New houses, extensions and studios. We take care of the drawings, the planning application, finding the right builder and the weekly site visits.", "Typical projects take twelve to twenty months from the first sketch to moving in."],
              ["Interiors", "Kitchens, libraries, bathrooms and whole floors. We design the joinery, choose materials and light with you, and work with makers we've known for years.", "Most interiors take three to six months."],
              ["Landscape", "Gardens, courtyards and roof terraces, planted for the soil and the light you have. We draw the plan, choose every plant and come back in the first spring to see what took.", "Planting happens in spring or autumn."],
            ].map(([title, body, time]) => [k.heading(title!, { level: "h2", mark: false }), k.text(body!), k.text(time!, { tone: "default" })]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("How we charge", { align: "center", mark: false }),
          k.text("Fixed prices where we can, and a clear percentage where we can't. No hourly surprises.", { align: "center" }),
          k.spacer("sm"),
          k.pricing([
            { name: "Site study", price: "€2,400", period: "fixed", description: "Two days on site and a written study of what's possible, what it costs and what needs permission.", features: ["Site visit and measured survey", "Planning check", "Three sketch options", "A cost range from a builder"], button: ["Book a site study", "/contact"] },
            { name: "Full project", price: "9%", period: "of the build cost", description: "Architecture from the first sketch to the keys, for new houses and large renovations.", features: ["Everything in the site study", "Drawings and planning application", "Builder tender and contract", "Weekly site visits", "A return visit after one year"], button: ["Start a project", "/contact"] },
            { name: "Interiors", price: "from €6,500", period: "per room", description: "Rooms, joinery, lighting and furniture, for homes that already work from the outside.", features: ["Measured drawings", "Joinery and lighting design", "Materials and samples", "Makers found and managed"], button: ["Ask about a room", "/contact"] },
          ], { highlight: "2", badge: "Most chosen", planStyle: "surface" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Questions clients ask", { mark: false }), k.text(`Something else? Write to ${EMAIL} and we'll answer within two working days.`)],
            [
              k.accordion([
                ["How long does a house take?", "Twelve to twenty months from the first sketch to moving in. Planning permission is usually the slowest part, and we start on it early."],
                ["Do you work outside the city?", "Yes, anywhere we can reach in about two hours, so we can still visit the site every week."],
                ["Can you work with a builder we already know?", "Gladly. We'll meet them early, and we'll still check every price they give against our own estimate."],
                ["What if the budget changes halfway?", "It happens on most projects. We show you what each change costs before anything is decided, and keep a running total you can see at any time."],
                ["Do you take on small jobs?", "One room or one garden is fine. We keep a few places each year for projects under €50,000."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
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
    title: "Projects",
    description: "Houses, interiors, gardens and public rooms by Harbour Studio.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Selected projects", { eyebrow: "Projects" }),
          k.text("Houses, interiors, gardens and a few public rooms. Every one was visited weekly by the people who drew it."),
        ], { paddingY: "xl", entrance: "rise" }),
        k.section("surface", [k.largeAndTwo([PROJECTS.valley, PROJECTS.longRoom, PROJECTS.spiral].map((p) => card(p, "work")), "h2")], { paddingY: "xl" }),
        k.section("background", [k.heading("Every project starts with a walk around the site.", { display: true, align: "center", mark: false })], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [k.largeAndTwo([PROJECTS.quay, PROJECTS.orchard, PROJECTS.grid].map((p) => card(p, "work")), "h2")], { paddingY: "xl" }),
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
    description: "Write to Harbour Studio about your house, room or garden. We answer within two working days.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Tell us about the place", { eyebrow: "Contact" }),
              k.text("A few lines are enough: where it is, what you'd like to change and roughly when. We answer every message within two working days."),
              k.spacer("xs"),
              k.iconList([[ADDRESS, "map-pin"], [EMAIL, "mail"], ["Monday to Friday, 9:00 to 17:30", "clock"]]),
            ],
            [k.form("Tell us about your project", "Send message", "Thank you. Your message is on its way, and we'll reply by email within two working days.")],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl", entrance: "rise" }),
        k.section("surface", [
          k.columns([
            [k.image(PH.contact, "", "wide")],
            [
              k.heading("Visitors are welcome by appointment", { mark: false }),
              k.text("The studio is on the first floor, above the old rope walk. Write first and we'll have the kettle on."),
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
          [k.heading("Have a site, a house or a room in mind?", { eyebrow: "Start a project" })],
          [k.text("Write a few lines about it. We answer every message within two working days.", { tone: "default" }), k.button("Start a project", "/contact")],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const a = kit("post-walk");
  const b = kit("post-valley");
  return [
    {
      slug: "why-we-walk-first",
      title: "Why every project starts with a walk",
      description: "Before we draw a line, we spend a day on the site. What we look for, and why it saves our clients money.",
      date: "2026-10-14",
      cover: img(PH.journal),
      coverAlt: altOf(PH.journal),
      puck: {
        root: { props: {} },
        content: [
          a.section("background", [
            a.text([
              "Every project we take on starts the same way: a whole day on the site, with the client if they can spare it, and without a sketchbook for the first hour.",
              "It sounds slow. It's the fastest thing we do. Almost every expensive change we've seen on a building site goes back to something nobody noticed at the start.",
            ], { tone: "default" }),
            a.heading("What we look for", { mark: false }),
            a.text([
              "Where the light falls at nine in the morning and at four in the afternoon. Which way the rain comes from. Where the neighbours' windows look. Which tree everyone on the street would miss.",
              "We also listen: to traffic, to a school playground two streets away, to the quiet corner of the garden where the client always ends up standing.",
            ], { tone: "default" }),
            a.image(PROJECTS.longRoom.photo, "", "wide"),
            a.quote("We moved the whole house four metres east after that first day. It cost nothing on paper and gave us the morning sun.", "Ingrid Solberg", "Owner, Valley House", { size: "normal" }),
            a.text("If you're thinking about a project, the walk is where we'd start. It's part of every site study, and you keep the notes whether you work with us or not.", { tone: "default" }),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "valley-house-one-year-on",
      title: "Valley House, one year on",
      description: "We went back to Valley House a year after the family moved in. What worked, what didn't, and the one thing we'd change.",
      date: "2026-09-02",
      cover: img(PROJECTS.valley.photo),
      coverAlt: altOf(PROJECTS.valley.photo),
      puck: {
        root: { props: {} },
        content: [
          b.section("background", [
            b.text([
              "A year after handing over the keys, we go back to every house we've designed. We bring coffee, a notebook and a carpenter, and we ask the same question: what would you change?",
              "At Valley House the answer was short. The terrace is used every evening, even in October. The children have claimed the window seat on the stairs. The pool is colder than promised.",
            ], { tone: "default" }),
            b.heading("The one thing we'd change", { mark: false }),
            b.text("The kitchen drawers. We made them deep and wide, and they're too heavy when full. Our carpenter split them in two that afternoon, and we've changed the way we draw drawers since.", { tone: "default" }),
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
      logo: { text: "Harbour Studio", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Studio", href: "/about" },
        { label: "Services", href: "/services" },
        { label: "Projects", href: "/work" },
        { label: "Journal", href: "/blog" },
        { label: "Contact", href: "/contact" },
      ],
      cta: { label: "", href: "" },
      sticky: false,
      style: "background",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: `Architecture, interiors and landscape from a former rope works in Rotterdam. ${ADDRESS}.`,
      columns: [
        { title: "Studio", links: [{ label: "About the studio", href: "/about" }, { label: "Services", href: "/services" }, { label: "Projects", href: "/work" }] },
        { title: "Get in touch", links: [{ label: "Contact", href: "/contact" }, { label: "Journal", href: "/blog" }, { label: EMAIL, href: `mailto:${EMAIL}` }] },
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
          k.heading("This page has moved, or was never built", { level: "h1", display: true, eyebrow: "Page not found", mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped, or the page has moved. The projects and the studio are a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.columns([[k.button("Go to the home page", "/")], [k.button("See the projects", "/work", "arrow")]], { gap: "sm", widths: "one-three", valign: "middle" }),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const harbourParts: StarterParts = {
  pages: () => [home(), about(), services(), work(), contact()],
  sections: () => [contactStrip()],
  posts,
  blog: { title: "Journal", intro: "Notes from the studio: sites we've walked, houses we've gone back to, and what we've learned." },
  chrome,
  designs,
};
