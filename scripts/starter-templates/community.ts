/**
 * Community (F127): a small charity, Little Orchard Community Garden and
 * Food Share. F130 (D-01, D-02): words first. A large statement fills the
 * first screen, the next section brings a photo in, and the week is set out as
 * a table, so it reads unlike Clinic. Text never on a photo. Look: Playground · Sunny from the Style library (warm cream,
 * rounded shapes, friendly type). No faces: the photos are a food pantry,
 * a market table and a book stack. Donations have no payment feature, so the
 * Donate buttons go to Get involved until the owner adds a donation link. Every made-up
 * word, number, name and photo is marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "hello@littleorchard.example";
const PHONE = "0117 496 0134";
const ADDRESS = "The Old Orchard, Marsh Lane, Bristol BS3 1XX";
const HOURS = "Garden Saturdays 10:00 to 13:00, Food share Wednesdays 16:00 to 18:30";
/** Replace with the charity's own donation page (Crust has no payment features). */
const DONATE = "/get-involved";

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Little Orchard is a community garden and food share in Bristol. Grow with us on Saturdays, collect a bag on Wednesdays, or give what you can.",
    puck: {
      root: { props: {} },
      content: [
        k.wordsHero({
          eyebrow: "A community garden in Bristol",
          title: "Good food, grown together, shared with everyone.",
          line: "Come and dig, come and collect, or come for a cup of tea.",
          button: ["Get involved", "/get-involved"],
          layout: "centred",
        }),
        k.section("surface", [
          k.columns([
            [k.image("pantry-tall.jpg", "", "tall")],
            [
              k.heading("We started with one patch of waste ground and a wheelbarrow. Now it's a garden and a food share.", { eyebrow: "Who we are" }),
              k.text("Little Orchard is a garden, a food share and a place to sit down. There's a wooden larder by the gate, open every day."),
              k.link("Read about our work", "/our-work"),
            ],
          ], { widths: "one-two", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("A week at Little Orchard", { mark: false }),
          k.table("When to come", [
            ["When", "What", "Cost"],
            ["Wednesdays, 16:00 to 18:30", "Food share", "Pay what you can, or nothing"],
            ["Saturdays, 10:00 to 13:00", "Garden session", "Free"],
            ["One evening a month", "Workshop", "Free, with a short sign-up"],
          ], { look: "lines" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.heading("What we do", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["leaf", "Grow", "Saturday sessions in the garden. Tools, gloves and tea provided, no experience needed."],
              ["apple", "Share", "Every Wednesday we give out fresh vegetables and store cupboard food. Pay what you can, or nothing."],
              ["book-open", "Learn", "Workshops on seeds, compost and cooking on a budget, plus a swap shelf for seeds and seedlings."],
            ].map(([ic, title, body]) => [k.icon(ic!, "circle"), k.heading(title!, { level: "h3" }), k.text(body!), k.link(`More about ${title === "Grow" ? "the garden" : title === "Share" ? "the food share" : "workshops"}`, "/our-work")]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("A Wednesday at the food share", { eyebrow: "How it works", mark: false }),
              k.steps([
                "Walk in. There's no form and no questions.",
                "Choose what you'd like from the tables.",
                "Pay what you can, or nothing at all.",
                "Stay for a cup of tea if you have time.",
              ]),
            ],
            [k.image("village-market.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.stats([["38", "growing beds"], ["12", "beds grown for the food share"], ["Free", "to join, no sign-up needed"], ["1", "shelf for swapping seeds"]], { look: "lines", size: "lg" }),
        ], { paddingY: "lg" }),
        k.section("background", [
          k.quote("I came for the cabbages and stayed for the people. Now I run the Saturday tea rota.", "Mira K.", "Volunteer since 2025", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [
              k.heading("Give what you can", { mark: false }),
              k.text("Gifts buy seeds, tools and compost. Ask us how to give."),
              k.button("Donate", DONATE, "secondary"),
            ],
            [
              k.accordion([
                ["Do I need to live nearby?", "No. Everyone is welcome, wherever you live."],
                ["Is it really free?", "Yes. If you can give something, there's a jar. If you can't, take what you need."],
                ["Can I bring my children?", "Yes. There's a small patch just for children, with child-sized tools."],
                ["I've never grown anything.", "Perfect. Someone will show you where to start."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("join-strip"),
      ],
    },
  };
}

function ourWork(): Page {
  const k = kit("work");
  return {
    path: "/our-work",
    title: "Our work",
    description: "What Little Orchard does: the community garden, the Wednesday food share and workshops. Times, what to bring and what we've grown.",
    puck: {
      root: { props: {} },
      content: [
        k.section("surface", [
          k.h1("Our work", { eyebrow: "What we do" }),
          k.text("Three things, all of them open to anyone. Here's what each one looks like, and when to come."),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.tabs([
            ["The garden", "Saturdays 10:00 to 13:00, all year. We dig, plant, weed and harvest together, with a tea break in the middle.\n\nThere are 38 raised beds. Twelve are tended by volunteers for the food share, the rest by neighbours who'd like a patch of their own."],
            ["Food share", "Wednesdays 16:00 to 18:30. Fresh vegetables from the garden, plus bread, tins and dry goods donated by local shops.\n\nPay what you can, or nothing. Nobody asks why."],
            ["Workshops", "One evening a month: seed saving, composting, cooking with what's in season, mending tools.\n\nFree, with a short sign-up so we know how much tea to make."],
          ], "underline", "h2"),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("pantry-tall.jpg", "", "tall")],
            [
              k.heading("The community larder", { eyebrow: "Open every day", mark: false }),
              k.text("Beside the garden gate there's a wooden larder. Anyone can leave a tin, a jar of jam or a bag of apples, and anyone can take what they need. It's never locked."),
              k.iconList(["Leave what you can spare", "Take what you need", "Please keep it tidy", "Check dates on anything tinned or packed"]),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("At a glance", { align: "center", mark: false }),
          k.spacer("sm"),
          k.stats([["38", "raised beds", "12 grown for the food share"], ["2", "open sessions a week", "Wednesdays and Saturdays"], ["1", "workshop evening a month", "Free, with a short sign-up"], ["All", "ages welcome", "Child-sized tools provided"]], { look: "boxes", size: "lg" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Seed and plant swap", { eyebrow: "Learn", mark: false }), k.text("A shelf in the shed for spare seeds and young plants. Bring some, take some, and ask a volunteer what grows well here. Every spring we pot up seedlings to give away.")],
            [k.image("seedling-pot.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("join-strip"),
      ],
    },
  };
}

function getInvolved(): Page {
  const k = kit("involved");
  return {
    path: "/get-involved",
    title: "Get involved",
    description: "Volunteer, collect a food bag, give a donation or ask us a question. How to reach Little Orchard in Bristol.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Get involved", { eyebrow: "Join us" }),
              k.text("Tell us how you'd like to help, or what you'd like to know. A volunteer will reply within two working days."),
              k.spacer("xs"),
              k.iconList([[ADDRESS, "map-pin"], [PHONE, "phone"], [EMAIL, "mail"], [HOURS, "clock"]]),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "How would you like to help, or what would you like to ask?",
                fields: [{ label: "Phone", kind: "tel", required: "no" }],
                submitLabel: "Send",
                successMessage: "Thank you. A volunteer will reply within two working days.",
              }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Ways to help", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["leaf", "Volunteer", "Come on a Saturday. Gloves, tools and tea are waiting. Give an hour or the whole morning."],
              ["gift", "Donate", "Gifts pay for seeds, tools and compost. Email us and we'll tell you how to give."],
              ["handshake", "Partner with us", "Shops, schools and firms: we'd love to hear from you about surplus food, tools or a team day."],
            ].map(([ic, title, body]) => [k.icon(ic!, "circle"), k.heading(title!, { level: "h3" }), k.text(body!)]),
            { gap: "xl", dividers: true },
          ),
          k.spacer("md"),
          k.button("Email us about donating", `mailto:${EMAIL}`, "secondary"),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Find us", { mark: false }),
          k.text([ADDRESS, "Follow Marsh Lane to the green gate, with the wooden larder beside it. The main path from the gate is level."], { tone: "default" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Good to know", { mark: false }),
          k.accordion([
            ["Is there step-free access?", "Yes. The main path is level and the larder and tea table are on it."],
            ["Where do I park?", "There's room for bicycles by the gate. The nearest car park is two minutes away on Marsh Lane."],
            ["Can my school or group visit?", "Yes. Ask for a group visit and we'll plan something that suits."],
          ]),
        ], { width: "narrow", paddingY: "xl" }),
      ],
    },
  };
}

function joinStrip() {
  const k = kit("strip");
  return {
    id: "join-strip",
    name: "Join strip",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("Come and dig with us", { eyebrow: "Saturdays, 10 to 1" })],
          [k.text("No sign-up and no experience needed. We'll have the kettle on.", { tone: "default" }), k.button("Get involved", "/get-involved")],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const a = kit("post-share");
  const b = kit("post-winter");
  return [
    {
      slug: "how-the-wednesday-food-share-works",
      title: "How the Wednesday food share works",
      description: "No forms, no questions. What to expect if you've never been, and how to give something back if you'd like to.",
      date: "2026-11-18",
      cover: img("village-market.jpg"),
      coverAlt: altOf("village-market.jpg"),
      puck: {
        root: { props: {} },
        content: [
          a.section("background", [
            a.text([
              "The doors open at four. Tables are laid out with whatever the garden and our local shops have given us that week. Take what you need.",
              "There's a jar by the door. Put in what you can, or nothing. Either is fine and nobody is watching.",
            ], { tone: "default" }),
            a.heading("If you'd like to help", { mark: false }),
            a.text("We always need people to set up from three o'clock and to pack away at half past six. Ask any volunteer in a green apron.", { tone: "default" }),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "winter-in-the-garden",
      title: "What we're doing in the garden this winter",
      description: "Garlic in, beds mulched and a seed swap shelf in the shed. Why winter is a good time to join us.",
      date: "2026-10-27",
      cover: img("seedling-pot.jpg"),
      coverAlt: altOf("seedling-pot.jpg"),
      puck: {
        root: { props: {} },
        content: [
          b.section("background", [
            b.text([
              "The garden doesn't stop in winter, it just gets quieter. We plant garlic and broad beans, spread compost on the empty beds and fix whatever broke over the summer.",
              "The shed has a heater now, and a shelf of seeds and seedlings to swap. Come for an hour, drink something hot and see what's growing.",
            ], { tone: "default" }),
            b.text("Saturdays, 10:00 to 13:00. Wear boots.", { tone: "default" }),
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
      logo: { text: "Little Orchard", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Our work", href: "/our-work" },
        { label: "Get involved", href: "/get-involved" },
        { label: "News", href: "/blog" },
      ],
      cta: { label: "Donate", href: DONATE },
      sticky: true,
      style: "surface",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "Little Orchard Community Garden and Food Share, Marsh Lane, Bristol.",
      columns: [
        { title: "Visit", links: [{ label: "Our work", href: "/our-work" }, { label: "Get involved", href: "/get-involved" }, { label: "News", href: "/blog" }] },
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
        k.linkedSection("join-strip"),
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
          k.raw("Text", { text: richParagraphs("The address may be mistyped, or the page has moved. Our work and ways to help are a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("Get involved", "/get-involved", "arrow"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const communityParts: StarterParts = {
  pages: () => [home(), ourWork(), getInvolved()],
  sections: () => [joinStrip()],
  posts,
  blog: { title: "News", intro: "Short, plain notes from the garden: what's growing, what's on and how to help." },
  chrome,
  designs,
};
