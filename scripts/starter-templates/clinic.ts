/**
 * Clinic (F125): a physiotherapy and movement clinic, in Direction B
 * "Framed" (F123): a big headline and three short facts on a plain ground,
 * one photo in a tall frame beside them, text never on a photo. Look:
 * Clinic · Sage from the Style library (Plus Jakarta Sans and DM Sans).
 * No team portraits, so the Team page has none. Every made-up word, price,
 * name and photo is marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "hello@alderrow.example";
const PHONE = "0113 496 0170";
const ADDRESS = "6 Alder Row, Leeds LS1 4XX";
const HOURS = "Mon to Fri 8:00 to 19:00, Sat 9:00 to 13:00";

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Alder Row Physiotherapy in Leeds. Back pain, sports injuries and long-term aches, treated by four physios. Book online or call.",
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "Physiotherapy in Leeds",
          title: "Less pain. More of what you like doing.",
          line: "Four physios, one calm clinic. We listen first, then treat, then show you what to do at home.",
          buttons: [["Book a visit", "/book"], ["See treatments", "/treatments"]],
          facts: [["4", "physios on the team"], ["45 min", "at a first visit"], ["7 days", "to most first appointments"]],
          photo: "reception-tall.jpg",
        }),
        k.section("surface", [
          k.heading("Your first visit lasts 45 minutes. We spend the first fifteen just listening.", { eyebrow: "How it works" }),
          k.link("What we treat", "/treatments"),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.heading("What we treat", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["heart-pulse", "Back and neck pain", "Stiff mornings, sore shoulders, a back that goes after lifting."],
              ["dumbbell", "Sports injuries", "Runners' knees, tennis elbow, a sprain that won't settle."],
              ["leaf", "Long-term aches", "Pain that's been there for months. We build a plan that holds."],
            ].map(([ic, title, body]) => [k.icon(ic!, "circle"), k.heading(title!, { level: "h3" }), k.text(body!), k.link("Read more", "/treatments")]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("window-plant-tall.jpg")],
            [
              k.heading("Four steps, no surprises", { eyebrow: "Your visit", mark: false }),
              k.steps([
                "Talk. We hear your story and ask what matters to you.",
                "Check. We test movement and strength, gently.",
                "Treat. Hands-on work, exercises or both.",
                "Plan. A short home plan you can keep up.",
              ]),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.stats([["1,200", "people treated last year"], ["3 to 6", "visits for most people"], ["9 in 10", "would recommend us"], ["1", "plan you can actually follow"]], { look: "lines", size: "lg" }),
        ], { paddingY: "lg" }),
        k.section("surface", [
          k.quote("I'd lived with my back for six years. Three visits in, I'd stopped thinking about it.", "Dan R.", "Patient, 2026", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Before you book", { mark: false }), k.text(`Something else? Ring us on ${PHONE} and we'll answer in plain words.`)],
            [
              k.accordion([
                ["Do I need a referral?", "No. You can book directly with us."],
                ["What should I wear?", "Something you can move in. Shorts or loose trousers are best."],
                ["Do you work with insurers?", "Yes, with most. Tell us your insurer when you book."],
                ["Can I bring someone?", "Of course."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function treatments(): Page {
  const k = kit("treatments");
  return {
    path: "/treatments",
    title: "Treatments",
    description: "Physiotherapy treatments at Alder Row: back and neck, sports injuries, long-term pain and movement classes. Prices and what to expect.",
    puck: {
      root: { props: {} },
      content: [
        k.section("surface", [
          k.h1("Treatments", { eyebrow: "What we do" }),
          k.text("Most people need between three and six visits. We'll tell you our honest guess at your first one."),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.tabs([
            ["Back and neck", "We look at how you sit, lift and sleep, then treat the sore area and the cause. Hands-on work, plus a few exercises.\n\nMost people feel a change in two visits."],
            ["Sports injuries", "Return-to-play plans for runners, cyclists and team players. We test strength before you go back, not after."],
            ["Long-term pain", "Pain that has lasted over three months needs patience. We pace the plan, explain what is happening and keep you moving."],
            ["Movement class", "A gentle class, Thursdays 18:30, for up to eight people. Led by a physio."],
          ], "underline", "h2"),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Prices", { align: "center", mark: false }),
          k.spacer("sm"),
          k.pricing([
            { name: "First visit", price: "£65", period: "45 minutes", description: "Time to listen, test and start treatment.", features: ["Full assessment", "First treatment", "Home plan"], button: ["Book a first visit", "/book"] },
            { name: "Follow-up", price: "£50", period: "30 minutes", description: "Treatment and a check on how you're doing.", features: ["Treatment", "Exercise review", "Notes sent to you"], button: ["Book a follow-up", "/book"] },
            { name: "Movement class", price: "£12", period: "per class", description: "Gentle movement with a physio, in a small group.", features: ["Thursday 18:30", "Up to eight people", "Mats provided"], button: ["Join a class", "/book"] },
          ], { highlight: "2", badge: "Most booked", planStyle: "background" }),
        ], { paddingY: "xl" }),
        k.section("background", [k.image("reception.jpg", "The treatment room is on the first floor, with step-free access by lift.")], { width: "narrow", paddingY: "md" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function team(): Page {
  const k = kit("team");
  const person = ([name, line]: string[]) => [k.heading(name!, { level: "h3" }), k.text(line!)];
  return {
    path: "/team",
    title: "Team",
    description: "Meet the four physios at Alder Row Physiotherapy: their training, what they treat and what they like.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Four physios who like talking to people", { eyebrow: "Team" }),
          k.text("We've worked together for years. You'll see the same person each visit unless you ask for someone else."),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.heading("Who you'll meet", { mark: false }),
          k.spacer("xs"),
          k.columns([
            person(["Nadia Hollis, lead physio", "Back pain and long-term conditions. 18 years in practice. Runs the Thursday class."]),
            person(["Callum Ward", "Sports injuries and return to play. Plays five-a-side badly."]),
          ], { dividers: true, gap: "xl", rowGap: "lg" }),
          k.spacer("md"),
          k.columns([
            person(["Ines Bakker", "Neck, shoulder and desk-job pain. Reads every note twice."]),
            person(["Rohan Sethi", "Newer to the team, great with first-time patients and nervous knees."]),
          ], { dividers: true, gap: "xl", rowGap: "lg" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("What we all agree on", { mark: false }),
              k.iconList(["You know best how your body feels.", "We explain before we treat.", "You leave with a plan, not a mystery.", "We'll say so if you don't need us."]),
            ],
            [k.image("window-plant.jpg")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("We'd rather see you three times than ten.", { display: true, align: "center", mark: false, level: "h2" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function book(): Page {
  const k = kit("book");
  return {
    path: "/book",
    title: "Book",
    description: "Book a physiotherapy visit at Alder Row, Leeds. Opening hours, location and how to reach us.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Book a visit", { eyebrow: "Book" }),
              k.text("Tell us what's bothering you and when suits you. We'll reply by the end of the next working day with a time."),
              k.spacer("xs"),
              k.iconList([[ADDRESS, "map-pin"], [PHONE, "phone"], [EMAIL, "mail"], [HOURS, "clock"]]),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "What's bothering you?",
                fields: [
                  { label: "Phone", kind: "tel", required: "no" },
                  { label: "Best days and times", kind: "text", required: "no" },
                ],
                submitLabel: "Request a visit",
                successMessage: "Thank you. We'll reply by the end of the next working day with a time.",
              }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Find us", { mark: false }),
          k.raw("Map", { place: "Alder Row Physiotherapy", address: "6 Alder Row\nLeeds LS1 4XX", pin: { lat: 53.7997, lng: -1.5492 }, zoom: "street", ratio: "16:9", imageSrc: img("plants-stand.jpg"), placeholder: ["place", "address", "imageSrc"] }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Good to know", { mark: false }),
          k.accordion([
            ["Can I cancel?", "Yes, up to 24 hours before, free."],
            ["Is there parking?", "Two spaces behind the building. Ring and we'll hold one."],
          ]),
        ], { width: "narrow", paddingY: "xl" }),
      ],
    },
  };
}

function bookStrip() {
  const k = kit("strip");
  return {
    id: "book-strip",
    name: "Book strip",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("Not sure what you need?", { eyebrow: "Free call" })],
          [k.text("Ring us for ten minutes. We'll tell you if physio can help, and if it can't, who can.", { tone: "default" }), k.button(`Call ${PHONE}`, `tel:${PHONE.replace(/\s/g, "")}`)],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const a = kit("post-first");
  const b = kit("post-desk");
  return [
    {
      slug: "what-happens-at-a-first-visit",
      title: "What happens at a first physio visit",
      description: "Forty-five minutes, no jargon. What we ask, what we test and what you take home.",
      date: "2026-10-20",
      cover: img("window-plant.jpg"),
      coverAlt: altOf("window-plant.jpg"),
      puck: {
        root: { props: {} },
        content: [
          a.section("background", [
            a.text([
              "The first fifteen minutes are for talking. We ask what hurts, when, and what you want to get back to. There is no wrong answer.",
              "Then we check how you move and how strong you are, gently and one thing at a time. You can stop us whenever you like.",
            ], { tone: "default" }),
            a.heading("What you take home", { mark: false }),
            a.text("A short plan of two or three exercises, written down, and an honest guess at how many visits you'll need.", { tone: "default" }),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "a-sore-back-at-a-desk",
      title: "Three small changes for a sore back at a desk",
      description: "You don't need a new chair. You need to move more often. Three changes that help most people.",
      date: "2026-09-08",
      cover: img("plants-stand.jpg"),
      coverAlt: altOf("plants-stand.jpg"),
      puck: {
        root: { props: {} },
        content: [
          b.section("background", [
            b.text([
              "Most desk-job back pain isn't from sitting wrong. It's from sitting still.",
              "Stand up every half hour, even for a minute. Move your screen to eye height. Walk to someone's desk instead of sending a message once a day.",
            ], { tone: "default" }),
            b.text("If it still hurts after two weeks, come and see us. It's usually quick to sort out.", { tone: "default" }),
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
      logo: { text: "Alder Row", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Treatments", href: "/treatments" },
        { label: "Team", href: "/team" },
        { label: "Book", href: "/book" },
      ],
      cta: { label: "Book a visit", href: "/book" },
      sticky: true,
      style: "surface",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "Physiotherapy and movement, 6 Alder Row, Leeds. Open Monday to Saturday.",
      columns: [
        { title: "Visit", links: [{ label: "Treatments", href: "/treatments" }, { label: "Team", href: "/team" }, { label: "Book", href: "/book" }, { label: "News", href: "/blog" }] },
        { title: "Contact", links: [{ label: PHONE, href: `tel:${PHONE.replace(/\s/g, "")}` }, { label: EMAIL, href: `mailto:${EMAIL}` }] },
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
        k.linkedSection("book-strip"),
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
          k.heading("This page has moved, or was never here", { level: "h1", display: true, eyebrow: "Page not found", mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped, or the page has moved. Treatments and booking are a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("Book a visit", "/book", "arrow"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const clinicParts: StarterParts = {
  pages: () => [home(), treatments(), team(), book()],
  sections: () => [bookStrip()],
  posts,
  blog: { title: "News", intro: "Short, plain notes from the clinic: what to expect, and small things that help." },
  chrome,
  designs,
};
