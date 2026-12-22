/**
 * Academy (F133): courses, Kiln Lane School of Making, a made-up small school
 * for woodwork, letterpress and ceramics, made with the Hallmark skill (job
 * "join", theme Werkstatt): blackboard ground with a yellow, a putty band and
 * a blue field, Jost over Karla, square ruled cells, black-and-white
 * photographs of the shops. The opening is Direction B "Framed" (F123). Seven
 * pages (Home, Courses, Tutors, Dates, Fees and funding, Apply, Visit) plus
 * the automatic News list and five posts. There is no payment in Crust: fees
 * are paid against an invoice; the application form says "not connected yet"
 * until the owner connects it. Every made-up word, name, date, price and photo
 * is marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block, type Kit } from "./kit";
import type { StarterParts } from "./parts";

const NAME = "Kiln Lane School of Making";
const EMAIL = "hello@kilnlane.example";
const PHONE = "01632 960 418";
const ADDRESS = "Kiln Lane, Ardenham, AD2 6QH";

const fees = [
  ["Course", "When", "Fee"],
  ["Joinery for beginners", "Mondays, 10\u00a0weeks", "£480"],
  ["Letterpress", "Tuesdays, 10\u00a0weeks", "£480"],
  ["Throwing on the wheel", "Wednesdays, 10\u00a0weeks", "£480"],
  ["Hand building", "Thursdays, 10\u00a0weeks", "£480"],
  ["Weekend taster", "One Saturday", "£95"],
  ["Bench programme", "Tue to Thu, 1\u00a0year", "£6,900"],
];

const spring = [
  ["Course", "First evening", "Last evening"],
  ["Joinery for beginners", "Mon 11 January", "Mon 15 March"],
  ["Letterpress", "Tue 12 January", "Tue 16 March"],
  ["Throwing on the wheel", "Wed 13 January", "Wed 17 March"],
  ["Hand building", "Thu 14 January", "Thu 18 March"],
];

const summer = [
  ["Course", "First evening", "Last evening"],
  ["Joinery for beginners", "Mon 19 April", "Mon 5 July"],
  ["Letterpress", "Tue 20 April", "Tue 22 June"],
  ["Throwing on the wheel", "Wed 21 April", "Wed 23 June"],
  ["Hand building", "Thu 22 April", "Thu 24 June"],
];

const autumn = [
  ["Course", "First evening", "Last evening"],
  ["Joinery for beginners", "Mon 20 September", "Mon 22 November"],
  ["Letterpress", "Tue 21 September", "Tue 23 November"],
  ["Throwing on the wheel", "Wed 22 September", "Wed 24 November"],
  ["Hand building", "Thu 23 September", "Thu 25 November"],
];

const tasters = [
  ["Saturday", "Taster", "What you make"],
  ["23 January", "Woodwork", "A carved spoon"],
  ["20 February", "Letterpress", "A set of cards"],
  ["8 May", "Ceramics", "Two bowls, glazed for you"],
  ["19 June", "Letterpress", "A one-colour poster"],
  ["9 October", "Woodwork", "A small chopping board"],
];

const openEvenings = [
  ["Open evening", "Time", "What is on"],
  ["Thu 25 February", "18:00\u00a0to\u00a020:00", "The hand building class at work"],
  ["Thu 1 July", "18:00\u00a0to\u00a020:00", "Work from the spring and summer terms"],
  ["Thu 7 October", "18:00\u00a0to\u00a020:00", "The autumn classes at work"],
];

const APPLY = ["Apply for a place", "/apply"] as const;

/** An opening for an inner page: heading, one line, one action, and a photo beside it. */
const opening = (k: Kit, o: { title: string; line: string; button: [string, string]; photo: string }) =>
  k.section("background", [
    k.columns([
      [k.h1(o.title, { mark: false }), k.text(o.line, { tone: "default" }), k.button(o.button[0], o.button[1])],
      [k.image(o.photo, "", "wide")],
    ], { widths: "equal", valign: "middle", gap: "xl" }),
  ], { paddingY: "xl" });

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: `${NAME} teaches woodwork, letterpress and ceramics in Ardenham: ten-week evening courses for eight people, Saturday tasters and a one-year bench programme.`,
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "",
          title: "Learn to make things, one evening a week.",
          line: "Woodwork, letterpress and ceramics in Ardenham.",
          buttons: [[APPLY[0], APPLY[1]], ["See the courses", "/courses"]],
          facts: [["8", "people in a class"], ["10", "weeks a term"], ["£480", "a course, materials in"]],
          photo: "bench-tall.jpg",
        }),
        k.section("surface", [
          k.heading("What an evening is like", { mark: false }),
          k.text("The same shape every week, in all three shops.", { tone: "default" }),
          k.table("An evening class, from start to finish", [
            ["Time", "What happens"],
            ["18:15", "Doors open and the kettle is on"],
            ["18:30", "A short demonstration at one bench"],
            ["18:50", "You work, and the tutor goes round"],
            ["20:45", "Clean down and put work on your shelf"],
            ["21:00", "Lock up"],
          ], { look: "lines" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [
          k.heading("Three shops", { mark: false, display: true }),
          k.spacer("xs"),
          k.largeAndTwo([
            { title: "Woodwork", line: "Hand tools first. A stool and a shelf in your first ten weeks.", photo: "planes.jpg", link: ["Joinery for beginners", "/courses#joinery"] },
            { title: "Letterpress", line: "Set type by hand and print it on a hand press.", photo: "type-case.jpg", link: ["The letterpress course", "/courses#letterpress"] },
            { title: "Ceramics", line: "On the wheel or by hand, fired in our own kiln.", photo: "wheel.jpg", link: ["The two clay courses", "/courses#throwing"] },
          ]),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Courses and fees", { mark: false }), k.text("Evening classes run 18:30 to 21:00 and materials are in the fee. You are invoiced once you have a place.", { tone: "default" }), k.link("Fees, instalments and bursary places", "/fees")],
            [k.table("Courses, when they run and what they cost", fees, { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("primary", [
          k.columns([
            [k.heading("Come and look first", { mark: false, display: true })],
            [k.text("Open evening, Thursday 25 February, 18:00 to 20:00. No booking: walk in, watch a class and ask the tutors.", { tone: "default" }), k.button("How to find us", "/visit", "secondary")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Before your first evening", { mark: false }), k.text("The things new students ask.", { tone: "default" })],
            [k.accordion([
              ["Do I need any experience?", "No. All four evening courses start from the beginning. Say on the form if you have done some before."],
              ["What should I wear?", "Closed shoes and clothes that can get dusty, inky or muddy. We lend aprons."],
              ["Do I need my own tools?", "No. Every bench, press and wheel is set up with what you need."],
              ["What if I miss a week?", "Tell us. The tutor will catch you up at the start of the next one, but the fee stays the same."],
            ])],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.raw("LatestPosts", { heading: "News from the school", headingLevel: "h2", count: 3, cover: "yes", linkLabel: "" }),
        k.section("background", [k.link("All the news", "/blog")], { paddingY: "sm" }),
        k.linkedSection("apply-strip"),
      ],
    },
  };
}

function courses(): Page {
  const k = kit("courses");
  const course = (o: { anchor: string; style: "background" | "surface"; title: string; line: string; points: string[]; meta: string; photo: string; flip: boolean }) => {
    const words = [
      k.heading(o.title, { mark: false }),
      k.text([o.line], { tone: "default" }),
      k.iconList(o.points, "check"),
      k.text(o.meta, { tone: "muted" }),
    ];
    const pic = [k.image(o.photo, "", "square")];
    return k.section(o.style, [
      k.columns(o.flip ? [words, pic] : [pic, words], { widths: "equal", valign: "middle", gap: "xl", ...(o.flip ? { phoneOrder: "reverse" as const } : {}) }),
    ], { paddingY: "xl", anchor: o.anchor });
  };
  return {
    path: "/courses",
    title: "Courses",
    description: "The courses at Kiln Lane School of Making: joinery, letterpress, throwing and hand building over ten weeks, Saturday tasters and the bench programme.",
    puck: {
      root: { props: {} },
      content: [
        opening(k, { title: "Evening courses", line: "Four of them, ten weeks each, with eight people and one tutor. All start from the beginning.", button: [APPLY[0], APPLY[1]], photo: "planes.jpg" }),
        course({
          anchor: "joinery", style: "surface", flip: false, title: "Joinery for beginners", photo: "moulding-plane.jpg",
          line: "Mondays with Nell Ashdown. You learn to measure, saw, plane and cut a joint that holds without screws.",
          points: ["Weeks 1 to 3: sharpening, marking and sawing", "Weeks 4 to 6: a wall shelf with housed joints", "Weeks 7 to 10: a three-legged stool to take home"],
          meta: "Mondays, 18:30 to 21:00. £480, timber for both pieces included.",
        }),
        course({
          anchor: "letterpress", style: "background", flip: true, title: "Letterpress", photo: "press.jpg",
          line: "Tuesdays with Owen Farrant. You set metal and wood type by hand, lock it up and pull prints on a hand press.",
          points: ["Weeks 1 to 2: the type case and your first line", "Weeks 3 to 6: cards in one and two colours", "Weeks 7 to 10: a small poster, in an edition of twenty"],
          meta: "Tuesdays, 18:30 to 21:00. £480, paper and ink included.",
        }),
        course({
          anchor: "throwing", style: "surface", flip: false, title: "Throwing on the wheel", photo: "wheel.jpg",
          line: "Wednesdays with Priya Lenton. You centre clay, open it and pull walls, then trim and glaze the ones you keep.",
          points: ["Weeks 1 to 4: centring and small cylinders", "Weeks 5 to 7: bowls, mugs and trimming", "Weeks 8 to 10: glazing, and the last firing"],
          meta: "Wednesdays, 18:30 to 21:00. £480, 10 kg of clay and two firings included.",
        }),
        course({
          anchor: "hand-building", style: "background", flip: true, title: "Hand building", photo: "kiln.jpg",
          line: "Thursdays with Priya Lenton. You make pots, tiles and small forms by pinching, coiling and joining slabs.",
          points: ["Weeks 1 to 3: pinch pots and coils", "Weeks 4 to 7: slab boxes and tiles", "Weeks 8 to 10: a piece of your own choosing"],
          meta: "Thursdays, 18:30 to 21:00. £480, 10 kg of clay and two firings included.",
        }),
        k.section("surface", [
          k.columns([
            [k.heading("Weekend tasters", { mark: false }), k.text("One Saturday, 10:00 to 16:00, £95. A good way to try a shop before ten weeks of it.", { tone: "default" }), k.link("Ask for a taster place", "/apply")],
            [k.table("Saturday tasters in 2027", tasters, { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl", anchor: "tasters" }),
        k.section("background", [
          k.heading("The bench programme", { mark: false, display: true }),
          k.text("A year at your own bench, three days a week, for people who want to make furniture for a living, or close to it.", { tone: "default" }),
          k.spacer("xs"),
          k.stats([["8", "places a year"], ["3", "days a week"], ["40", "weeks, in three terms"], ["£6,900", "or three payments of £2,300"]], { look: "boxes", size: "md", align: "center" }),
          k.spacer("sm"),
          k.columns([
            [k.heading("Autumn", { level: "h3", mark: false }), k.text("Tool care, timber and the basic joints. You finish a bench of your own to work at.", { tone: "default" })],
            [k.heading("Spring", { level: "h3", mark: false }), k.text("Frames, drawers and doors. You make a cabinet from drawings you have helped to draw.", { tone: "default" })],
            [k.heading("Summer", { level: "h3", mark: false }), k.text("One piece of your own design, from sketch to finish, shown at the July open evening.", { tone: "default" })],
          ], { gap: "xl", dividers: true }),
          k.spacer("xs"),
          k.text("The next year starts on Tuesday 7 September 2027 and ends on Thursday 13 July 2028. Apply by Friday 7 May.", { tone: "default" }),
          k.button("Apply for a bench place", "/apply", "secondary"),
        ], { paddingY: "xl", anchor: "bench" }),
        k.linkedSection("apply-strip"),
      ],
    },
  };
}

function tutors(): Page {
  const k = kit("tutors");
  const tutor = (o: { style: "background" | "surface"; name: string; role: string; words: string[]; rows: string[][]; photo: string; flip: boolean }) => {
    const words = [
      k.heading(o.name, { mark: true }),
      k.text([o.role, ...o.words], { tone: "default" }),
      k.table(`What ${o.name} teaches`, o.rows, { headers: "none", look: "lines" }),
    ];
    const pic = [k.image(o.photo, "", "portrait")];
    return k.section(o.style, [
      k.columns(o.flip ? [words, pic] : [pic, words], { widths: o.flip ? "two-one" : "one-two", valign: "middle", gap: "xl", ...(o.flip ? { phoneOrder: "reverse" as const } : {}) }),
    ], { paddingY: "xl" });
  };
  return {
    path: "/tutors",
    title: "Tutors",
    description: "The four tutors at Kiln Lane School of Making, what each of them makes and which courses they teach.",
    puck: {
      root: { props: {} },
      content: [
        opening(k, { title: "Our tutors", line: "Four people who make work of their own as well as teaching.", button: [APPLY[0], APPLY[1]], photo: "wheel.jpg" }),
        tutor({
          style: "surface", flip: false, name: "Nell Ashdown", role: "Woodwork.", photo: "planes.jpg",
          words: ["Makes chairs and kitchen tables to order from local ash and oak, and has taught evening classes since 2019. Keen on sharp tools and slow sawing."],
          rows: [["Joinery for beginners", "Mondays"], ["Woodwork tasters", "Saturdays"]],
        }),
        tutor({
          style: "background", flip: true, name: "Owen Farrant", role: "Letterpress.", photo: "type-case.jpg",
          words: ["Prints wedding stationery, posters and small books on a wooden hand press. Trained as a typesetter and still sorts every letter back into its box."],
          rows: [["Letterpress", "Tuesdays"], ["Letterpress tasters", "Saturdays"]],
        }),
        tutor({
          style: "surface", flip: false, name: "Priya Lenton", role: "Ceramics.", photo: "kiln.jpg",
          words: ["Makes stoneware tableware for two cafés and a shop, and fires the school kiln. Happy for a pot to fail if you learn why."],
          rows: [["Throwing on the wheel", "Wednesdays"], ["Hand building", "Thursdays"], ["Ceramics tasters", "Saturdays"]],
        }),
        tutor({
          style: "background", flip: true, name: "Tom Harker", role: "Bench programme lead.", photo: "bench-tall.jpg",
          words: ["Twenty years as a joiner on houses and boats before teaching. Runs the year-long programme, visits the Monday class and builds small boats in the summer break."],
          rows: [["Bench programme", "Tuesday to Thursday"], ["Tool sharpening evenings", "Once a term"]],
        }),
        k.section("surface", [
          k.heading("How we teach", { mark: false }),
          k.spacer("xs"),
          k.columns([
            [k.heading("Small classes", { level: "h3", mark: false }), k.text("Eight people is enough for a tutor to see every bench, press and wheel in an evening.", { tone: "default" })],
            [k.heading("One demonstration", { level: "h3", mark: false }), k.text("Short and close up, then your own hands. You can ask to see it again.", { tone: "default" })],
            [k.heading("Real pieces", { level: "h3", mark: false }), k.text("Each course ends with something you made and can use, not an exercise to throw away.", { tone: "default" })],
          ], { gap: "xl", dividers: true }),
        ], { paddingY: "xl" }),
        k.linkedSection("apply-strip"),
      ],
    },
  };
}

function dates(): Page {
  const k = kit("dates");
  /** A term's table: heading beside it, heading on the other side, or heading above it at full width. */
  const term = (style: "background" | "surface", anchor: string, title: string, note: string, rows: string[][], layout: "left" | "right" | "above") => {
    const words = [k.heading(title, { mark: false }), k.text(note, { tone: "default" })];
    const table = () => k.table(`${title} 2027: first and last evening of each course`, rows, { look: "lines" });
    const content =
      layout === "above"
        ? [...words, table()]
        : layout === "left"
          ? [k.columns([words, [table()]], { widths: "one-two", gap: "xl" })]
          : [k.columns([[table()], words], { widths: "two-one", gap: "xl", phoneOrder: "reverse" })];
    return k.section(style, content, { paddingY: "xl", anchor });
  };
  return {
    path: "/dates",
    title: "Dates",
    description: "Term dates for 2027 at Kiln Lane School of Making: spring, summer and autumn evening courses, Saturday tasters and open evenings.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Dates for 2027", { mark: false }),
          k.text("Evening classes run 18:30 to 21:00. Each term has its own closing date.", { tone: "default" }),
          k.button(APPLY[0], APPLY[1]),
          k.spacer("sm"),
          k.stats([["4 Jan", "apply by, for spring"], ["2 Apr", "apply by, for summer"], ["3 Sep", "apply by, for autumn"], ["7 May", "apply by, for the bench year"]], { look: "boxes", size: "lg", align: "center" }),
        ], { paddingY: "xl" }),
        term("surface", "spring", "Spring term", "Ten weeks in a row, from the week of 11 January.", spring, "left"),
        term("background", "summer", "Summer term", "Ten classes from the week of 19 April. No Monday class on 3 or 31 May, so Mondays end later.", summer, "right"),
        term("surface", "autumn", "Autumn term", "Ten weeks in a row, from the week of 20 September.", autumn, "above"),
        k.section("background", [
          k.heading("Saturdays and open evenings", { mark: false }),
          k.text("Tasters are booked on the form. Open evenings need no booking.", { tone: "default" }),
          k.spacer("xs"),
          k.columns([
            [k.table("Saturday tasters in 2027", tasters, { look: "lines" })],
            [k.table("Open evenings in 2027", openEvenings, { look: "lines" })],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("The bench year", { mark: false }),
          k.text("Tuesday to Thursday, 09:30 to 16:30.", { tone: "default" }),
          k.table("The bench programme, 2027 to 2028", [
            ["Term", "From", "To"],
            ["Autumn", "Tue 7 September 2027", "Thu 16 December 2027"],
            ["Spring", "Tue 11 January 2028", "Thu 6 April 2028"],
            ["Summer", "Tue 25 April 2028", "Thu 13 July 2028"],
          ], { look: "lines" }),
        ], { paddingY: "xl", width: "narrow" }),
        k.linkedSection("apply-strip"),
      ],
    },
  };
}

function feesPage(): Page {
  const k = kit("fees");
  return {
    path: "/fees",
    title: "Fees and funding",
    description: "What courses at Kiln Lane School of Making cost, what the fee covers, how to pay by invoice, instalments, bursary places and cancellations.",
    puck: {
      root: { props: {} },
      content: [
        opening(k, { title: "Fees, with materials in", line: "£480 for ten evenings. We send an invoice; there is no online payment.", button: [APPLY[0], APPLY[1]], photo: "wheel.jpg" }),
        k.section("surface", [
          k.heading("What each course costs", { mark: false }),
          k.spacer("xs"),
          k.table("Fees for 2027", fees, { look: "stripes" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("In the fee", { mark: false }), k.iconList(["Tools, benches, presses and wheels", "Timber for the two joinery pieces", "Paper and ink for letterpress", "10 kg of clay and two firings", "An apron, and tea at the break"], "check")],
            [k.heading("Not in the fee", { mark: false }), k.iconList(["Extra clay, £8 for 5 kg", "Hardwood you choose for your own project, at cost", "Special paper for your own editions, at cost", "Your train or bus, and parking"], "wallet")],
          ], { widths: "equal", gap: "xl", dividers: true }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("How paying works", { mark: false }),
          k.text("Nothing is paid on this website. We send an invoice with the offer of a place.", { tone: "default" }),
          k.spacer("xs"),
          k.stats([["£480", "in one bank transfer, within 14 days"], ["£160", "a month, if you pay in three parts"], ["£240", "a bursary place, four a term"], ["£95", "a Saturday taster"]], { look: "boxes", size: "lg", align: "center" }),
          k.spacer("sm"),
          k.steps(["You apply and we offer you a place by email.", "The invoice comes with the offer.", "Your place is held once the fee, or the first part, has arrived."]),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Bursary places", { mark: false }),
          k.text(["Four places a term at £240, half the fee, are kept for people on a low income.", "There is no paperwork. Write a few lines on the application form about why the full fee is hard for you. Only the two people who handle places read it.", "Bursary places are given in the order people apply. If they have gone, we tell you, and you can wait for the next term."], { tone: "default" }),
          k.button("Ask for a bursary place", "/apply", "secondary"),
        ], { paddingY: "xl", width: "narrow", anchor: "bursary" }),
        k.section("surface", [
          k.heading("If you cancel", { mark: false }),
          k.spacer("xs"),
          k.table("Refunds if you cancel a course", [["When you tell us", "What we refund"], ["7 days or more before the first class", "The whole fee"], ["Later, but before the second class", "Half the fee"], ["After the second class", "Nothing, but you can send someone in your place"], ["If we cancel a course", "The whole fee"]], { look: "lines" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Questions about money", { mark: false }), k.text("Anything else, write to us.", { tone: "default" }), k.link(EMAIL, `mailto:${EMAIL}`)],
            [k.accordion([
              ["Can my employer pay?", "Yes. Give us the name and address for the invoice on the application form."],
              ["Can I buy a course as a present?", "Yes. Apply in your own name, say who it is for, and we send the invoice to you."],
              ["Is there a student rate?", "There is no separate rate. Students on a low income can ask for a bursary place."],
              ["When is the bench programme paid?", "In three parts of £2,300: before the autumn, spring and summer terms."],
            ])],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("apply-strip"),
      ],
    },
  };
}

function apply(): Page {
  const k = kit("apply");
  return {
    path: "/apply",
    title: "Apply",
    description: "Apply for a place on a course, a Saturday taster or the bench programme at Kiln Lane School of Making.",
    puck: {
      root: { props: {} },
      content: [
        opening(k, { title: "Apply for a place", line: "It takes five minutes. No fee is due until we offer you a place.", button: ["Go to the form", "#form"], photo: "type-case.jpg" }),
        k.section("surface", [
          k.columns([
            [
              k.heading("What happens next", { mark: false }),
              k.steps(["We read applications in the order they arrive.", "Within five working days we offer you a place, or say the class is full.", "An invoice comes with the offer. Pay within 14 days.", "A week before the start we send the door code and what to wear."]),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "A line about you (why this course, access needs, a bursary place, who to invoice)",
                fields: [
                  { label: "Course, taster or bench programme", kind: "text", required: "yes" },
                  { label: "Term or Saturday you want", kind: "text", required: "yes" },
                  { label: "Have you done this craft before?", kind: "text", required: "no" },
                  { label: "Phone", kind: "tel", required: "no" },
                ],
                submitLabel: "Send my application",
                successMessage: "Thank you. We have your application and will reply within five working days.",
              }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl", anchor: "form" }),
        k.section("background", [
          k.columns([
            [k.heading("Closing dates", { mark: false }), k.link("All the dates", "/dates")],
            [k.table("When applications close", [["For", "Apply by", "Starts"], ["Spring term", "Mon 4 January", "Week of 11 January"], ["Summer term", "Fri 2 April", "Week of 19 April"], ["Autumn term", "Fri 3 September", "Week of 20 September"], ["Bench programme", "Fri 7 May", "Tue 7 September"]], { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Before you send it", { mark: false })],
            [k.accordion([
              ["Can two of us apply together?", "Send one application each, and name the other person in the last box."],
              ["Is there an age limit?", "Evening courses are for people aged 18 and over. Tasters take 16 and 17 year olds with an adult."],
              ["What if the class is full?", "We put you on a waiting list and write if a place comes free."],
            ])],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
      ],
    },
  };
}

function visit(): Page {
  const k = kit("visit");
  return {
    path: "/visit",
    title: "Visit",
    description: `How to find ${NAME} on Kiln Lane, Ardenham, what access there is, and what to expect on your first visit.`,
    puck: {
      root: { props: {} },
      content: [
        opening(k, { title: "Find us on Kiln Lane", line: "Three workshops round one yard, ten minutes' walk from the station.", button: [APPLY[0], APPLY[1]], photo: "kiln.jpg" }),
        k.section("surface", [
          k.heading("The address", { mark: false }),
          k.text(ADDRESS, { tone: "default" }),
          k.spacer("xs"),
          k.raw("Map", { place: NAME, address: "Kiln Lane\nArdenham AD2 6QH", pin: { lat: 52.205, lng: 0.121 }, zoom: "street", ratio: "16:9", imageSrc: img("wheel.jpg"), placeholder: ["place", "address", "imageSrc"] }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Getting here", { mark: false }),
          k.spacer("xs"),
          k.columns([
            [k.heading("On foot and by train", { level: "h3", mark: false }), k.text("From Ardenham station, turn right on Mill Road, pass the chapel and take the second lane on the left. The yard gate is green.", { tone: "default" })],
            [k.heading("By bus or bike", { level: "h3", mark: false }), k.text("Bus 4 stops at the end of Kiln Lane. There are racks for twelve bikes inside the gate.", { tone: "default" })],
            [k.heading("By car", { level: "h3", mark: false }), k.text("Park in Chapel Street, free after 18:00. The yard is kept for deliveries and blue badge holders.", { tone: "default" })],
          ], { gap: "xl", dividers: true }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Access", { mark: false })],
            [k.text(["All three workshops are on the ground floor, off a level yard. There is an accessible toilet by the pottery, and one bench, one wheel and the small press can be set lower.", "Workshops are loud and dusty at times. Tell us what would help, and come to an open evening to try the room first."], { tone: "default" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Your first evening", { mark: false }), k.steps(["Come to the green gate from 18:15.", "The tutor meets you at the workshop door and shows you your shelf.", "Aprons are on the hooks. Tea is on the side."])],
            [k.heading("What to bring", { mark: false }), k.iconList(["Closed shoes", "Clothes that can get marked", "Short nails for the wheel, and hair tied back", "A notebook, if you like to draw"], "check")],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("primary", [
          k.columns([
            [k.heading("Open evening, 25 February", { mark: false })],
            [k.text("18:00 to 20:00. No booking. Walk in, watch a class and ask the tutors.", { tone: "default" }), k.link(EMAIL, `mailto:${EMAIL}`)],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("apply-strip"),
      ],
    },
  };
}

function applyStrip() {
  const k = kit("strip");
  return {
    id: "apply-strip",
    name: "Apply strip",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("Apply by 4 January.", { display: true, mark: true })],
          [k.text("For spring term: ten weeks, eight places, £480 with materials.", { tone: "default" }), k.button(APPLY[0], APPLY[1])],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const post = (prefix: string, o: Omit<Post, "puck" | "cover" | "coverAlt"> & { photo: string }, body: (k: Kit) => Block[]): Post => {
    const k = kit(prefix);
    const { photo, ...rest } = o;
    return {
      ...rest,
      cover: img(photo),
      coverAlt: altOf(photo),
      puck: { root: { props: {} }, content: [k.section("background", body(k), { width: "narrow", paddingY: "md" })] },
    };
  };
  return [
    post(
      "post-open",
      { slug: "open-evening-on-25-february", title: "Open evening on 25 February", description: "Walk in on Thursday 25 February, watch the hand building class and ask the tutors about summer term.", date: "2026-12-15", photo: "press.jpg" },
      (k) => [
        k.text(["Our next open evening is Thursday 25 February, from 18:00 to 20:00. There is no booking and no talk: the doors are open and you walk round.", "The hand building class will be at work, so you can see what week seven looks like. The other two shops are open with work from the term on the shelves."], { tone: "default" }),
        k.heading("Worth asking us", { mark: false }),
        k.iconList(["Which course suits you if you have never held a chisel", "What a bursary place is and how to ask for one", "What the bench programme asks of you each week"]),
        k.link("How to find us", "/visit"),
      ],
    ),
    post(
      "post-spring",
      { slug: "spring-term-places-are-open", title: "Spring term places are open", description: "Four evening courses start in the week of 11 January 2027. Apply by 4 January.", date: "2026-12-01", photo: "shavings.jpg" },
      (k) => [
        k.text(["Spring term starts in the week of 11 January and runs for ten weeks. Joinery is on Mondays, letterpress on Tuesdays, the wheel on Wednesdays and hand building on Thursdays.", "Each class takes eight people. The fee is £480 with materials, and you can pay it in three parts."], { tone: "default" }),
        k.text("Apply by Monday 4 January. We reply within five working days, so an early application gives you time to plan.", { tone: "default" }),
        k.link("Apply for a place", "/apply"),
      ],
    ),
    post(
      "post-kiln",
      { slug: "how-the-kiln-week-works", title: "How the kiln week works", description: "Why your pot takes three weeks to come back: drying, two firings and what can go wrong.", date: "2026-11-27", photo: "kiln.jpg" },
      (k) => [
        k.text(["A pot made on a Wednesday is not a finished pot for about three weeks. First it dries on the shelf, slowly, so it does not crack.", "Then it has a first firing, which turns clay into something that can take glaze. You glaze it at the next class, and it goes back in for a second, hotter firing."], { tone: "default" }),
        k.steps(["Week one: make and trim.", "Week two: dry, then first firing.", "Week three: glaze, then second firing."]),
        k.text("Some pots crack, and some glazes run. We look at them together, because it is the quickest way to learn what clay will put up with.", { tone: "default" }),
      ],
    ),
    post(
      "post-wear",
      { slug: "what-to-wear-to-the-workshop", title: "What to wear to the workshop", description: "Closed shoes, sleeves you can roll up and nothing you mind marking: what to wear to each shop.", date: "2026-11-17", photo: "moulding-plane.jpg" },
      (k) => [
        k.text("People ask this more than anything else. The short answer is closed shoes and clothes you do not mind marking. We lend aprons.", { tone: "default" }),
        k.heading("By shop", { mark: false }),
        k.iconList([["Woodwork: no loose sleeves or long necklaces around the saws and planes", "check"], ["Letterpress: dark clothes, because ink finds its way", "check"], ["Ceramics: short nails, and a towel for your knees at the wheel", "check"]], "check"),
        k.text("Workshops are warm in spring and cold on January evenings until the stove catches up. Bring a layer.", { tone: "default" }),
      ],
    ),
    post(
      "post-type",
      { slug: "setting-your-first-line-of-type", title: "Setting your first line of type", description: "What happens in the first letterpress evening: the case, the stick and a line that reads backwards.", date: "2026-11-05", photo: "type-case.jpg" },
      (k) => [
        k.text(["The first letterpress evening is mostly about one short line. You pick each letter from the case, place it in a composing stick in your hand, and read it upside down and backwards.", "Nearly everyone gets an n and a u the wrong way round. That is what the first proof is for."], { tone: "default" }),
        k.heading("What you take home", { mark: false }),
        k.text("A small stack of cards with your own line on them, printed on the hand press. The type goes back into the case, letter by letter, before you leave.", { tone: "default" }),
        k.link("The letterpress course", "/courses#letterpress"),
      ],
    ),
  ];
}

function chrome(): SiteChrome {
  const menu = [
    { label: "Courses", href: "/courses" },
    { label: "Tutors", href: "/tutors" },
    { label: "Dates", href: "/dates" },
    { label: "Fees", href: "/fees" },
    { label: "Visit", href: "/visit" },
    { label: "News", href: "/blog" },
  ];
  return {
    header: {
      show: true,
      logo: { text: "Kiln Lane", imageSrc: "", imageAlt: "" },
      menu,
      cta: { label: APPLY[0], href: APPLY[1] },
      sticky: true,
      style: "background",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "Evening courses, Saturday tasters and a one-year bench programme in woodwork, letterpress and ceramics, in Ardenham.",
      columns: [
        { title: "Courses", links: [{ label: "All courses", href: "/courses" }, { label: "Dates", href: "/dates" }, { label: "Fees and funding", href: "/fees" }, { label: "Apply for a place", href: "/apply" }] },
        { title: "The school", links: [{ label: "Tutors", href: "/tutors" }, { label: "Visit", href: "/visit" }, { label: "News", href: "/blog" }] },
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
        k.linkedSection("apply-strip"),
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
        k.linkedSection("apply-strip"),
      ],
    },
    {
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("This page is not on the timetable", { level: "h1", display: true, mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped. The courses, the dates and the application form are all a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("See the courses", "/courses", "secondary"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const academyParts: StarterParts = {
  pages: () => [home(), courses(), tutors(), dates(), feesPage(), apply(), visit()],
  sections: () => [applyStrip()],
  posts,
  blog: { title: "News", intro: "Term dates, open evenings and notes from the three shops." },
  chrome,
  designs,
};
