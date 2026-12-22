/**
 * Local trades (F126): a small home-repairs firm (plumbing, electrics,
 * decorating, garden jobs), in Direction B "Framed" (F123): a big headline
 * and three short facts on a plain ground, one photo in a tall frame beside
 * them, text never on a photo. Look: Atelier · Clay from the Style
 * library (warm clay ground, burnt-orange accent). No portraits. Every
 * made-up word, price, name, phone number and photo is marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "jobs@hartleyandpike.example";
const PHONE = "0118 496 0136";
const ADDRESS = "Unit 4, Cobbler's Yard, Reading RG1 2XX";
const HOURS = "Mon to Fri 7:30 to 18:00, Sat 8:00 to 13:00, emergencies 24 hours";

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Hartley & Pike, plumbers, electricians, decorators and garden help in Reading. Fixed quotes, tidy work and a call back the same day.",
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "Home repairs in Reading",
          title: "Fixed right. Left tidy.",
          line: "Plumbing, electrics, decorating and garden jobs from one small team. You get a fixed price before we start, and the same two faces on the doorstep.",
          buttons: [["Get a quote", "/quote"], ["See what we do", "/services"]],
          facts: [["Same day", "call back, every time"], ["Fixed", "price before we start"], ["12 months", "guarantee on all work"]],
          photo: "paint-roller-tall.jpg",
        }),
        k.section("surface", [
          k.heading("No call-out surprises. We tell you the price first, and we stick to it.", { eyebrow: "How we work" }),
          k.link("What we do", "/services"),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.heading("What we do", { mark: false }),
          k.spacer("xs"),
          k.columns(
            [
              ["wrench", "Plumbing", "Leaks, taps, toilets, radiators and boilers. Emergency call-outs too."],
              ["zap", "Electrics", "Sockets, lighting, fuse boxes and safety checks, signed off."],
              ["paintbrush", "Decorating", "Painting, filling and papering, with dust sheets and a clean finish."],
            ].map(([ic, title, body]) => [k.icon(ic!, "circle"), k.heading(title!, { level: "h3" }), k.text(body!), k.link("Read more", "/services")]),
            { gap: "xl", dividers: true },
          ),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("garden-tools-tall.jpg")],
            [
              k.heading("Four steps, no surprises", { eyebrow: "Your job", mark: false }),
              k.steps([
                "Tell us. Ring, or fill in the form with a few lines. If you can, email us a photo too.",
                "Quote. A fixed price in writing, usually within a day.",
                "Do it. We arrive on time, protect your floors and get on.",
                "Tidy. We clear up, show you the work and leave a guarantee.",
              ]),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.stats([["2,400", "jobs finished"], ["26 years", "in Reading"], ["4.9 / 5", "from local customers"], ["0", "jobs left half done"]], { look: "lines", size: "lg" }),
        ], { paddingY: "lg" }),
        k.section("surface", [
          k.quote("They turned up when they said, fixed the leak in an hour and wiped the floor on the way out.", "Priya M.", "Customer, Caversham, 2026", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Before you ring", { mark: false }), k.text(`Not sure what you need? Call ${PHONE} and we'll tell you in plain words.`)],
            [
              k.accordion([
                ["Do you charge to quote?", "No. Quotes are free, and fixed once you accept."],
                ["Are you insured and registered?", "Yes. We are fully insured, and our gas and electrical work is signed off by registered engineers."],
                ["Do you do small jobs?", "Yes. A dripping tap or a loose socket is just as welcome."],
                ["Can you come at the weekend?", "Saturday mornings, and any time for emergencies."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("quote-strip"),
      ],
    },
  };
}

function services(): Page {
  const k = kit("services");
  return {
    path: "/services",
    title: "Services",
    description: "Plumbing, electrics, decorating and garden jobs from Hartley & Pike in Reading. What we do, typical prices and how long jobs take.",
    puck: {
      root: { props: {} },
      content: [
        k.section("surface", [
          k.h1("Services", { eyebrow: "What we do" }),
          k.text("Four trades under one roof. Most jobs are done in a day, and we agree the price before we start."),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.tabs([
            ["Plumbing", "Leaking pipes, dripping taps, blocked sinks, new radiators, boiler servicing and bathroom fits.\n\nEmergency call-outs, any hour, with a plumber usually at your door within two hours in the Reading area."],
            ["Electrics", "Extra sockets, new lights, outdoor power, fuse box upgrades and safety reports for landlords.\n\nAll fixed work is tested and certified."],
            ["Decorating", "Painting, filling, papering and woodwork. We move the furniture, cover the floors and leave the room ready to use."],
            ["Garden jobs", "Hedges, fences, patios and tidy-ups. Weekly or one-off, you choose."],
          ], "underline", "h2"),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("pipe-fitting.jpg")],
            [
              k.heading("Typical prices", { mark: false }),
              k.text("Every job is quoted, but these will give you an idea."),
              k.table("Typical prices, including VAT", [
                ["Job", "From"],
                ["Fix a dripping tap", "£85"],
                ["Unblock a sink", "£95"],
                ["Fit a new socket", "£110"],
                ["Paint a room (walls and ceiling)", "£320"],
                ["Emergency call-out", "£140"],
              ], { headers: "top", look: "lines" }),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Three plans for the jobs that keep coming back", { align: "center", mark: false }),
          k.spacer("sm"),
          k.pricing([
            { name: "Quick fix", price: "£85", period: "per visit", description: "One small job, done properly, in an hour.", features: ["Up to one hour", "Parts at cost", "12-month guarantee"], button: ["Book a quick fix", "/quote"] },
            { name: "Half day", price: "£240", period: "four hours", description: "A handful of jobs, or one that needs time.", features: ["Up to four hours", "Parts at cost", "Clear-up included"], button: ["Book a half day", "/quote"] },
            { name: "Landlord care", price: "£19", period: "per month", description: "Yearly safety checks and priority call-outs.", features: ["Gas and electrical checks", "Priority booking", "One call-out included"], button: ["Ask about care", "/quote"] },
          ], { highlight: "2", badge: "Most booked", planStyle: "background" }),
        ], { paddingY: "xl" }),
        k.section("surface", [k.image("ladder-wall.jpg", "Ladders, dust sheets and a van full of parts: we arrive ready.")], { width: "narrow", paddingY: "md" }),
        k.linkedSection("quote-strip"),
      ],
    },
  };
}

function areas(): Page {
  const k = kit("areas");
  const town = ([name, line]: string[]) => [k.heading(name!, { level: "h3" }), k.text(line!)];
  return {
    path: "/areas",
    title: "Areas",
    description: "Where Hartley & Pike work: Reading, Caversham, Woodley, Tilehurst and Wokingham. Travel is free inside our core area.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Where we work", { eyebrow: "Areas" }),
          k.text("We're based in central Reading and cover about fifteen minutes' drive in every direction. No call-out charge for quotes or booked jobs inside it; emergency call-outs start at £140."),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.heading("Our patch", { mark: false }),
          k.spacer("xs"),
          k.columns([
            town(["Reading and Caversham", "Our home turf. Emergencies: usually with you within two hours."]),
            town(["Woodley and Earley", "Regular rounds on Tuesdays and Thursdays."]),
          ], { dividers: true, gap: "xl", rowGap: "lg" }),
          k.spacer("md"),
          k.columns([
            town(["Tilehurst and Calcot", "Wednesdays and Fridays, other days by arrangement."]),
            town(["Wokingham and Winnersh", "A small travel charge applies. We'll say so in the quote."]),
          ], { dividers: true, gap: "xl", rowGap: "lg" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("Why local matters", { mark: false }),
              k.iconList(["Short drive, so emergencies get fast answers.", "We know the older houses and their pipes.", "Neighbours recommend us, so we turn up and do it well.", "If it's outside our patch, we'll point you to someone good."]),
            ],
            [k.image("local-street.jpg")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("If you're in our patch, you're a neighbour.", { display: true, align: "center", mark: false, level: "h2" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("quote-strip"),
      ],
    },
  };
}

function quote(): Page {
  const k = kit("quote");
  return {
    path: "/quote",
    title: "Get a quote",
    description: "Get a free, fixed-price quote from Hartley & Pike in Reading. Tell us about the job and we reply the same working day.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Get a quote", { eyebrow: "Free and fixed" }),
              k.text("Tell us what needs doing and where. A photo helps: email it to us after you send the form. We'll reply by the end of the same working day with a price or a time to visit."),
              k.spacer("xs"),
              k.iconList([[ADDRESS, "map-pin"], [PHONE, "phone"], [EMAIL, "mail"], [HOURS, "clock"]]),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "What needs doing?",
                fields: [
                  { label: "Phone", kind: "tel", required: "yes" },
                  { label: "Postcode", kind: "text", required: "yes" },
                  { label: "Is it urgent?", kind: "text", required: "no" },
                ],
                submitLabel: "Send for a quote",
                successMessage: "Thank you. We'll reply by the end of the same working day.",
              }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Find us", { mark: false }),
          k.raw("Map", { place: "Hartley & Pike", address: "Unit 4, Cobbler's Yard\nReading RG1 2XX", pin: { lat: 51.4543, lng: -0.9781 }, zoom: "street", ratio: "16:9", imageSrc: img("local-street.jpg"), placeholder: ["place", "address", "imageSrc"] }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Good to know", { mark: false }),
          k.accordion([
            ["How fast will you reply?", "By the end of the same working day. Emergencies: ring us."],
            ["What if the price changes?", "It doesn't. If we find something unexpected, we stop and ask first."],
          ]),
        ], { width: "narrow", paddingY: "xl" }),
      ],
    },
  };
}

function quoteStrip() {
  const k = kit("strip");
  return {
    id: "quote-strip",
    name: "Quote strip",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("Got a job in mind?", { eyebrow: "Free quote" })],
          [k.text("Tell us what it is. We'll come back the same day with a fixed price, or a time to take a look.", { tone: "default" }), k.button("Get a quote", "/quote")],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const a = kit("post-leak");
  const b = kit("post-paint");
  return [
    {
      slug: "what-to-do-when-a-pipe-leaks",
      title: "What to do when a pipe leaks",
      description: "Three things to do in the first five minutes, before the plumber arrives.",
      date: "2026-10-14",
      cover: img("pipe-fitting.jpg"),
      coverAlt: altOf("pipe-fitting.jpg"),
      puck: {
        root: { props: {} },
        content: [
          a.section("background", [
            a.text([
              "First, turn the water off at the stopcock. It is usually under the kitchen sink or by the front door. Turn it clockwise until it stops.",
              "Second, open the cold taps to drain the pipes, and switch off the electrics near the leak if water is close to sockets.",
            ], { tone: "default" }),
            a.heading("Then call us", { mark: false }),
            a.text("Tell us where the leak is and how fast it's running. If it's an emergency we'll usually be with you within two hours.", { tone: "default" }),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "getting-a-room-ready-for-the-painters",
      title: "Getting a room ready for the painters",
      description: "A short checklist that saves a day and keeps your furniture clean.",
      date: "2026-09-02",
      cover: img("ladder-wall.jpg"),
      coverAlt: altOf("ladder-wall.jpg"),
      puck: {
        root: { props: {} },
        content: [
          b.section("background", [
            b.text([
              "Clear small things from shelves and take pictures off the walls. We'll move and cover the big furniture.",
              "Tell us about any damp patches or cracks. We would rather fix them than paint over them.",
            ], { tone: "default" }),
            b.text("Leave the paint choice to the last minute only if you have to. A sample pot on the wall for a few days tells you more than any card.", { tone: "default" }),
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
      logo: { text: "Hartley & Pike", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Services", href: "/services" },
        { label: "Areas", href: "/areas" },
        { label: "Get a quote", href: "/quote" },
      ],
      cta: { label: "Get a quote", href: "/quote" },
      sticky: true,
      style: "surface",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "Plumbing, electrics, decorating and garden jobs, Cobbler's Yard, Reading. Insured and guaranteed.",
      columns: [
        { title: "Visit", links: [{ label: "Services", href: "/services" }, { label: "Areas", href: "/areas" }, { label: "Get a quote", href: "/quote" }, { label: "Tips", href: "/blog" }] },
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
        k.linkedSection("quote-strip"),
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
          k.raw("Text", { text: richParagraphs("The address may be mistyped, or the page has moved. Our services and the quote form are a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("Get a quote", "/quote", "arrow"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const tradesParts: StarterParts = {
  pages: () => [home(), services(), areas(), quote()],
  sections: () => [quoteStrip()],
  posts,
  blog: { title: "Tips", intro: "Short, plain notes from the van: what to do when things go wrong, and how to get ready for a job." },
  chrome,
  designs,
};
