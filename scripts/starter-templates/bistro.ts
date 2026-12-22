/**
 * Bistro (F134): a restaurant, Lamp Street, a made-up neighbourhood place with
 * a wood oven, made with the Hallmark skill (job "book", theme Spore, in the
 * owner's colour direction C "Lamp": warm near-black and one ochre). Young
 * Serif over Instrument Sans, pill buttons, 14px corners, public-domain
 * still-life paintings from the Art Institute of Chicago, each credited. The
 * opening is the widest painting across the screen with the headline and the
 * booking button under it, then this week's menu as rows with prices. Seven
 * pages (Home, Menu, Drinks, The kitchen, Private dining, Visit, Book) plus
 * the automatic Notes list and five posts. There is no payment and no live
 * booking in Crust: the Book form sends a request and says "not connected yet"
 * until the owner connects it. Every made-up word, name, price and picture is
 * marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, only, type Block, type Kit } from "./kit";
import type { StarterParts } from "./parts";

const NAME = "Lamp Street";
const EMAIL = "table@lampstreet.example";
const PHONE = "01632 960 716";
const ADDRESS = "14 Lamp Street, Brackenford, BK4 2LS";
const BOOK = ["Book a table", "/book"] as const;

/** The credit under each painting. The Bonvin is a drawing, so it says so. */
const CREDIT: Record<string, string> = {
  "laid-table.jpg": "Painting: Pieter Claesz, Still Life, about 1625. Art Institute of Chicago.",
  "kitchen-mushrooms.jpg": "Painting: Paolo Antonio Barbieri, Kitchen Still Life, about 1640.",
  "fish-and-pot.jpg": "Painting: Édouard Manet, Fish (Still Life), 1864.",
  "fruit-asparagus.jpg": "Painting: Louise Moillon, Still Life with a Basket of Fruit and a Bunch of Asparagus, 1630.",
  "white-tablecloth.jpg": "Painting: Jean Siméon Chardin, The White Tablecloth, about 1731.",
  "oysters-pewter.jpg": "Painting: Willem Claesz. Heda, Breakfast Still Life, 1647.",
  "table-corner.jpg": "Painting: Henri Fantin-Latour, Still Life: Corner of a Table, 1873.",
  "copper-pot.jpg": "Drawing: François Bonvin, Still Life with a Copper Pot and Ladle, 1879.",
};

const painting = (k: Kit, file: string) => k.image(file, CREDIT[file]!);

const HOURS = [
  ["Day", "Open"],
  ["Tuesday to Thursday", "Supper 17:30 to 22:00"],
  ["Friday and Saturday", "Lunch 12:00 to 14:30, supper 17:30 to 22:00"],
  ["Sunday and Monday", "Closed"],
];

const STARTERS = [
  ["Dish", "Price"],
  ["Bread from the oven, cultured butter. Vegetarian. Gluten, milk.", "£4"],
  ["Warm olives with orange peel. Vegan.", "£3.50"],
  ["Mushrooms on toast, thyme, brown butter. Vegetarian. Gluten, milk.", "£9"],
  ["Leeks roasted in the ash, anchovy dressing. Fish, mustard.", "£8"],
  ["Cured trout, pickled fennel. Fish, sulphites.", "£10"],
  ["Beetroot, goat's curd, walnuts. Vegetarian. Milk, nuts, sulphites.", "£8.50"],
];

const MAINS = [
  ["Dish", "Price"],
  ["Lamb shoulder with white beans, salsa verde. Fish, celery, mustard, sulphites.", "£21"],
  ["Whole fish from the oven, brown butter and capers. Fish, milk.", "£23"],
  ["Half a chicken, bread sauce, pan juices. Gluten, milk.", "£19"],
  ["Roast celeriac, lentils, green herb sauce. Vegan. Celery, mustard.", "£16"],
];

const SIDES = [
  ["Side", "Price"],
  ["Potatoes roasted in lamb fat. Not vegetarian.", "£5"],
  ["Winter greens, lemon and oil. Vegan.", "£5"],
];

const PUDDINGS = [
  ["Pudding", "Price"],
  ["Burnt honey tart, soured cream. Vegetarian. Gluten, milk, eggs.", "£8"],
  ["Baked apple, oat crumble. Vegan. Gluten.", "£7.50"],
  ["Dark chocolate pot, salt. Vegetarian. Milk, eggs.", "£7"],
  ["Three cheeses and oatcakes. Vegetarian. Milk, gluten.", "£9"],
];

const LUNCH = [
  ["Dish", "Price"],
  ["Soup of the day and bread. Vegan. Gluten, celery.", "£7"],
  ["Mushrooms on toast. Vegetarian. Gluten, milk.", "£9"],
  ["Lamb flatbread with pickles and yoghurt. Gluten, milk, sulphites.", "£12"],
  ["Squash and ricotta flatbread, sage. Vegetarian. Gluten, milk.", "£11"],
  ["Burnt honey tart. Vegetarian. Gluten, milk, eggs.", "£8"],
];

/** A menu table beside its heading, the heading on the left on wide screens. */
const course = (k: Kit, o: { title: string; note: string; rows: string[][]; caption: string; style: "background" | "surface"; anchor?: string; extra?: Block[] }) =>
  k.section(o.style, [
    k.columns([
      [k.heading(o.title, { mark: false }), k.text(o.note, { tone: "muted" }), ...(o.extra ?? [])],
      [k.table(o.caption, o.rows, { look: "lines" })],
    ], { widths: "one-two", gap: "xl" }),
  ], { paddingY: "xl", ...(o.anchor ? { anchor: o.anchor } : {}) });

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: `${NAME} is a neighbourhood restaurant in Brackenford with a wood oven. Supper Tuesday to Saturday, lunch Friday and Saturday.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [only(k.image("laid-table-phone.jpg", CREDIT["laid-table.jpg"]!, "wide"), ["tablet", "desktop"]), only(painting(k, "laid-table.jpg"), ["phone"])], { width: "full", paddingY: "xs" }),
        k.section("background", [
          k.columns([
            [k.h1("Supper by the oven", { mark: true, display: false })],
            [k.text("Tuesday to Saturday at 14 Lamp Street.", { tone: "default" }), k.button(BOOK[0], BOOK[1])],
          ], { widths: "two-one", gap: "xl", valign: "middle" }),
        ], { paddingY: "xs" }),
        k.section("surface", [
          k.columns([
            [k.heading("This week's supper", { mark: false }), k.text("Kitchen open from 17:30, last orders 21:15.", { tone: "muted" }), k.link("Full menu, with allergens", "/menu")],
            [k.table("On the menu this week", [
              ["Dish", "Price"],
              ["Bread from the oven, cultured butter", "£4"],
              ["Mushrooms on toast", "£9"],
              ["Leeks roasted in the ash", "£8"],
              ["Lamb shoulder with white beans", "£21"],
              ["Roast celeriac and lentils", "£16"],
              ["Burnt honey tart", "£8"],
            ], { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [painting(k, "copper-pot.jpg")],
            [k.heading("One oven does most of it", { mark: false }), k.text("We light it at nine. Bread goes in while it is fierce, lamb while it cools, and supper is cooked against the coals.", { tone: "default" }), k.link("How the kitchen works", "/kitchen")],
          ], { widths: "equal", gap: "xl", valign: "middle" }),
        ], { paddingY: "xl" }),
        k.section("dark", [
          k.columns([
            [k.heading("When we're open", { mark: false }), k.text(["Six stools at the counter are kept for people who walk in.", "For a table, book ahead."], { tone: "default" }), k.link("Getting here and access", "/visit")],
            [k.table("Opening hours", HOURS, { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("A back room for up to 18", { mark: false }), k.text("One long table and one set menu from the oven.", { tone: "default" }), k.stats([["£42", "a head at supper"], ["£30", "a head at lunch"]], { look: "lines", size: "md" }), k.button("See private dining", "/private-dining", "secondary")],
            [painting(k, "white-tablecloth.jpg")],
          ], { widths: "equal", gap: "xl", valign: "middle", phoneOrder: "reverse" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Before you come", { mark: false })],
            [k.accordion([
              ["Is there food without meat?", "Yes. Every course has vegetarian dishes, and the menu says which are vegan."],
              ["Can you cook around an allergy?", "Tell us when you book. One small kitchen handles every allergen named on the menu, so we cannot promise there are no traces."],
              ["Can we bring children?", "Yes, at lunch and supper. We have highchairs and smaller plates."],
            ])],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.raw("LatestPosts", { heading: "Notes from the kitchen", headingLevel: "h2", count: 3, cover: "yes", linkLabel: "" }),
        k.section("background", [k.text("Paintings above: Paolo Antonio Barbieri, Louise Moillon and Édouard Manet, credited in full on each note.", { tone: "muted" }), k.link("All the notes", "/blog")], { paddingY: "sm" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function menu(): Page {
  const k = kit("menu");
  return {
    path: "/menu",
    title: "Menu",
    description: `The supper, lunch and pudding menus at ${NAME}, with prices, vegetarian and vegan dishes and allergens written out.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("The menu", { mark: false }),
          k.columns([
            [k.text("It moves with what arrives, so a dish may change between your booking and your visit. Every dish says what it contains.", { tone: "default" }), k.button(BOOK[0], BOOK[1])],
            [k.text(["Vegetarian means no meat or fish. Vegan means nothing from an animal.", "The words after a dish are the allergens in it: gluten, milk, eggs, fish, nuts, celery, mustard or sulphites.", "All of these are used in one small kitchen. If you have an allergy, tell us when you book and again at the table."], { tone: "muted" })],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "lg" }),
        course(k, { title: "Supper", note: "Tuesday to Saturday, 17:30 to 22:00. Last orders 21:15.", caption: "To start", rows: STARTERS, style: "surface", anchor: "supper" }),
        k.section("background", [
          k.columns([
            [painting(k, "kitchen-mushrooms.jpg")],
            [k.table("Main dishes", MAINS, { look: "lines" }), k.spacer("sm"), k.table("On the side", SIDES, { look: "lines" })],
          ], { widths: "equal", gap: "xl", valign: "middle", phoneOrder: "reverse" }),
        ], { paddingY: "xl" }),
        course(k, { title: "Puddings", note: "At supper, and at lunch while they last.", caption: "Sweet things and cheese", rows: PUDDINGS, style: "surface", anchor: "puddings" }),
        k.section("background", [
          k.columns([
            [k.heading("Lunch", { mark: false }), k.text("Friday and Saturday, 12:00 to 14:30. Last orders 14:00.", { tone: "muted" }), painting(k, "fruit-asparagus.jpg")],
            [k.table("Lunch plates", LUNCH, { look: "lines" })],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl", anchor: "lunch" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function drinks(): Page {
  const k = kit("drinks");
  return {
    path: "/drinks",
    title: "Drinks",
    description: `Wine by the glass and bottle, cider, beer and soft drinks at ${NAME}.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [painting(k, "oysters-pewter.jpg")],
            [k.h1("Drinks", { mark: false }), k.text("A short list, mostly from small family growers. Every wine on it can be had by the glass.", { tone: "default" }), k.button(BOOK[0], BOOK[1])],
          ], { widths: "equal", gap: "xl", valign: "bottom", phoneOrder: "reverse" }),
        ], { paddingY: "lg" }),
        course(k, {
          title: "Wine",
          note: "Glasses are 175 ml. We pour 125 ml if you ask.",
          caption: "By the glass and bottle",
          style: "surface",
          rows: [
            ["Wine", "Glass", "Bottle"],
            ["House white, Gascony", "£6.50", "£26"],
            ["Picpoul, Languedoc", "£8", "£32"],
            ["Orange, Slovenia", "£9", "£36"],
            ["House red, Gascony", "£6.50", "£26"],
            ["Gamay, Beaujolais", "£8.50", "£34"],
            ["Barbera, Piedmont", "£9.50", "£38"],
            ["Sparkling, England", "£11", "£48"],
          ],
        }),
        k.section("background", [
          k.columns([
            [k.table("Cider and beer", [["Drink", "Price"], ["Dry cider, 330 ml", "£5"], ["Pale ale, 330 ml", "£5.50"], ["Lager, half pint", "£3.50"], ["Lager, pint", "£6"]], { look: "lines" })],
            [k.table("Without alcohol", [["Drink", "Price"], ["Apple juice from the press", "£3.50"], ["Ginger and lemon, cold or hot", "£4"], ["Filter coffee or a pot of tea", "£3"]], { look: "lines" }), k.text("Tap water is free.", { tone: "muted" })],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("At the counter", { mark: false })],
            [k.text("Six stools are kept for walk-ins. Come in for a glass and a plate of bread and olives, with no booking, whenever we are open.", { tone: "default" }), k.link("Opening hours", "/visit")],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "lg" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function kitchen(): Page {
  const k = kit("kitchen");
  return {
    path: "/kitchen",
    title: "The kitchen",
    description: `How ${NAME} cooks: one wood oven, lit at nine, bread and lamb before supper, and who does what.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [k.h1("The kitchen", { mark: false }), k.text("A small room behind the counter with one wood oven, two benches and a door to the yard. Most of what you eat has been near the fire.", { tone: "default" }), k.button(BOOK[0], BOOK[1])],
            [painting(k, "copper-pot.jpg")],
          ], { widths: "equal", gap: "xl", valign: "middle" }),
        ], { paddingY: "lg" }),
        k.section("surface", [
          k.columns([
            [k.heading("A day with the oven", { mark: false }), k.text("The same order every day we open. The fire sets the pace, so bread comes first.", { tone: "muted" })],
            [k.table("From lighting to the last log", [
              ["Time", "What happens"],
              ["09:00", "The fire is lit"],
              ["10:30", "Bread goes in on the hot floor"],
              ["11:30", "Lamb shoulders go in, lids on"],
              ["12:00", "Lunch, Friday and Saturday"],
              ["17:00", "Lamb comes out; the fire is built up"],
              ["17:30", "Supper"],
              ["22:00", "Fire left to die; beans in the embers overnight"],
            ], { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [painting(k, "fish-and-pot.jpg")],
            [k.heading("What comes in", { mark: false }), k.text(["Fish arrives from the coast on the days we open, and the dish is whatever was good that morning.", "Vegetables come from Rookery Farm, eight miles out. Lamb comes whole shoulders at a time from a butcher two streets away, and the bread flour from a mill that stone-grinds it.", "When something runs out it is off the menu until it returns."], { tone: "default" })],
          ], { widths: "equal", gap: "xl", valign: "middle" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Who is in the room", { mark: false }),
          k.spacer("xs"),
          k.columns([
            [k.heading("Jo Penrose", { level: "h3", mark: true }), k.text("Cooks. Lights the oven, bakes the bread and writes each day's menu after seeing what has come in.", { tone: "default" })],
            [k.heading("Sami Adeyemi", { level: "h3", mark: true }), k.text("Runs the dining room and chooses the wine. Ask Sami what to drink with the lamb.", { tone: "default" })],
          ], { gap: "xl", widths: "equal", dividers: true }),
        ], { paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function privateDining(): Page {
  const k = kit("private");
  return {
    path: "/private-dining",
    title: "Private dining",
    description: `The back room at ${NAME} for 9 to 18 people: set menus at £42 and £30 a head, deposit and how to ask for a date.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("The back room", { mark: false }),
          k.text("One long table behind the dining room, for 9 to 18 people, with its own door. Tuesday to Saturday for supper, Friday and Saturday for lunch.", { tone: "default" }),
          k.stats([["18", "most guests"], ["£42", "a head, supper"], ["£30", "a head, lunch"]], { look: "lines", size: "md" }),
          k.button("Ask about the back room", "/book"),
        ], { paddingY: "lg" }),
        k.section("background", [painting(k, "table-corner.jpg")], { width: "narrow", paddingY: "sm" }),
        k.section("surface", [
          k.columns([
            [k.heading("What the table eats", { mark: false }), k.text("One menu for everyone. The leeks have anchovy and the potatoes lamb fat, so tell us about vegetarian guests and allergies. We will cook for them separately.", { tone: "muted" })],
            [k.table("Set supper, £42 a head", [["Course", "Dishes"], ["To start", "Bread and olives"], ["Then", "Mushrooms on toast and leeks in the ash, to share"], ["Main", "Lamb shoulder with white beans, or roast celeriac"], ["With it", "Potatoes and winter greens"], ["Pudding", "Burnt honey tart"]], { look: "lines" }),
             k.spacer("sm"),
             k.table("Set lunch, £30 a head", [["Course", "Dishes"], ["To start", "Olives, then soup and bread"], ["Main", "Lamb or squash flatbread"], ["Pudding", "Burnt honey tart"]], { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Holding your date", { mark: false }), k.steps(["Send the date, lunch or supper, and how many.", "We reply by the end of the next day we are open.", "We send an invoice for £10 a head. That holds the room.", "The deposit comes off your bill on the day."]), k.text("Tell us at least 7 days ahead and the deposit comes back in full. Nothing is paid on this website.", { tone: "muted" })],
            [painting(k, "white-tablecloth.jpg")],
          ], { widths: "equal", gap: "xl", valign: "top" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Questions about the room", { mark: false })],
            [k.accordion([
              ["Is it level?", "Yes. There are no steps from the pavement to the back room, and the accessible toilet is on the way."],
              ["Can we bring our own wine?", "Yes, at £12 a bottle for opening it. Tell us when you book."],
              ["Can we bring a cake?", "Yes. We can keep it cold and serve it after the meal at no charge."],
              ["What about fewer than 9?", "Tables for up to 8 are in the main room. Book them on the same form."],
            ])],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function visit(): Page {
  const k = kit("visit");
  return {
    path: "/visit",
    title: "Visit",
    description: `${NAME} is at ${ADDRESS}. Opening hours, how to get here and access.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [k.h1("Visit", { mark: false }), k.text([ADDRESS, `Telephone ${PHONE}. We answer from 10:00 on the days we open.`], { tone: "default" }), k.button(BOOK[0], BOOK[1])],
            [k.table("Opening hours", HOURS, { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Getting here", { mark: false }),
          k.spacer("xs"),
          k.columns([
            [k.heading("On foot and by train", { level: "h3", mark: false }), k.text("From Brackenford station, walk up Bridge Road and turn left at the clock. Lamp Street is the second on the right, about 12 minutes in all.", { tone: "default" })],
            [k.heading("By bus or bike", { level: "h3", mark: false }), k.text("Bus 12 stops at the bottom of Lamp Street. There is a rail for bikes outside our window.", { tone: "default" })],
            [k.heading("By car", { level: "h3", mark: false }), k.text("Tanyard car park is three minutes away. It is free after 18:00 and pay and display at lunch.", { tone: "default" })],
          ], { gap: "xl", dividers: true }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Access", { mark: false })],
            [k.iconList(["No step from the pavement to the dining room or the back room", "An accessible toilet on the same floor", "Tables are standard height; the counter stools are high", "Assistance dogs are welcome", "Menus can be read aloud, or printed large if you ask when booking"], "check")],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Walking in", { mark: false })],
            [k.text("Six counter stools are kept for people without a booking. Tables go to bookings first, so ring if you would like one that evening.", { tone: "default" }), k.link(`Ring ${PHONE}`, `tel:${PHONE.replace(/\s/g, "")}`)],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "lg" }),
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
    description: `Ask for a table for up to 8, or the back room for 9 to 18, at ${NAME}.`,
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Book a table", { mark: false }),
          k.text("Tables for up to 8, or the back room for 9 to 18. We confirm every booking by email.", { tone: "default" }),
        ], { paddingY: "lg" }),
        k.section("surface", [
          k.columns([
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "Allergies, access needs or anything else (or write none)",
                fields: [
                  { label: "Date you would like", kind: "text", required: "yes" },
                  { label: "Lunch or supper, and time", kind: "text", required: "yes" },
                  { label: "How many people", kind: "text", required: "yes" },
                  { label: "Phone", kind: "tel", required: "no" },
                ],
                submitLabel: "Send my booking request",
                successMessage: "Thank you. We have your request and will confirm it by email by the end of the next day we are open.",
              }),
            ],
            [
              k.heading("Times you can ask for", { mark: false }),
              k.table("Last tables", [["Service", "Last table"], ["Supper, Tuesday to Saturday", "21:00"], ["Lunch, Friday and Saturday", "13:45"]], { look: "lines" }),
              k.spacer("sm"),
              k.heading("After you send it", { mark: false }),
              k.steps(["We check the book by hand.", "We email to confirm, or to offer the nearest time.", "Your table is held for 15 minutes after the time."]),
              k.text(`Booking for today? Ring ${PHONE}.`, { tone: "default" }),
              k.link(`Email ${EMAIL}`, `mailto:${EMAIL}`),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Before you send it", { mark: false })],
            [k.accordion([
              ["Do you take a deposit?", "Not for tables of up to 8. The back room is held with £10 a head, sent as an invoice."],
              ["Can we bring children?", "Yes, at lunch and supper. We have highchairs, and smaller plates from the menu."],
              ["What if our plans change?", "Ring or email as early as you can so the table can go to someone else."],
            ])],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
      ],
    },
  };
}

function bookStrip() {
  const k = kit("strip");
  return {
    id: "book-strip",
    name: "Booking strip",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("Come and eat", { display: true, mark: false })],
          [k.text("Tables for up to 8 on the form. The back room takes 9 to 18.", { tone: "default" }), k.button(BOOK[0], BOOK[1])],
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
      puck: { root: { props: {} }, content: [k.section("background", [...body(k), k.divider("line"), k.text(`Cover. ${CREDIT[photo]}`, { tone: "muted" })], { width: "narrow", paddingY: "md" })] },
    };
  };
  return [
    post(
      "post-mushrooms",
      { slug: "mushrooms-on-toast", title: "Mushrooms on toast, and why it stays on", description: "The one dish that never leaves the menu: what goes in, and how we cook it.", date: "2026-12-15", photo: "kitchen-mushrooms.jpg" },
      (k) => [
        k.text(["We have tried to take it off twice, and both times someone asked for it by the second evening. It costs £9 and it is on at lunch and at supper.", "The mushrooms are whatever the grower brings: usually chestnut and oyster, now and then something wild. They go into a heavy pan at the mouth of the oven with no salt until they have coloured. Salt early and they sit in their own water."], { tone: "default" }),
        k.heading("At home, without a wood oven", { mark: false }),
        k.steps(["Use the widest pan you own, very hot, and cook in two batches.", "Leave them alone for three minutes before the first stir.", "Add butter and thyme only once they are brown.", "Finish with a squeeze of lemon and pile on toast rubbed with garlic."]),
        k.text("Vegetarian as we serve it. It contains gluten and milk.", { tone: "muted" }),
        k.link("See the menu", "/menu"),
      ],
    ),
    post(
      "post-asparagus",
      { slug: "what-we-are-waiting-for", title: "What we are waiting for", description: "Winter means leeks, celeriac and apples. Asparagus comes back in late April.", date: "2026-12-01", photo: "fruit-asparagus.jpg" },
      (k) => [
        k.text(["December and January are roots, leeks and stored apples. That is why the leeks go into the ash and the celeriac sits in the oven for two hours.", "We do not buy asparagus from the other side of the world to fill the gap. It comes back when Rookery Farm cuts its first bundles, usually at the end of April."], { tone: "default" }),
        k.heading("What is coming", { mark: false }),
        k.table("When things usually arrive", [["Month", "What we start cooking"], ["April", "Asparagus, wild garlic"], ["June", "Peas, broad beans, cherries"], ["August", "Plums, tomatoes"], ["October", "Squash, apples"]], { look: "lines" }),
        k.text("Weather moves these by a week or two either way, and the menu follows.", { tone: "default" }),
      ],
    ),
    post(
      "post-fish",
      { slug: "why-the-fish-has-no-name", title: "Why the fish has no name on the menu", description: "It reads “whole fish from the oven” because we don't know which until the morning.", date: "2026-11-20", photo: "fish-and-pot.jpg" },
      (k) => [
        k.text(["Our menu says whole fish from the oven and gives a price, £23. That is because we find out what it is when the box arrives, mid-morning on the days we open.", "It might be bream, gurnard or a small sea bass. We ask for what is plentiful and was landed close to us, and take what comes."], { tone: "default" }),
        k.heading("How it is cooked", { mark: false }),
        k.iconList(["Salted an hour before it goes in", "Roasted on a hot pan, close to the fire", "Brown butter and capers poured over at the table"], "check"),
        k.text("It comes whole, on the bone. If you would like it filleted, ask, and we will do it in the kitchen.", { tone: "default" }),
      ],
    ),
    post(
      "post-wine",
      { slug: "how-we-choose-the-house-wine", title: "How we choose the house wine", description: "Why the house white and red come from one grower and cost £6.50 a glass.", date: "2026-11-10", photo: "oysters-pewter.jpg" },
      (k) => [
        k.text(["A house wine is the one most people drink, so it gets the most attention. Ours is a white and a red from one family grower in Gascony, £6.50 a glass and £26 a bottle.", "We taste them with the food they will meet: the white with bread and cured trout, the red with lamb and beans. If either tastes thin beside the lamb, it goes."], { tone: "default" }),
        k.heading("If you are not sure", { mark: false }),
        k.text("Ask for a taste before you order a glass. Nothing on the list is so rare that we mind opening it.", { tone: "default" }),
        k.link("The drinks list", "/drinks"),
      ],
    ),
    post(
      "post-room",
      { slug: "booking-the-back-room", title: "Booking the back room: what to decide first", description: "Four things to know before you ask for the back room, and how the deposit works.", date: "2026-10-30", photo: "table-corner.jpg" },
      (k) => [
        k.text(["The back room takes 9 to 18 people at one long table. A short message with four things in it saves everyone a week of emails."], { tone: "default" }),
        k.steps(["The date, and a second one in case the first has gone.", "Lunch (Friday or Saturday) or supper (Tuesday to Saturday).", "How many, as near as you can tell.", "Anything a guest cannot eat."]),
        k.text("Supper is a set menu at £42 a head and lunch is £30. We send an invoice for a deposit of £10 a head, and it comes off the bill on the day.", { tone: "default" }),
        k.button("Ask about the back room", "/book"),
      ],
    ),
  ];
}

function chrome(): SiteChrome {
  const items = [
    { label: "Menu", href: "/menu" },
    { label: "Drinks", href: "/drinks" },
    { label: "The kitchen", href: "/kitchen" },
    { label: "Private dining", href: "/private-dining" },
    { label: "Visit", href: "/visit" },
  ];
  return {
    header: {
      show: true,
      logo: { text: NAME, imageSrc: "", imageAlt: "" },
      menu: items,
      cta: { label: BOOK[0], href: BOOK[1] },
      sticky: true,
      style: "background",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: `${ADDRESS}. Supper Tuesday to Saturday, lunch Friday and Saturday. Pictures: public-domain works from the Art Institute of Chicago.`,
      columns: [
        { title: "Eat", links: [{ label: "Menu", href: "/menu" }, { label: "Drinks", href: "/drinks" }, { label: "Private dining", href: "/private-dining" }, { label: "Book a table", href: "/book" }] },
        { title: "The place", links: [{ label: "The kitchen", href: "/kitchen" }, { label: "Visit", href: "/visit" }, { label: "Notes", href: "/blog" }] },
        { title: "Contact", links: [{ label: PHONE, href: `tel:${PHONE.replace(/\s/g, "")}` }, { label: EMAIL, href: `mailto:${EMAIL}` }] },
      ],
      copyright: "© {year} {name}",
      style: "background",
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
        k.linkedSection("book-strip"),
      ],
    },
    {
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("We can't find that page", { level: "h1", display: true, mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped. The menu, the opening hours and the booking form are all a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("See the menu", "/menu", "secondary"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const bistroParts: StarterParts = {
  pages: () => [home(), menu(), drinks(), kitchen(), privateDining(), visit(), book()],
  sections: () => [bookStrip()],
  posts,
  blog: { title: "Notes", intro: "From the kitchen and the room. The pictures are old paintings, credited at the end of each note." },
  chrome,
  designs,
};
