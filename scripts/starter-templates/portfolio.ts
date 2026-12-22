/**
 * Portfolio (F124): a freelance brand and packaging designer. Direction B
 * "Framed" (F123): a big headline and three short facts on a plain ground,
 * one photo in a frame beside them, text never on a photo. Look: Maison ·
 * Bordeaux from the Style library (Bodoni Moda + Hanken Grotesk, square
 * corners). Home, Work, About, Contact; one dark band per page (the
 * closing strip). Pictures: packaging drawn for Crust (drawn/portfolio.js),
 * original work, one brand per project, no real brands.
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { altOf, img, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "hello@tavimarsh.example";
const PHONE = "+44 117 496 0138";
const ADDRESS = "Studio 3, Wapping Wharf Yard, Bristol";

const WORK = {
  celadon: { title: "Celadon Pottery", photo: "celadon-set.jpg", line: "A brand and box set for a two-person pottery. The glaze colour became the brand colour. 2026." },
  dark: { title: "Dark Hours Tea", photo: "dark-hours-tins.jpg", line: "Tins, labels and a tasting card for a tea blender who sells by post. 2025." },
  amber: { title: "Amber Soap Co.", photo: "amber-wraps.jpg", line: "A wrap and label system that works for six scents with one print run. 2025." },
} as const;

function home(): Page {
  const k = kit("home");
  const w = Object.values(WORK);
  return {
    path: "/",
    title: "Home",
    description: "Tavi Marsh designs brands and packaging for small makers. Ten projects a year, from the first sketch to the print run.",
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "Brand and packaging design",
          title: "I design the things people pick up and keep",
          line: "Labels, boxes and brand identities for small makers. One designer, ten projects a year.",
          buttons: [["See the work", "/work"], ["Say hello", "/contact"]],
          facts: [["2017", "designing for makers since"], ["10", "a year, never more"], ["1", "designer, so you get me"]],
          photo: "packaging-group.jpg",
        }),
        k.section("surface", [
          k.heading("Small makers deserve packaging as good as their product. I'll make it, and I'll stay until it's printed.", { eyebrow: "About me" }),
          k.link("More about me", "/about"),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.columns([[k.heading("Recent work", { mark: false })], [k.link("All work", "/work", "right")]], { widths: "two-one", valign: "bottom", gap: "sm" }),
          k.cardSlider("Recent work", w.map((x) => ({ title: x.title, text: x.line, photo: x.photo, link: [`${x.title} on the work page`, "/work"] as [string, string] })), { visible: "3", background: "surface" }),
        ], {}),
        k.section("surface", [
          k.stats([["6", "weeks for a typical brand project"], ["2", "rounds of changes at most per stage"], ["3", "countries my clients ship to"], ["2", "working days to reply, at most"]], { look: "lines", size: "lg" }),
        ], { paddingY: "md" }),
        k.section("background", [
          k.heading("What I can do for you", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["tag", "Brand identity", "A name treatment, colours, type and a one-page guide you can actually use."],
              ["package", "Packaging", "Boxes, labels and wraps, drawn to the printer's specs so nothing surprises you."],
              ["laptop", "Small websites", "A simple shop or portfolio site, built to match the brand. I design it, you edit it."],
            ].map(([ic, title, body]) => [k.icon(ic!, "square"), k.heading(title!, { level: "h3" }), k.text(body!), k.link(`Ask about ${title!.toLowerCase()}`, "/contact")]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [
              k.heading("Four steps, no surprises", { eyebrow: "How it goes", mark: false }),
              k.steps([
                "Visit. A day at your workshop, or a call.",
                "Sketch. Three rough ideas, not twenty.",
                "Refine. Weekly rounds, two at most per stage.",
                "Hand over. Print-ready files and a short guide.",
              ]),
            ],
            [k.image("amber-proof.jpg")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.image("dark-hours-label.jpg")],
            [k.heading("A label has a few seconds", { eyebrow: "Up close", mark: false }), k.text("Name first, flavour second, everything else round the side. I print each label at full size and try it on the real tin before it goes to press.")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("contact-strip"),
      ],
    },
  };
}

function work(): Page {
  const k = kit("work");
  const pair = (a: { title: string; photo: string; line: string }) => [k.image(a.photo), k.heading(a.title, { level: "h3" }), k.text(a.line)];
  return {
    path: "/work",
    title: "Work",
    description: "Selected brand and packaging projects by Tavi Marsh.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Selected work", { eyebrow: "Work" }),
          k.text("Brands and packaging for small makers. Each one started with a visit to the workshop."),
        ], { paddingY: "xl", width: "narrow" }),
        k.section("background", [
          k.columns([
            [k.image(WORK.celadon.photo)],
            [k.heading(WORK.celadon.title, { level: "h2" }), k.text(WORK.celadon.line)],
          ], { widths: "two-one", valign: "bottom", gap: "xl" }),
        ], { paddingY: "md" }),
        k.section("background", [k.columns([pair(WORK.dark), pair(WORK.amber)], { gap: "xl" })], {}),
        k.section("background", [
          k.heading("Up close", { mark: false }),
          k.columns([[k.image("celadon-tag.jpg")], [k.image("dark-hours-label.jpg")], [k.image("amber-label.jpg")]], { gap: "lg" }),
        ], { paddingY: "lg" }),
        k.section("surface", [k.heading("I start with the maker, not the logo.", { display: true, align: "center", mark: false })], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("Studio notes", { mark: false }),
              k.text("Paper stocks and colour swatches for a label test. Most ideas start on the desk, long before a screen."),
            ],
            [k.image("paper-proofs.jpg")],
          ], { widths: "one-two", valign: "middle", gap: "xl" }),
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
    title: "About",
    description: "Tavi Marsh is a freelance brand and packaging designer in Bristol. How I work, what I've done and who I've worked with.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          // The headline has the full width: beside the picture it broke into six short lines.
          k.h1("One designer, ten projects a year", { eyebrow: "About" }),
          k.columns([
            [
              k.text("I'm Tavi. I've designed for small makers since 2017, first at an agency and now on my own. I answer my own email."),
              k.link("See the work", "/work"),
            ],
            [k.image("desk-flatlay.jpg", "", "portrait")],
          ], { widths: "equal", valign: "top", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("How I work", { mark: false }),
          k.text([
            "Every project starts with a visit to your workshop, or a long call if you're far away. I want to see how you make things and how people buy them.",
            "Then I send three rough ideas, not twenty. We pick one together and I refine it. You see work every week, and the price doesn't change on the way.",
          ]),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.heading("Step by step", { mark: false }),
          k.steps([
            "Visit. A day at your workshop, or a call.",
            "Sketch. Three rough ideas.",
            "Refine. Weekly rounds, two at most per stage.",
            "Hand over. Print-ready files and a short guide.",
          ]),
        ], { paddingY: "xl" }),
        k.section("surface", [k.heading("Good packaging should still look right after a year in a kitchen.", { display: true, mark: false })], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Where I've worked", { mark: false }), k.text("A few of the people I've made things for.")],
            [
              k.table("Selected clients", [
                ["Year", "Client", "What I made"],
                ["2026", "Celadon Pottery", "Brand and boxes"],
                ["2025", "Dark Hours Tea", "Tins and labels"],
                ["2025", "Amber Soap Co.", "Wrap and labels"],
                ["2024", "Mill Lane Bakery", "Bags and shop sign"],
                ["2023", "Fern & Ash", "Brand identity"],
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
    description: "Write to Tavi Marsh about a brand or packaging project. Replies within two working days.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Tell me what you make", { eyebrow: "Contact" }),
              k.text("A few lines are enough: what you make, who buys it and when you'd like to start. I reply within two working days."),
              k.spacer("xs"),
              k.iconList([[ADDRESS, "map-pin"], [PHONE, "phone"], [EMAIL, "mail"], ["Monday to Thursday, 9:30 to 17:00", "clock"]]),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "Tell me about your project",
                fields: [
                  { label: "Phone", kind: "tel", required: "no" },
                  { label: "Roughly when would you like to start?", kind: "text", required: "no" },
                ],
                submitLabel: "Send message",
                successMessage: "Thank you. Your message is on its way. I'll reply by email within two working days.",
              }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [k.image("bakery-bags.jpg", "Bags and a shop sign for Mill Lane Bakery. To see more in person, visit the studio by appointment.")], {}),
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
          [k.heading("Have a project in mind?", { eyebrow: "Say hello", mark: false })],
          [k.text("Tell me what you make and who it's for. I reply within two working days.", { tone: "default" }), k.button("Start a conversation", "/contact")],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function chrome(): SiteChrome {
  return {
    header: {
      show: true,
      logo: { text: "Tavi Marsh", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Work", href: "/work" },
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
      cta: { label: "Start a project", href: "/contact" },
      sticky: true,
      style: "background",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "Brand and packaging design for small makers. Bristol, working worldwide by email.",
      columns: [
        { title: "Pages", links: [{ label: "Work", href: "/work" }, { label: "About", href: "/about" }, { label: "Contact", href: "/contact" }] },
        { title: "Say hello", links: [{ label: EMAIL, href: `mailto:${EMAIL}` }] },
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
          k.raw("Text", { text: richParagraphs("The address may be mistyped, or the page has moved. The work is a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.columns([[k.button("Go to the home page", "/")], [k.button("See the work", "/work", "arrow")]], { gap: "sm", widths: "one-three", valign: "middle" }),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

function posts(): Post[] {
  const a = kit("post-visit");
  const b = kit("post-three");
  const mk = (k: ReturnType<typeof kit>, slug: string, title: string, description: string, date: string, cover: string, paras: string[]): Post => ({
    slug, title, description, date,
    cover: img(cover),
    coverAlt: altOf(cover),
    puck: { root: { props: {} }, content: [k.section("background", [k.text(paras, { tone: "default" })], { width: "narrow", paddingY: "md" })] },
  });
  return [
    mk(a, "why-i-visit-first", "Why every project starts with a visit", "Before I draw anything, I spend a day in the workshop. What I look for, and why it saves money.", "2026-10-14", "visit-notes.jpg", [
      "Every project starts the same way: a day in your workshop, watching how things are made, wrapped and sent.",
      "It sounds slow. It is the fastest thing I do, because most expensive changes trace back to something nobody noticed at the start.",
    ]),
    mk(b, "three-ideas-not-twenty", "Three ideas, not twenty", "Why I show three rough ideas at the first round, and what happens next.", "2026-09-02", "three-routes.jpg", [
      "A long list of options feels generous, but it hands you the hard work. Three ideas means I have already chosen what is worth your time.",
      "We pick one together, then refine it over weekly rounds, two at most per stage, until it is ready for the printer.",
    ]),
  ];
}

export const portfolioParts: StarterParts = {
  pages: () => [home(), work(), about(), contact()],
  sections: () => [contactStrip()],
  posts,
  blog: { title: "Notes", intro: "Short notes from the desk: how I work, what I have learned and what small makers ask me most." },
  chrome,
  designs,
};
