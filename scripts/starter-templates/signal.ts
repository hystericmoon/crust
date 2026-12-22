/**
 * Signal (F084, redone in F123): a brand and launch agency.
 * F130 (D-01): words first. A very large statement opens the page, the work
 * brings the first pictures in; the sections below
 * alternate flat grounds and show "one large photo, two smaller"; services
 * are a readable three-column list; the closing call to action is the page's
 * only dark band and its one moment: a very large closing line. Look: Nordic
 * · Flare from the Style library (paper and signal orange, Schibsted Grotesk
 * with mono labels, 2px corners).
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { altOf, img, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";
import { signalLogos } from "./photo-sets";

const EMAIL = "hello@signal.example";
const ADDRESS = "Arches Yard, London E8";

/** One photo per slot; a project keeps its photo wherever it appears. */
const PH = {
  about: "moorish-cinema.jpg",
  postCover: "vatican-spiral.jpg",
} as const;

const WORK = {
  northfield: { title: "Northfield Festival", photo: "cinema-curtain.jpg", line: "Identity, stage and signage for a summer festival. 2026.", link: ["Read about Northfield Festival", "/blog/northfield-before-the-line-up"] as [string, string] },
  atlas: { title: "Atlas Architects", photo: "tiled-stair.jpg", line: "A rebrand and website built from their own buildings. 2025.", link: ["Atlas Architects on the work page", "/work"] as [string, string] },
  orbit: { title: "Orbit Workspace", photo: "deco-lobby.jpg", line: "One launch campaign for three buildings. 2025.", link: ["Orbit Workspace on the work page", "/work"] as [string, string] },
};
const TRIO = [WORK.northfield, WORK.atlas, WORK.orbit];

const SERVICES: [string, string][] = [
  ["Strategy", "Two weeks of interviews, research and workshops end in one page: who you're for, what you say, and what you never say. Everything we make afterwards is checked against that page."],
  ["Identity", "Names, logos, type, colour and the rules that hold them together, built to work on a stage, a phone screen and the side of a lorry."],
  ["Campaigns and live events", "Launch films, posters, social and press, planned as one story over six weeks. Then the night itself: stage design, signage and the hundred small decisions a crowd remembers."],
];

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Signal & Co is a brand and launch studio in London: identity, campaigns and live events for teams with a date to hit.",
    puck: {
      root: { props: {} },
      content: [
        k.wordsHero({
          eyebrow: "Brand & launch studio · London",
          title: "Brands and launch nights for teams with a date to hit",
          line: "Three senior people on every launch, from the first call to the night itself.",
          button: ["Start a project", "/contact"],
          layout: "left",
        }),
        k.section("surface", [
          k.columns([[k.heading("Selected work", { mark: false })], [k.link("See all work", "/work", "right")]], { widths: "two-one", valign: "bottom", gap: "sm" }),
          k.spacer("sm"),
          k.largeAndTwo(TRIO),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Some of the teams we've worked with", { level: "h2", align: "center", mark: false }),
          k.logos(signalLogos),
        ], { paddingY: "lg" }),
        k.section("surface", [
          k.heading("A small senior team: a strategist, a designer and a producer on every launch, from day one to launch night.", { eyebrow: "The studio" }),
          k.link("Meet the studio", "/about"),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.heading("What we do", { eyebrow: "Services", mark: false }),
          k.spacer("xs"),
          k.columns(SERVICES.map(([title, body]) => [k.heading(title, { level: "h3" }), k.text(body)]), { gap: "xl", dividers: true }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.stats([["3", "senior people on each launch"], ["9 days", "from brief to first ideas"], ["6 weeks", "from brief to launch"], ["4", "projects at a time"]], { look: "lines", size: "lg" }),
        ], { paddingY: "lg" }),
        k.section("background", [
          k.columns([
            [k.heading("From brief to launch in six weeks", { eyebrow: "How we work", mark: false }), k.text("The same three people run your project from the first call to the launch. You'll never be handed to a junior team after the pitch."), k.button("See prices", "/services", "arrow")],
            [k.steps([
              "Brief and research. Two days with your team, then four days of interviews with your customers.",
              "First ideas on day nine. Three directions, each one shown as it would look on launch day.",
              "Design and build. One direction, made real across every place it needs to appear.",
              "Launch, then measure. We're there on the night, and we report back a month later.",
            ], "circle")],
          ], { widths: "equal", gap: "xl", valign: "middle" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.quote("They showed us real work early, and the people we met at the start were the people who delivered it.", "Maya Okafor", "Director, Northfield Festival", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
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
    description: "Launches, identities and live events by Signal & Co for festivals, labels, architects and workspaces.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Launches, identities and nights people still talk about", { eyebrow: "Work" }),
          k.text("A few of the projects we've made since 2015. Each one started with a brief, a deadline and a team that wanted to be noticed."),
        ], { paddingY: "xl", entrance: "rise" }),
        k.section("surface", [k.largeAndTwo(TRIO.map((w) => (w.link[1] === "/work" ? { ...w, link: [`Ask about a project like ${w.title}`, "/contact"] as [string, string] } : w)), "h2")], { paddingY: "xl" }),
        k.section("background", [k.heading("We say no to most briefs, so we can say yes properly.", { display: true, align: "center", mark: false })], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.heading("More projects", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["Lumen & Co", "Lighting brand, launch film and showroom. 2024."],
              ["Field Notes app", "Name, identity and launch for a note-taking app. 2024."],
              ["Spiral Hotel", "Opening campaign for a hotel in a former bell foundry. 2023."],
            ].map(([title, body]) => [k.heading(title!, { level: "h3" }), k.text(body!)]),
            { gap: "xl", dividers: true },
          ),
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
    description: "Strategy, identity, campaigns and live events by Signal & Co, with fixed prices for each way of working together.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Strategy, identity, campaigns and live events", { eyebrow: "Services" }),
          k.text("Four things we're good at, usually done together. A two-week sprint is a good place to start."),
        ], { width: "narrow", paddingY: "xl", entrance: "rise" }),
        k.section("surface", [
          k.heading("Four things we're good at", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["Strategy", "Interviews, research and one page that says who you're for."],
              ["Identity", "Name, logo, type, colour and the rules that hold them together."],
              ["Campaigns", "A launch told over six weeks, across every channel you use."],
              ["Live events", "Stages, signage and launch nights people remember."],
            ].map(([title, body]) => [k.heading(title!, { level: "h3" }), k.text(body!)]),
            { gap: "lg", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Ways to work with us", { align: "center", mark: false }),
          k.text("Fixed prices, agreed before we start. Travel and printing are charged at cost.", { align: "center" }),
          k.spacer("sm"),
          k.pricing([
            { name: "Sprint", price: "€12,000", period: "two weeks", description: "For a team that needs a clear direction before it spends anything else.", features: ["Strategy workshop", "Customer interviews", "One-page brand strategy", "Three creative directions"], button: ["Book a sprint", "/contact"] },
            { name: "Launch", price: "€38,000", period: "six weeks", description: "Everything from the sprint, made real and launched.", features: ["Everything in the sprint", "Full identity system", "Launch campaign", "Website design", "Launch night support"], button: ["Plan a launch", "/contact"] },
            { name: "Partner", price: "€9,000", period: "per month", description: "For brands that launch often and want the same team each time.", features: ["Two senior people, two days a week", "Campaigns and updates", "Quarterly strategy review"], button: ["Talk to us", "/contact"] },
          ], { highlight: "2", badge: "With launch night", planStyle: "surface" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.table("What each one includes", [
            ["", "Sprint", "Launch", "Partner"],
            ["Strategy", "Yes", "Yes", "Every quarter"],
            ["Identity", "Three directions", "Full system", "Updates"],
            ["Campaign", "No", "Launch campaign", "Monthly"],
            ["Live events", "No", "Launch night", "On request"],
            ["Senior people", "3", "3, plus makers", "2"],
          ], { headers: "both", look: "stripes" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Questions we get asked", { mark: false })],
            [k.accordion([
              ["How soon can you start?", "Usually within three weeks. We take on four projects at a time, so we'll tell you on the first call when a place opens up."],
              ["Do you pitch for free?", "No. We'd rather spend that time on a paid sprint, which gives you real work you keep either way."],
              ["Can you work with our in-house team?", "Yes, and we prefer it. Your team knows things we'd need months to learn."],
              ["Who owns the work?", "You do, in full, once the last invoice is paid. Fonts and photos are licensed in your name."],
            ])],
          ], { widths: "one-two", gap: "xl" }),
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
    description: "Signal & Co is twelve people on one floor in East London: who we are, what we believe and how to join us.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Twelve people, one floor, no account managers", { eyebrow: "The studio" }),
              k.text("Signal started in 2015 in a railway arch with two desks and one client. We're bigger now, but you'll still talk to the people doing the work."),
              k.spacer("sm"),
              k.stats([["2015", "founded in a railway arch"], ["12", "people, all senior"], ["4", "partners"]], { look: "lines", size: "md", align: "left" }),
            ],
            [k.image(PH.about, "", "tall")],
          ], { widths: "two-one", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl", entrance: "rise" }),
        k.section("surface", [
          k.heading("What we believe", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["Say less, mean it", "One clear idea beats five clever ones. We cut until it hurts, then cut once more."],
              ["Ideas on day nine", "Long research phases hide indecision. We show real work early and improve it in the open."],
              ["Same people, start to finish", "The team that pitches is the team that delivers. Nobody is handed over."],
            ].map(([title, body]) => [k.heading(title!, { level: "h3" }), k.text(body!)]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("The partners", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["Dev Malhotra", "Strategy partner. Ran research at a news agency before Signal."],
              ["Lena Brandt", "Design partner. Type nerd, poster collector, former festival designer."],
              ["Kofi Mensah", "Production partner. Has built stages on four continents."],
              ["Rosa Iglesias", "Campaign partner. Writes every line before anyone opens a laptop."],
            ].map(([name, line]) => [k.heading(name!, { level: "h3" }), k.text(line!)]),
            { gap: "lg", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Join us", { mark: false })],
            [k.text(["We hire one or two people a year, always senior, always people who've made things they're proud of.", `Send three projects and a few lines about why to ${EMAIL}.`]), k.button("Send your work", `mailto:${EMAIL}`, "arrow")],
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
    description: "Start a project with Signal & Co. Tell us what you're launching and when; we reply within one working day.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Start a project", { eyebrow: "Contact" }),
              k.text("Tell us what you're launching and when. We reply within one working day, usually with a time for a call."),
              k.spacer("xs"),
              k.iconList([[EMAIL, "mail"], [ADDRESS, "map-pin"]]),
            ],
            [k.form("What are you launching, and when?", "Send brief", "Thank you. Your brief is on its way, and we'll reply within one working day.")],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl", entrance: "rise" }),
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
      // The page's one moment: a very large closing line on the only dark band.
      k.section("dark", [
        k.heading("Got a date? Let's make the night.", { display: true, eyebrow: "Start a project", mark: false }),
        k.spacer("sm"),
        k.button("Start a project", "/contact"),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function footer() {
  const k = kit("footer");
  return {
    id: "site-footer",
    name: "Site footer",
    content: [
      k.section("surface", [
        k.columns([
          [k.heading("Let's make something people talk about.", { mark: false }), k.link(EMAIL, `mailto:${EMAIL}`)],
          [k.raw("Text", { text: { rich: 1, blocks: [{ type: "p", children: [{ text: "Work", href: "/work" }] }, { type: "p", children: [{ text: "Services", href: "/services" }] }, { type: "p", children: [{ text: "Studio", href: "/about" }] }, { type: "p", children: [{ text: "Notes", href: "/blog" }] }] }, align: "left", tone: "default" })],
          [k.text([ADDRESS])],
        ], { widths: "wide-first", gap: "xl" }),
      ], { paddingY: "lg" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const a = kit("post-nine");
  const b = kit("post-northfield");
  return [
    {
      slug: "first-ideas-on-day-nine",
      title: "Why first ideas take nine days",
      description: "Not two, not thirty. Why we show clients real work on day nine of every project, and what happens on the eight days before.",
      date: "2026-10-21",
      cover: img(PH.postCover),
      coverAlt: altOf(PH.postCover),
      puck: {
        root: { props: {} },
        content: [
          a.section("background", [
            a.text([
              "Every project at Signal has the same date in its plan: day nine. That's when the client sees three directions, each one drawn as it would look on launch day.",
              "Two days is too soon: we haven't listened enough. Thirty days is too late: by then everyone has fallen in love with an idea nobody has tested.",
            ], { tone: "default" }),
            a.heading("The eight days before", { mark: false }),
            a.steps(["Days one and two: a workshop with your team and a walk through everything you've made before.", "Days three to six: interviews with customers, people who left and people who never came.", "Days seven and eight: the studio goes quiet, and the three of us on your launch each make one direction."], "plain"),
            a.quote("Day nine was the first time an agency showed us something we could imagine on the street the next morning.", "Theo Grant", "Head of brand, Orbit Workspace", { size: "normal" }),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "northfield-before-the-line-up",
      title: "Selling Northfield before the line-up",
      description: "Tickets had to go on sale with no names on the poster. What we made, and why.",
      date: "2026-08-12",
      cover: img("cinema-curtain.jpg"),
      coverAlt: altOf("cinema-curtain.jpg"),
      puck: {
        root: { props: {} },
        content: [
          b.section("background", [
            b.text([
              "Festivals sell on their line-up. That was the problem: Northfield's wouldn't be ready until June, and the money was needed in March.",
              "So we sold the place instead. One colour, one shape and a promise: the warmest weekend of the summer, whoever is playing.",
            ], { tone: "default" }),
            b.text("By the time the first act was announced, the place already had a face of its own.", { tone: "default" }),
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
      logo: { text: "Signal & Co", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Work", href: "/work" },
        { label: "Services", href: "/services" },
        { label: "Studio", href: "/about" },
        { label: "Notes", href: "/blog" },
        { label: "Contact", href: "/contact" },
      ],
      cta: { label: "Start a project", href: "/contact" },
      sticky: false,
      style: "background",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "A brand and launch studio in East London.",
      columns: [],
      copyright: "© {year} {name}",
      style: "surface",
      kind: "blocks",
      section: "site-footer",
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
          k.heading("Nothing to launch here", { level: "h1", display: true, eyebrow: "Error 404", mark: false }),
          k.raw("Text", { text: richParagraphs("This page has moved, or never existed. The work is still where you left it."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.columns([[k.button("Go to the home page", "/")], [k.button("See the work", "/work", "arrow")]], { gap: "sm", widths: "one-three", valign: "middle" }),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const signalParts: StarterParts = {
  pages: () => [home(), work(), services(), about(), contact()],
  sections: () => [contactStrip(), footer()],
  posts,
  blog: { title: "Notes", intro: "What we're learning from launches, festivals and first ideas." },
  chrome,
  designs,
};
