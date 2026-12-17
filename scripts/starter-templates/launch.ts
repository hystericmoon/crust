/**
 * Launch (F128): a template for small software makers, with a made-up
 * budgeting app, Tidemark. Direction B "Framed" (F123): a big headline, three
 * short facts and one tall photo beside them, on a plain light ground; text
 * never sits on a photo. Look: Studio · Paper from the Style library (white
 * and black, mono labels, square buttons), motion Subtle. One dark band per
 * page: the closing "Try Tidemark" strip. No app screenshots (they would
 * carry readable text): the photos are abstract (a glass tower, city lights
 * from orbit, a bright office). Every made-up name, price and photo is
 * marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { altOf, img, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "hello@tidemark.example";
const ADDRESS = "Rua do Alecrim 12, Lisbon";

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Tidemark is a budgeting app for freelancers. It reads your invoices and bank feed, sets tax aside and shows one number: what's yours to spend.",
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "For freelancers",
          title: "Know what you can spend this month",
          line: "Tidemark reads your invoices and bank feed, sets tax aside, and shows one number: what's yours to spend.",
          buttons: [["Start free for 30 days", "/pricing"], ["See features", "/features"]],
          facts: [["30 days", "free, no card"], ["€6", "a month after"], ["2 min", "to connect a bank"]],
          photo: "tower-up.jpg",
        }),
        k.section("surface", [k.image("horizon-glow.jpg")], { width: "wide", paddingY: "lg" }),
        k.section("background", [
          k.columns([
            [k.icon("wallet"), k.heading("One number", { level: "h2" }), k.text("Income, tax and bills, boiled down to what's left.")],
            [k.icon("refresh-cw"), k.heading("Bank sync", { level: "h2" }), k.text("Connects to 2,400 banks in 31 countries. Read-only.")],
            [k.icon("lock"), k.heading("Yours alone", { level: "h2" }), k.text("Encrypted on your device. We can't read your data, and we don't sell it.")],
          ], { gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.stats([["12,000", "freelancers use Tidemark"], ["4.8", "average rating", "3,100 reviews"], ["11 min", "a month to stay on top"], ["0", "ads, ever"]], { look: "lines", size: "lg", colour: "primary" }),
        ], { paddingY: "lg" }),
        k.section("background", [
          k.columns([
            [k.heading("Three steps, about two minutes", { eyebrow: "How it works", mark: false }), k.text("You set it up once. After that, Tidemark does the sums as money arrives."), k.button("See all features", "/features", "arrow")],
            [k.steps([
              "Connect. Link your bank and invoicing tool. It takes about two minutes.",
              "Set aside. Tidemark holds back tax and an emergency pot as money arrives.",
              "Spend. Check one screen. If the number is green, spend it.",
            ], "circle")],
          ], { widths: "equal", gap: "xl", valign: "middle" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.quote("I used to dread January. Now I open Tidemark and my tax is already sitting there.", "Priya Nair", "Illustrator, Leeds", { align: "left" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.heading("Honest about what it is", { eyebrow: "Small and calm", level: "h2", display: true, mark: false }),
          k.text("Two people make Tidemark, in Lisbon. It does a few things well, shows its price, and tells you what it doesn't do."),
          k.link("Read what Tidemark doesn't do", "/features"),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("download-strip"),
      ],
    },
  };
}

function features(): Page {
  const k = kit("features");
  return {
    path: "/features",
    title: "Features",
    description: "Everything Tidemark does for freelancers: tax set aside, bank sync, invoices that chase themselves, and the small things. And what it doesn't do.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Everything Tidemark does, and what it doesn't", { eyebrow: "Features" }),
          k.text("Built for people who send invoices. Not for companies with a finance team."),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Tax, set aside"), k.text("Every payment you receive is split: tax, savings, yours. You choose the percentages. Tidemark remembers.")],
            [k.image("glass-towers.jpg")],
          ], { widths: "equal", gap: "xl", valign: "middle" }),
        ], { paddingY: "lg" }),
        k.section("surface", [
          k.columns([
            [k.image("city-lights.jpg")],
            [k.heading("Bank sync"), k.text("Read-only access through your bank's own login. We never see your password.")],
          ], { widths: "equal", gap: "xl", valign: "middle", phoneOrder: "reverse" }),
        ], { paddingY: "lg" }),
        k.section("background", [
          k.columns([
            [k.heading("Invoices that chase themselves"), k.text("Send an invoice, and Tidemark nudges late payers on day 7 and day 14. Politely.")],
            [k.image("team-space.jpg")],
          ], { widths: "equal", gap: "xl", valign: "middle" }),
        ], { paddingY: "lg" }),
        k.section("surface", [
          k.heading("And the small things", { mark: false }),
          k.grid([
            { title: "Multi-currency", text: "Invoice in euros, pounds or dollars. See it all in one." },
            { title: "Receipts", text: "Snap a photo. Tidemark files it with the right payment." },
            { title: "Export", text: "One click to CSV or PDF for your accountant." },
            { title: "Dark mode", text: "Easy on the eyes at midnight." },
            { title: "Offline", text: "Works on a plane. Syncs when you land." },
            { title: "Shared view", text: "Let your partner or accountant look, not edit." },
          ], { columns: "3", background: "background" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("What Tidemark doesn't do", { mark: false })],
            [k.iconList(["Payroll or staff", "Company accounts", "Investing advice", "Crypto"], "minus")],
          ], { widths: "equal", gap: "xl", valign: "top" }),
        ], { paddingY: "lg" }),
        k.section("surface", [
          k.heading("Questions", { mark: false }),
          k.accordion([
            ["Is my bank login safe?", "Yes. We use your bank's own sign-in, read-only. We can't move money."],
            ["Which countries?", "31 so far, across Europe, the US and Canada."],
            ["Can I leave?", "Any time. Export everything first."],
            ["Is there an Android app?", "Yes, since version 2.0."],
          ]),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("download-strip"),
      ],
    },
  };
}

function pricing(): Page {
  const k = kit("pricing");
  return {
    path: "/pricing",
    title: "Pricing",
    description: "Tidemark costs €6, €12 or €18 a month, free for the first 30 days. Cancel in two taps.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("One price, no surprises", { eyebrow: "Pricing" }),
          k.text("All plans start with 30 days free. Cancel in two taps."),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.pricing([
            { name: "Solo", price: "€6", period: "per month", description: "For one person with a simple income.", features: ["1 bank connection", "Tax set-aside", "20 invoices a month", "Email support"], button: ["Start Solo", "/contact"] },
            { name: "Studio", price: "€12", period: "per month", description: "For freelancers with several clients.", features: ["5 bank connections", "Unlimited invoices", "Chasing reminders", "Multi-currency", "Priority email"], button: ["Start Studio", "/contact"] },
            { name: "Duo", price: "€18", period: "per month", description: "Two people, one household.", features: ["Everything in Studio", "Two logins", "Shared view"], button: ["Start Duo", "/contact"] },
          ], { highlight: "2", badge: "Most chosen", planStyle: "background", level: "h2" }),
          k.spacer("sm"),
          k.text("Pay yearly and get two months free.", { align: "center" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.table("Compare plans", [["", "Solo", "Studio", "Duo"], ["Bank connections", "1", "5", "5"], ["Invoices a month", "20", "Unlimited", "Unlimited"], ["Reminders", "No", "Yes", "Yes"], ["Logins", "1", "1", "2"]], { look: "stripes" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Before you start", { mark: false }),
          k.accordion([
            ["Do I need a card to start?", "No."],
            ["What happens after 30 days?", "You pick a plan or your account pauses. Nothing is deleted."],
            ["Student or non-profit discount?", "Half price. Write to us."],
            ["VAT?", "Prices include VAT where it applies."],
          ]),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("download-strip"),
      ],
    },
  };
}

function contact(): Page {
  const k = kit("contact");
  return {
    path: "/contact",
    title: "Contact",
    description: "Write to the two people who make Tidemark. We reply within one working day.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Talk to a person", { eyebrow: "Contact" }),
              k.text("Two of us read every message. Replies within one working day."),
              k.spacer("xs"),
              k.iconList([[EMAIL, "mail"], [ADDRESS, "map-pin"]]),
            ],
            [k.raw("ContactForm", {
              nameLabel: "Your name",
              emailLabel: "Email",
              messageLabel: "What can we help with?",
              fields: [{ label: "Which plan are you looking at?", kind: "text", required: "no" }],
              submitLabel: "Send",
              successMessage: "Thank you. We'll reply within one working day.",
            })],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
      ],
    },
  };
}

/** The one dark band on a page: the closing call to action, plain colour, no photo behind the words. */
function downloadStrip() {
  const k = kit("strip");
  return {
    id: "download-strip",
    name: "Download strip",
    content: [
      k.section("dark", [
        k.heading("Try Tidemark free for 30 days", { display: true, eyebrow: "No card needed" }),
        k.spacer("xs"),
        k.button("Get Tidemark", "/pricing"),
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
          [k.heading("Tidemark", { level: "h2", mark: false }), k.text("Budgeting for people who invoice.", { tone: "muted" }), k.link(EMAIL, `mailto:${EMAIL}`)],
          [k.raw("Text", { text: { rich: 1, blocks: [{ type: "p", children: [{ text: "Features", href: "/features" }] }, { type: "p", children: [{ text: "Pricing", href: "/pricing" }] }, { type: "p", children: [{ text: "Changelog", href: "/blog" }] }, { type: "p", children: [{ text: "Contact", href: "/contact" }] }] }, align: "left", tone: "default" })],
          [k.text("Made in Lisbon by two people.")],
        ], { widths: "wide-first", gap: "xl" }),
      ], { paddingY: "lg" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const a = kit("post-sync");
  const b = kit("post-shared");
  const c = kit("post-currency");
  return [
    {
      slug: "v2-4-overnight-sync",
      title: "2.4: invoices sync overnight",
      description: "Tidemark now pulls invoice updates while you sleep. Open the app and everything is current.",
      date: "2026-12-03",
      cover: img("city-lights.jpg"),
      coverAlt: altOf("city-lights.jpg"),
      puck: {
        root: { props: {} },
        content: [
          a.section("background", [
            a.text("Tidemark now pulls invoice updates while you sleep. Open the app and everything is current.", { tone: "default" }),
            a.iconList(["New: overnight sync", "Better: tax estimate for Portugal and Spain", "Fixed: late-payer reminders sent twice"], "check"),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "v2-3-shared-view",
      title: "2.3: let your accountant look",
      description: "Share a read-only view with one link. You can switch it off any time.",
      date: "2026-10-14",
      cover: img("team-space.jpg"),
      coverAlt: altOf("team-space.jpg"),
      puck: {
        root: { props: {} },
        content: [
          b.section("background", [
            b.text("Share a read-only view with one link. You can switch it off any time.", { tone: "default" }),
            b.iconList(["New: shared view", "Better: export keeps your column order"], "check"),
          ], { width: "narrow", paddingY: "md" }),
        ],
      },
    },
    {
      slug: "v2-2-multi-currency",
      title: "2.2: euros, pounds and dollars",
      description: "Invoice in any of three currencies. Tidemark converts at the day's rate and tells you which rate it used.",
      date: "2026-08-19",
      cover: img("horizon-glow.jpg"),
      coverAlt: altOf("horizon-glow.jpg"),
      puck: {
        root: { props: {} },
        content: [
          c.section("background", [
            c.text("Invoice in any of three currencies. Tidemark converts at the day's rate and tells you which rate it used.", { tone: "default" }),
            c.iconList(["New: invoices in euros, pounds and dollars", "Fixed: receipts attached to the wrong month"], "check"),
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
      logo: { text: "Tidemark", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Features", href: "/features" },
        { label: "Pricing", href: "/pricing" },
        { label: "Changelog", href: "/blog" },
        { label: "Contact", href: "/contact" },
      ],
      cta: { label: "Get Tidemark", href: "/pricing" },
      sticky: true,
      style: "background",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "Budgeting for people who invoice.",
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
      content: [k.raw("PostHero", { height: "medium", tint: "strong", align: "left", summary: "yes" }), k.raw("PostContent", {}), k.linkedSection("download-strip")],
    },
    {
      kind: "blog",
      content: [
        k.section("background", [
          k.raw("BlogTitle", { size: "display", align: "left" }),
          k.raw("BlogIntro", { align: "left" }),
          k.raw("PostList", { look: "list", columns: "3", count: "all", photo: "yes", date: "yes", summary: "yes", titleLevel: "h2" }),
        ], { paddingY: "xl" }),
      ],
    },
    {
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("Nothing here, not even a number", { level: "h1", display: true, eyebrow: "Error 404", mark: false }),
          k.raw("Text", { text: richParagraphs("This page has moved, or never existed. Your budget is where you left it."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.columns([[k.button("Go to the home page", "/")], [k.button("See features", "/features", "arrow")]], { gap: "sm", widths: "one-three", valign: "middle" }),
        ], { paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const launchParts: StarterParts = {
  pages: () => [home(), features(), pricing(), contact()],
  sections: () => [downloadStrip(), footer()],
  posts,
  blog: { title: "Changelog", intro: "What changed in Tidemark, newest first." },
  chrome,
  designs,
};
