/**
 * Counsel (F135): small law and advisory practices. Tidewell Law, four made-up
 * solicitors in the invented harbour town of Marram Quay, made with the
 * Hallmark skill (job "hire", theme Almanac): flat grounds, ruled tables,
 * Hanken Grotesk over Newsreader with figures in IBM Plex Mono. The opening is
 * facts first (F130, D-01): headline, one line and the button on two thirds,
 * the fixed fees on a ruled sheet on the last third, top aligned. Six pages
 * (Home, Services, Fees, People, First meeting, Contact) plus the automatic
 * Guides list and five guides. The guides say how to prepare and what to ask;
 * they state no legal rules. The enquiry form says "not connected yet" until
 * the owner connects it. Every made-up word, name, price and picture is marked
 * "to replace". Colour: counsel-colour.ts.
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block, type Kit } from "./kit";
import type { StarterParts } from "./parts";

const NAME = "Tidewell Law";
const EMAIL = "hello@tidewelllaw.example";
/** No-break spaces, so the number never splits over two lines. */
const PHONE = "01632\u00a0960\u00a0362";
const TEL = `tel:${PHONE.replace(/\s/g, "")}`;
const ADDRESS = "3 Slipway Row, Marram Quay, MQ1 4AB";
const GENERAL = "This guide is general information to help you prepare. It is not advice about your own situation, and rules change: check with a solicitor before you act.";

const BOOK = ["Book a first call", "/contact"] as const;

const WILL = "£320";
const PAIR = "£480";
const LEASE = "£540";
const COMPANY = "£275";

const fees = [
  ["Work", "Fee"],
  ["Simple will", WILL],
  ["Pair of wills", PAIR],
  ["Lease review", LEASE],
  ["Company set-up", COMPANY],
];

const hours = [
  ["Day", "Open"],
  ["Monday", "09:00 to 17:30"],
  ["Tuesday", "09:00 to 17:30, later by appointment until 19:00"],
  ["Wednesday", "09:00 to 17:30"],
  ["Thursday", "09:00 to 17:30"],
  ["Friday", "09:00 to 16:00"],
  ["Weekends", "Closed"],
];

/** Picture credits: what each one is, and that it has been toned. */
const credit: Record<string, string> = {
  "harbour-ships.jpg": "Gustave Le Gray, Ships in the Harbor at Sète, 1857. Photograph, Art Institute of Chicago, toned.",
  "boat-yard.jpg": "Peter Henry Emerson, A Norfolk Boat-Yard, 1886. Photograph, Art Institute of Chicago, toned.",
  "garden-path.jpg": "Frederick H. Evans, Kelmscott Manor: In the Garden, 1896. Photograph, Art Institute of Chicago, toned.",
  "cloud-sea.jpg": "Gustave Le Gray, Cloudy Sky, Mediterranean Sea, 1857. Photograph, Art Institute of Chicago, toned.",
  "tapestry-room.jpg": "Frederick H. Evans, Kelmscott Manor: In the Tapestry Room, 1896. Photograph, Art Institute of Chicago, toned.",
  "river-track.jpg": "Frederick H. Evans, Kelmscott Manor: From the Thames, 1896. Photograph, Art Institute of Chicago, toned.",
};
const picture = (k: Kit, file: string) => k.image(file, credit[file]);

/** Fee sheets are too narrow as a third of a tablet: the two columns are equal there. */
const equalOnTablet = (b: Block): Block => {
  const widths = (b.props as { widths: Record<string, string> }).widths;
  return { ...b, props: { ...b.props, widths: { ...widths, tablet: "equal" } } } as Block;
};

/** A heading in the narrow column, the matter itself in the wide one. */
const ledger = (k: Kit, title: string, side: Block[], body: Block[], o: { style?: "background" | "surface" | "dark"; anchor?: string } = {}) =>
  k.section(o.style ?? "background", [
    k.columns([[k.heading(title, { mark: false }), ...side], body], { widths: "one-two", gap: "xl", valign: "top" }),
  ], { paddingY: "lg", ...(o.anchor ? { anchor: o.anchor } : {}) });

/** An inner page's opening: the headline across two thirds, one line and one action under it. */
const opening = (k: Kit, o: { title: string; line: string; button?: readonly [string, string]; aside: Block[] }) =>
  k.section("background", [
    k.columns([
      [k.h1(o.title, { mark: false }), k.text(o.line, { tone: "default" }), ...(o.button ? [k.button(o.button[0], o.button[1])] : [])],
      o.aside,
    ], { widths: "two-one", gap: "xl", valign: "top" }),
  ], { paddingY: "lg" });

const guideList = [
  { slug: "before-you-make-a-will", title: "What to gather before you make a will", line: "The people, the property and the papers to have in front of you.", link: "Read about making a will" },
  { slug: "questions-before-you-sign-a-lease", title: "Questions to ask before you sign a lease", line: "For a shop, a unit or an office: what to find out first.", link: "Read about signing a lease" },
  { slug: "decisions-before-you-set-up-a-company", title: "Decisions to make before you set up a company", line: "Names, owners, shares and who can sign.", link: "Read about setting up a company" },
  { slug: "sorting-papers-after-a-death", title: "Sorting papers after a death: a first list", line: "Where to look, what to keep together and who to tell.", link: "Read the list for after a death" },
  { slug: "buying-a-home-with-someone", title: "Buying a home with someone: what to talk about", line: "Money in, money out and what happens if plans change.", link: "Read about buying together" },
];

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: `${NAME} is a practice of four solicitors in Marram Quay: wills, property, leases and small business law, with fixed fees agreed before work starts.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          equalOnTablet(k.columns([
            [
              k.h1("Plain advice, with the fee agreed first", { mark: false }),
              k.text("Wills, property and small business law from four solicitors in Marram Quay.", { tone: "default" }),
              k.button(BOOK[0], BOOK[1]),
              k.text(`A first call is 20 minutes and costs nothing. Or ring ${PHONE}.`),
            ],
            [k.table("Fixed fees, VAT included", fees, { look: "lines" }), k.link("What each fee covers", "/fees")],
          ], { widths: "two-one", gap: "xl", valign: "top", highlight: { column: 2, style: "surface" } })),
        ], { paddingY: "md", entrance: "rise" }),
        k.section("background", [picture(k, "harbour-ships.jpg")], { paddingY: "xs" }),
        ledger(k, "What we help with", [k.link("All our services", "/services")], [
          k.table("Matters we take on", [
            ["Matter", "Often about", "Solicitor"],
            ["Wills and estates", "A new or changed will, or a relative's papers", "Miriam Okafor"],
            ["Property", "Buying, selling, a boundary or a shared house", "Daniel Reece"],
            ["Leases", "A shop, a unit or an office, before you sign", "Daniel Reece"],
            ["Small business", "A new company, partners, terms you trade on", "Asha Raman"],
            ["Family arrangements", "Living together, or putting agreements in writing", "Rhiannon Pugh"],
          ], { look: "lines" }),
        ]),
        ledger(k, "How a matter runs", [k.text("Four steps, the same for everyone.", { tone: "default" })], [
          k.steps([
            "A 20 minute call. You say what is happening, and we say whether we can help.",
            "A written quote with the fee, what it covers and what it does not.",
            "A first meeting, then the work. One solicitor stays with you throughout.",
            "A plain summary of what was done, your papers back and one invoice.",
          ], "large"),
          k.link("What happens at a first meeting", "/first-meeting"),
        ], { style: "surface" }),
        k.section("background", [
          k.columns([
            [picture(k, "garden-path.jpg")],
            [
              k.heading("Four solicitors, one office", { mark: false }),
              k.text("You speak to the person doing your work. If they are out, the office will say when they are back.", { tone: "default" }),
              k.table("Who does what", [
                ["Solicitor", "Works on"],
                ["Miriam Okafor", "Wills and estates"],
                ["Daniel Reece", "Property and leases"],
                ["Asha Raman", "Small business"],
                ["Rhiannon Pugh", "Family arrangements"],
              ], { look: "lines" }),
              k.link("Meet the four of us", "/people"),
            ],
          ], { widths: "one-two", gap: "xl", valign: "top", phoneOrder: "reverse" }),
        ], { paddingY: "lg" }),
        ledger(k, "Guides", [k.text("How to prepare, and what to ask. General information, free to read.", { tone: "default" }), k.link("All guides", "/blog")], guideList.slice(0, 4).flatMap((g, i) => [
          ...(i ? [k.divider("line", { space: "xs" })] : []),
          k.heading(g.title, { level: "h3", mark: false }),
          k.text(g.line, { tone: "default" }),
          k.link(g.link, `/blog/${g.slug}`),
        ])),
        ledger(k, "Where and when", [k.text([ADDRESS, `Phone ${PHONE}`], { tone: "default" }), k.link(EMAIL, `mailto:${EMAIL}`)], [
          k.table("Office hours", hours, { look: "lines" }),
        ], { style: "surface" }),
        ledger(k, "Before you call", [], [
          k.accordion([
            ["Do I need to know what kind of problem it is?", "No. Tell us what has happened in your own words. If it is not something we do, we will say so and suggest who to try."],
            ["Will I be charged without agreeing to it?", "No. Nothing is charged until you have had the fee in writing and said yes to it."],
            ["Can we meet outside office hours?", "On Tuesdays we can meet until 19:00. Ask when you book."],
            ["Can you come to me?", "If getting to the office is hard, say so. We can meet by video, or visit you within Marram Quay."],
          ]),
        ]),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function services(): Page {
  const k = kit("services");
  const matter = (o: { anchor: string; title: string; fee: string; lead: string; line: string; bring: string[]; style: "background" | "surface" }) =>
    ledger(k, o.title, [k.text(o.fee, { tone: "default" }), k.text(`Solicitor: ${o.lead}`)], [
      k.text(o.line, { tone: "default" }),
      k.table(`Worth having for ${o.title.toLowerCase()}`, [["Bring", "Why"], ...o.bring.map((b) => b.split(": ").map((c) => c.charAt(0).toUpperCase() + c.slice(1)))], { look: "lines" }),
    ], { style: o.style, anchor: o.anchor });
  return {
    path: "/services",
    title: "Services",
    description: `Wills and estates, property and leases, small business and family arrangements: what ${NAME} helps with, who does it and what to bring.`,
    puck: {
      root: { props: {} },
      content: [
        opening(k, {
          title: "What we help with",
          line: "Four kinds of work. If yours is not here, ring and ask.",
          button: BOOK,
          aside: [k.link("Wills and estates", "#wills"), k.link("Property and leases", "#property"), k.link("Small business", "#business"), k.link("Family arrangements", "#family")],
        }),
        matter({ anchor: "wills", style: "surface", title: "Wills and estates", fee: `Simple will ${WILL}. Pair of wills ${PAIR}. Other work is quoted.`, lead: "Miriam Okafor",
          line: "Writing a will or changing one, powers to act for someone, and sorting out what a relative has left.",
          bring: ["Names and addresses: of the people you want to include", "A list of what you own: so nothing is left out", "Any earlier will: to see what changes"] }),
        matter({ anchor: "property", style: "background", title: "Property and leases", fee: `Lease review ${LEASE}. Buying and selling are quoted.`, lead: "Daniel Reece",
          line: "Buying or selling a home, a boundary or a shared path, and reading a lease before you put your name to it.",
          bring: ["The draft lease or contract: every page, with any plans", "Messages with the other side: so we know what was promised", "Your dates: when you need an answer"] }),
        k.section("background", [picture(k, "boat-yard.jpg")], { paddingY: "xs" }),
        matter({ anchor: "business", style: "surface", title: "Small business", fee: `Company set-up ${COMPANY}. Terms and agreements are quoted.`, lead: "Asha Raman",
          line: "Starting a company, agreeing things between owners, and the terms you sell or hire on.",
          bring: ["A short note of what you do: in a few lines is enough", "Who owns what: including anything agreed by word of mouth", "Contracts you already use: even ones copied from elsewhere"] }),
        matter({ anchor: "family", style: "background", title: "Family arrangements", fee: "Quoted in writing after the first call.", lead: "Rhiannon Pugh",
          line: "Putting in writing how you share a home or money, and changes when a relationship changes.",
          bring: ["What you have agreed so far: even if only in outline", "Papers about the home: whose name is on what", "What worries you most: we start there"] }),
        k.section("surface", [
          k.columns([
            [k.heading("What we do not do", { mark: false })],
            [k.text("We do not take on criminal cases, immigration or large company deals. We will tell you on the first call and, where we can, point you to someone who does.", { tone: "default" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "lg" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function feesPage(): Page {
  const k = kit("fees");
  return {
    path: "/fees",
    title: "Fees",
    description: `Fixed fees at ${NAME}: simple will ${WILL}, pair of wills ${PAIR}, lease review ${LEASE}, company set-up ${COMPANY}, VAT included, and what each covers.`,
    puck: {
      root: { props: {} },
      content: [
        opening(k, {
          title: "What it costs",
          line: "Fixed fees for common work, and a written quote for everything else.",
          button: BOOK,
          aside: [k.text("The first call is 20 minutes and costs nothing. Fees shown include VAT.", { tone: "default" })],
        }),
        k.section("surface", [
          k.heading("Fixed fees", { mark: false }),
          k.table("Fixed fees and what each covers", [
            ["Work", "What is covered", "Fee"],
            ["Simple will", "One meeting, a draft, one round of changes and signing at the office", WILL],
            ["Pair of wills", "Two wills that fit together, one meeting for both, one round of changes", PAIR],
            ["Lease review", "One meeting, one lease of up to 30 pages and a written note", LEASE],
            ["Company set-up", "One meeting, the company papers drafted and sent off for you", COMPANY],
          ], { look: "lines" }),
        ], { paddingY: "lg" }),
        ledger(k, "Paid separately", [k.text("These are on your quote before you agree.", { tone: "default" })], [
          k.table("What a fixed fee does not include", [
            ["Cost", "When it applies"],
            ["Official filing and registration fees", "Charged by the office that receives the papers"],
            ["Searches", "Usual when buying property"],
            ["Extra work", "Only after you have agreed a new figure in writing"],
          ], { look: "lines" }),
        ]),
        k.section("background", [picture(k, "cloud-sea.jpg")], { paddingY: "xs" }),
        ledger(k, "Paying", [], [
          k.steps([
            "You get a written quote. Work starts when you say yes.",
            "We send one invoice when the work is finished. Longer matters are billed in agreed stages.",
            "Pay by bank transfer or card within 14 days.",
          ], "large"),
        ], { style: "surface" }),
        ledger(k, "Questions about fees", [], [
          k.accordion([
            ["What if my work turns out to be more complicated?", "We stop, explain why and give you a new figure. You can say no and pay only for what was agreed."],
            ["Can I pay in parts?", "Ask before we start. We can often agree two or three stages."],
            ["What if I change my mind?", "Tell us. We will say what has been done and what, if anything, is owed."],
          ]),
        ]),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function people(): Page {
  const k = kit("people");
  const person = (name: string, area: string, about: string, days: string) => [
    k.divider("line", { space: "sm" }),
    k.columns([
      [k.heading(name, { mark: false }), k.text(area, { tone: "default" })],
      [k.text(about, { tone: "default" }), k.text(`In the office: ${days}`)],
    ], { widths: "one-two", gap: "xl", valign: "top" }),
  ];
  return {
    path: "/people",
    title: "People",
    description: `The four solicitors at ${NAME} in Marram Quay, what each one works on and which days they are in the office.`,
    puck: {
      root: { props: {} },
      content: [
        opening(k, {
          title: "Four solicitors and their days",
          line: "Choose by the kind of work, or let the office choose for you.",
          button: BOOK,
          aside: [picture(k, "garden-path.jpg")],
        }),
        k.section("surface", [
          ...person("Miriam Okafor", "Wills and estates", "Writes and updates wills, and helps families work through a relative's papers. Happy to take it slowly, over more than one visit.", "Monday, Tuesday and Thursday."),
          ...person("Daniel Reece", "Property and leases", "Handles home purchases and sales, boundary questions and leases for the shops and units around the quay.", "Monday to Friday."),
          ...person("Asha Raman", "Small business", "Helps new and growing businesses with companies, agreements between owners and the terms they trade on.", "Tuesday, Wednesday and Friday."),
          ...person("Rhiannon Pugh", "Family arrangements", "Puts shared homes, money and plans in writing, and is there when arrangements need to change.", "Tuesday, Thursday and Friday."),
        ], { paddingY: "lg" }),
        ledger(k, "The office", [], [
          k.text("The front desk opens your file, books meetings and takes your messages. Ring during office hours and a person will answer or call you back the same day.", { tone: "default" }),
          k.iconList(["Step-free entrance from Slipway Row", "A quiet room if you would rather not wait at the desk", "Large print copies of any letter, on request"], "check"),
        ], { style: "background" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function firstMeeting(): Page {
  const k = kit("first");
  return {
    path: "/first-meeting",
    title: "First meeting",
    description: `What happens at a first meeting with ${NAME}: how the hour goes, what to bring and what you leave with.`,
    puck: {
      root: { props: {} },
      content: [
        opening(k, {
          title: "Your first meeting",
          line: "About an hour, with the solicitor who would do the work.",
          button: BOOK,
          aside: [k.text("The meeting is part of the fixed fee. For quoted work, the price of it is in your quote.", { tone: "default" })],
        }),
        k.section("surface", [
          k.heading("How the hour goes", { mark: false }),
          k.table("A first meeting, from arrival to leaving", [
            ["When", "What happens"],
            ["On arrival", "We check your name and address and offer you a drink"],
            ["First 20 minutes", "You tell us what is happening, without being hurried"],
            ["Next 25 minutes", "We ask questions and look at your papers"],
            ["Last 15 minutes", "We say what we think can be done, and the next step"],
          ], { look: "lines" }),
        ], { width: "narrow", paddingY: "lg" }),
        k.section("background", [picture(k, "tapestry-room.jpg")], { paddingY: "lg", width: "narrow" }),
        ledger(k, "What to bring", [k.text("Do not worry if something is missing. Bring what you have.", { tone: "default" })], [
          k.table("What to bring, by kind of work", [
            ["Matter", "Bring"],
            ["Any meeting", "Photo identification and something showing your address"],
            ["Wills", "A list of what you own and who you want to include"],
            ["Property and leases", "The draft, any plans and messages with the other side"],
            ["Business", "A note of who owns what and contracts you use"],
            ["Family", "Anything already agreed, and papers about the home"],
          ], { look: "lines" }),
        ], { style: "surface" }),
        ledger(k, "What you leave with", [], [
          k.iconList(["A note of what you told us, to check", "The next step, and who takes it", "A date for the first draft or our advice"], "check"),
          k.text("You do not have to decide anything on the day.", { tone: "default" }),
        ]),
        ledger(k, "Making it easier", [], [
          k.accordion([
            ["Can someone come with me?", "Yes. Bring a friend or relative. We may need a few minutes alone with you, and will say why."],
            ["I find meetings hard. Can you help?", "Tell us what helps: a shorter meeting, breaks, a video call, or questions sent in advance."],
            ["What if English is not my first language?", "Say when you book. We can talk about an interpreter and what it would cost."],
          ]),
        ], { style: "surface" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function contact(): Page {
  const k = kit("contact");
  return {
    path: "/contact",
    title: "Contact",
    description: `Book a first call with ${NAME}: ring ${PHONE}, email ${EMAIL} or send the form. Office hours and how to find the office in Marram Quay.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Book a first call", { mark: false }),
              k.text("Twenty minutes, no charge. We ring you at a time that suits.", { tone: "default" }),
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "What is it about? (for example: a new will, or a lease for a shop)",
                fields: [
                  { label: "Phone, for example 01632 960 000", kind: "tel", required: "yes" },
                  { label: "Good time to ring, for example Tuesday after 14:00", kind: "text", required: "no" },
                ],
                submitLabel: "Ask for a call",
                successMessage: "Thank you. We will ring you within one working day.",
              }),
              k.spacer("xs"),
              k.text("Please do not send documents or private details here. We will tell you how to share them safely."),
            ],
            [
              k.table("Office hours", hours, { look: "lines" }),
              k.link(`Ring ${PHONE}`, TEL),
              k.link(EMAIL, `mailto:${EMAIL}`),
            ],
          ], { widths: "equal", gap: "xl", valign: "top" }),
        ], { paddingY: "lg" }),
        ledger(k, "Getting here", [k.text(ADDRESS, { tone: "default" })], [
          k.text("Slipway Row runs along the harbour, behind the fish market. The door with the brass bell is ours. Buses stop at Quay Cross, a three minute walk away, and there is short-stay parking on Net Loft Lane.", { tone: "default" }),
          k.text("The entrance is step-free and the meeting room is on the ground floor.", { tone: "default" }),
        ], { style: "surface" }),
        k.section("background", [picture(k, "river-track.jpg")], { paddingY: "lg" }),
        ledger(k, "If it is urgent", [], [
          k.text(`Ring ${PHONE} and say there is a date you are worried about. Do not wait for a reply to the form.`, { tone: "default" }),
        ]),
      ],
    },
  };
}

function bookStrip() {
  const k = kit("strip");
  return {
    id: "book-strip",
    name: "Book a call strip",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("Not sure where to start?", { mark: false })],
          [k.text(`Twenty minutes on the phone, no charge. Ring ${PHONE} or ask us to ring you.`, { tone: "default" }), k.button(BOOK[0], BOOK[1])],
        ], { widths: "equal", valign: "middle", gap: "xl" }),
      ], { paddingY: "lg" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const post = (prefix: string, index: number, o: { date: string; photo: string; description: string }, body: (k: Kit) => Block[]): Post => {
    const k = kit(prefix);
    const g = guideList[index]!;
    return {
      slug: g.slug,
      title: g.title,
      description: o.description,
      date: o.date,
      cover: img(o.photo),
      coverAlt: altOf(o.photo),
      puck: { root: { props: {} }, content: [k.section("background", [...body(k), k.divider("line", { space: "md" }), k.text(GENERAL), k.button(BOOK[0], BOOK[1])], { width: "narrow", paddingY: "md" })] },
    };
  };
  return [
    post("post-will", 0, { date: "2026-12-10", photo: "house-yard.jpg", description: "A list of the people, property and papers to have ready before you talk to a solicitor about a will." }, (k) => [
      k.text("A will meeting goes faster, and you forget less, if you have thought about a few things beforehand. None of them needs to be decided.", { tone: "default" }),
      k.heading("The people", { mark: false }),
      k.iconList(["Who you would like to leave something to, with their full names", "Anyone who depends on you, including children", "Who you would trust to carry out your wishes, and a second choice"], "check"),
      k.heading("What you own and owe", { mark: false }),
      k.iconList(["Homes and land, and whose names are on them", "Savings, pensions and policies, with the provider's name", "Loans and anything you have promised to someone"], "check"),
      k.heading("Questions to ask", { mark: false }),
      k.steps(["What happens to things held jointly with someone else?", "What should I do if my circumstances change?", "Where should the signed will be kept, and who should know?"]),
    ]),
    post("post-lease", 1, { date: "2026-11-24", photo: "barges.jpg", description: "What to find out before you sign a lease for a shop, unit or office, and what to bring to a lease review." }, (k) => [
      k.text("A lease can last years. Before you are fond of a place, write down how you mean to use it and what would make you need to leave.", { tone: "default" }),
      k.heading("Ask the landlord or agent", { mark: false }),
      k.iconList(["How long is it, and can either side end it early?", "What do I pay besides rent, and how can that change?", "Who repairs what, and what state must I leave it in?", "May I change the inside, put up a sign or let part of it to someone else?"], "check"),
      k.heading("Bring to a review", { mark: false }),
      k.steps(["The full draft, with every schedule and plan.", "The emails or notes of what you were told.", "Photographs of the space as it is now."]),
    ]),
    post("post-company", 2, { date: "2026-11-05", photo: "fishing-boats.jpg", description: "The choices to talk through with your co-founders before you set up a company." }, (k) => [
      k.text("Filling in the forms is the quick part. The talk between owners takes longer and is worth having early.", { tone: "default" }),
      k.heading("Decide together", { mark: false }),
      k.iconList(["What the company will do, and what you will call it", "Who owns how much, and why", "Who can sign, spend and hire", "What happens if one of you wants to leave"], "check"),
      k.heading("Questions to ask", { mark: false }),
      k.steps(["Is a company the right shape for this, or would something simpler do?", "What records will we need to keep, and who keeps them?", "Should we write an agreement between the owners as well?"]),
    ]),
    post("post-death", 3, { date: "2026-10-20", photo: "sails.jpg", description: "A first list of the papers to look for and keep together after someone has died." }, (k) => [
      k.text("There is rarely a need to do everything at once. Start by gathering, and put it all in one place.", { tone: "default" }),
      k.heading("Look for", { mark: false }),
      k.iconList(["A will, or a note saying where one is kept", "Bank, pension and insurance letters", "Papers about a home, a car or a business", "Bills, loans and regular payments"], "check"),
      k.heading("Keep a log", { mark: false }),
      k.text("Write down each call or letter: the date, who you spoke to and what they asked for. It saves telling the story again, and a solicitor can pick up from it.", { tone: "default" }),
      k.heading("Ask early", { mark: false }),
      k.text("If there is a date on any letter, or someone is asking you for money, ring a solicitor before you reply.", { tone: "default" }),
    ]),
    post("post-home", 4, { date: "2026-10-02", photo: "heath-road.jpg", description: "What two or more people should talk about before buying a home together, and what to ask a solicitor." }, (k) => [
      k.text("Buying with a partner, friend or relative is easier when the awkward questions are asked while everyone is cheerful.", { tone: "default" }),
      k.heading("Talk about", { mark: false }),
      k.iconList(["Who is putting in how much, at the start and each month", "What each of you expects to get back on a sale", "What happens if one of you wants to sell and the other does not", "What you would each want if one of you died"], "check"),
      k.heading("Ask a solicitor", { mark: false }),
      k.steps(["In what ways can we own the home together, and how do they differ?", "Can we record unequal shares?", "Should we each have a will?"]),
    ]),
  ];
}

function chrome(): SiteChrome {
  return {
    header: {
      show: true,
      logo: { text: NAME, imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Services", href: "/services" },
        { label: "Fees", href: "/fees" },
        { label: "People", href: "/people" },
        { label: "First meeting", href: "/first-meeting" },
        { label: "Guides", href: "/blog" },
      ],
      cta: { label: "Book a call", href: BOOK[1] },
      sticky: true,
      style: "background",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: `Four solicitors at ${ADDRESS}. Open Monday to Friday. Guides are general information, not advice. Pictures: old photographs and paintings from the Art Institute of Chicago, toned.`,
      columns: [
        { title: "The practice", links: [{ label: "Services", href: "/services" }, { label: "Fees", href: "/fees" }, { label: "People", href: "/people" }, { label: "First meeting", href: "/first-meeting" }] },
        { title: "Read", links: [{ label: "Guides", href: "/blog" }, { label: "Contact", href: "/contact" }] },
        { title: "Get in touch", links: [{ label: PHONE, href: TEL }, { label: EMAIL, href: `mailto:${EMAIL}` }] },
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
        k.section("background", [k.raw("PostCover", { ratio: "wide" })], { paddingY: "xs", width: "narrow" }),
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
        ], { width: "narrow", paddingY: "lg" }),
        k.linkedSection("book-strip"),
      ],
    },
    {
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("We cannot find that page", { level: "h1", display: true, mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped. Try the home page, or ring us and ask."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("See the fees", "/fees", "secondary"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const counselParts: StarterParts = {
  pages: () => [home(), services(), feesPage(), people(), firstMeeting(), contact()],
  sections: () => [bookStrip()],
  posts,
  blog: { title: "Guides", intro: "How to prepare for a meeting and what to ask. These guides are general information, not advice about your own situation." },
  chrome,
  designs,
};
