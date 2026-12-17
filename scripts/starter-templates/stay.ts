/**
 * Stay (F131): a small guesthouse in the hills, Wren Hollow, made with the
 * Hallmark skill (job "book", theme Hedgerow): a leaf-green ground, cream ink,
 * one chartreuse, square flat cards and pill buttons, Prata over Manrope. The
 * opening is Direction B "Framed" (F123): a headline and three hard facts on a
 * plain ground, one photo in a tall frame beside them. Seven pages (Home,
 * Rooms, Breakfast, The area, Your stay, About, Book) plus the automatic posts
 * list and five posts. Booking is an enquiry form (the form block says "not
 * connected yet" until the owner connects it); there is no live calendar.
 * Every made-up word, name, price and photo is marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "stay@wrenhollow.example";
const PHONE = "01484 555 0172";
const ADDRESS = "Wren Hollow, Combe Lane, Thornley, HD9 0XX";

const roomFacts = [
  ["Room", "Sleeps", "Beds", "Bathroom", "Per night"],
  ["The Loft", "2", "One king bed", "Ensuite shower", "£118"],
  ["Orchard Room", "2", "King or two singles", "Ensuite, step-free shower", "£104"],
  ["Brook Room", "2", "One double bed", "Private bathroom across the landing", "£96"],
  ["The Long Room", "4", "One double, two singles", "Ensuite bath and shower", "£152"],
];

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Wren Hollow is a four-room guesthouse in the hills above Thornley. Quiet rooms, breakfast at one long table, and walks from the gate.",
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "",
          title: "Four quiet rooms in the hills, and breakfast at one long table.",
          line: "Wren Hollow is a small stone guesthouse above Thornley. Walk out of the gate in the morning, come back to a hot bath and a fire.",
          buttons: [["Ask about a date", "/book"], ["See the rooms", "/rooms"]],
          facts: [["4", "rooms, sleeping two to four"], ["8:00", "breakfast, every morning"], ["From £96", "a night, breakfast included"]],
          photo: "hills-tall.jpg",
        }),
        k.section("background", [
          k.heading("The rooms", { mark: false }),
          k.text("Each room is on its own floor of the house, with a window that opens onto the hill. Beds are made with linen, and every room has a kettle and a shelf of local walking guides.", { tone: "default" }),
          k.spacer("xs"),
          k.largeAndTwo([
            { title: "The Loft", line: "Under the roof, a king bed and a deep window seat. Sleeps two.", photo: "room-loft.jpg", link: ["See The Loft", "/rooms"] },
            { title: "Orchard Room", line: "On the ground floor, with a step-free shower. Sleeps two.", photo: "room-orchard.jpg", link: ["See the Orchard Room", "/rooms"] },
            { title: "The Long Room", line: "A double and two singles, for a family or three friends. Sleeps four.", photo: "room-long.jpg", link: ["See The Long Room", "/rooms"] },
          ]),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("breakfast-plate.jpg", "", "wide")],
            [
              k.heading("Breakfast is the reason people come back.", { display: true, mark: false }),
              k.text("Eggs from the farm down the lane, bread baked in town on the morning, and jam made from the garden's plums and blackcurrants. Cooked to order, served at the long table from eight.", { tone: "default" }),
              k.link("What's on the table", "/breakfast"),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("From the gate, on foot", { mark: false }),
          k.text("Three walks start at the front door, so the car can stay where it is. A map is in every room, with the stiles marked.", { tone: "default" }),
          k.spacer("xs"),
          k.stats([["1.5 miles", "to the reservoir and back"], ["4 miles", "round the old quarry road"], ["9 miles", "over the moor to the next village"], ["25 min", "walk to the pub in Thornley"]], { look: "lines", size: "lg", colour: "primary" }),
          k.spacer("xs"),
          k.link("All the walks and places", "/the-area"),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("A house for every season", { mark: false }), k.text("The hill changes its mind four times a year, and so does the house. Choose a tab to see what the weeks around each season look like.", { tone: "default" })],
            [
              k.tabs([
                ["Spring", "Lambs in the top field, wild garlic along the brook, and the fire still lit in the evenings. Rooms are quieter than in summer."],
                ["Summer", "Long light until ten, breakfast outside on the terrace, and swimming at the reservoir's shallow end. Book early for August."],
                ["Autumn", "Windfall apples, blackberries on the lane and the moor turning rust. The best walking weather of the year."],
                ["Winter", "Frost on the wall, soup after a short walk, and a bed with a hot water bottle. We keep two rooms open from December to February."],
              ], "underline"),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.raw("LatestPosts", { heading: "From the house journal", headingLevel: "h2", count: 3, cover: "yes", linkLabel: "All posts" }),
        k.section("surface", [
          k.columns([
            [k.heading("Booking, in four steps", { mark: false }), k.button("Ask about a date", "/book")],
            [k.steps(["Tell us the dates, how many of you, and any room you like the sound of.", "We reply within a day with what is free and the price.", "A 25% deposit holds the room. The rest is paid when you arrive.", "We send directions, and the key code, a week before."])],
          ], { widths: "one-two", gap: "xl", valign: "middle" }),
        ], { paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function rooms(): Page {
  const k = kit("rooms");
  const room = (o: { name: string; line: string; facts: [string, string][]; photo: string; flip?: boolean }) => {
    const text = [
      k.heading(o.name, { mark: false }),
      k.text(o.line, { tone: "default" }),
      k.table(`${o.name}: the details`, o.facts.map((f) => [...f]), { headers: "none" }),
      k.button("Ask about this room", "/book", "secondary"),
    ];
    const photo = [k.image(o.photo, "", "wide")];
    return k.section("background", [k.columns(o.flip ? [text, photo] : [photo, text], { widths: "equal", valign: "middle", gap: "xl" })], { paddingY: "lg" });
  };
  return {
    path: "/rooms",
    title: "Rooms",
    description: "The four rooms at Wren Hollow: sleeping two to four, with beds, bathrooms and prices for each.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Four rooms, each with its own view of the hill", { mark: false }),
              k.text("Every room has linen sheets, a kettle, a reading lamp you can reach from bed and a window that opens. Prices are per room per night, with breakfast for everyone.", { tone: "default" }),
              k.button("Ask about a date", "/book"),
            ],
            [k.image("room-loft.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        room({ name: "The Loft", line: "Up the back stairs, under the old rafters. A king bed, a window seat that looks up the valley, and a shower with a slate floor.", photo: "room-loft.jpg", facts: [["Sleeps", "2"], ["Beds", "One king bed"], ["Bathroom", "Ensuite shower"], ["Per night", "£118, breakfast included"]] }),
        room({ name: "Orchard Room", line: "On the ground floor, opening onto the garden. The bed can be a king or two singles, and the shower has no step. Dogs are welcome here.", photo: "room-orchard.jpg", flip: true, facts: [["Sleeps", "2"], ["Beds", "King or two singles"], ["Bathroom", "Ensuite, step-free shower"], ["Per night", "£104, breakfast included"]] }),
        room({ name: "Brook Room", line: "The smallest room, and the quietest: you can hear the brook through the open window. The bathroom is private, across the landing.", photo: "room-brook.jpg", facts: [["Sleeps", "2"], ["Beds", "One double bed"], ["Bathroom", "Private, across the landing"], ["Per night", "£96, breakfast included"]] }),
        room({ name: "The Long Room", line: "Runs the length of the house, with a double bed at one end and two single beds at the other. Good for a family with older children, or three friends.", photo: "room-long.jpg", flip: true, facts: [["Sleeps", "4"], ["Beds", "One double, two singles"], ["Bathroom", "Ensuite bath and shower"], ["Per night", "£152, breakfast included"]] }),
        k.section("surface", [
          k.heading("All four, side by side", { mark: false }),
          k.spacer("xs"),
          k.table("The rooms and their prices", roomFacts, { headers: "top" }),
          k.text("Stays of three nights or more take 10% off. Winter prices, from December to February, are £10 lower a night.", { tone: "default" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("In every room", { mark: false }),
              k.iconList(["Linen sheets and wool blankets", "A kettle, loose tea, coffee and a jug of fresh milk", "Soft towels and a hairdryer", "Fast wifi, and a paper map of the walks", "A hot water bottle in winter"], "check"),
            ],
            [
              k.heading("Small extras", { mark: false }),
              k.table("Extras and what they cost", [["Extra", "Cost"], ["A well-behaved dog, Orchard Room only", "£12 a stay"], ["A cot, with bedding", "Free"], ["An extra single bed in The Long Room", "£25 a night"], ["A packed lunch for the hill", "£9 each"]], { look: "lines" }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function breakfast(): Page {
  const k = kit("breakfast");
  return {
    path: "/breakfast",
    title: "Breakfast",
    description: "Breakfast at Wren Hollow: eggs from the next farm, bread from town, jam from the garden. Served at the long table from eight.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Breakfast at the long table", { mark: false }),
              k.text("Eight to half past nine, every morning. We cook to order, so tell us the night before if you'd like to eat early for a long walk.", { tone: "default" }),
              k.text("Breakfast is included with every room.", { tone: "default" }),
            ],
            [k.image("breakfast-plate.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("On the table", { mark: false }),
          k.spacer("xs"),
          k.table("What is served and where it comes from", [
            ["Dish", "Where it comes from"],
            ["Eggs, any way you like", "Hens at Home Farm, a mile down the lane"],
            ["Bacon and sausages", "A butcher in Thornley"],
            ["Bread and toast", "Baked in town and brought up each morning"],
            ["Porridge with a spoon of jam", "Rolled oats, and our own plum or blackcurrant jam"],
            ["Fruit and yoghurt", "Whatever the garden has, with local yoghurt"],
            ["Tea, coffee and juice", "A pot of tea for the table, and filter coffee"],
          ], { look: "lines" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Choose how you start", { mark: false }), k.text("Most mornings you can pick from three plates. Open a tab for the details.", { tone: "default" })],
            [
              k.tabs([
                ["Cooked", "Eggs on toast, or the house breakfast with bacon, sausage, tomato and mushrooms. A vegetarian plate swaps the meat for halloumi and beans."],
                ["Light", "Porridge, or yoghurt with fruit and a spoon of jam, with toast and tea. A gentler start before a short walk."],
                ["Special diets", "Gluten-free bread, oat or soy milk and vegan plates are all kept in the kitchen. Tell us in the form when you book, and we'll have it ready."],
              ], "pills"),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("jam-jars.jpg", "", "wide")],
            [
              k.heading("Jam from the garden", { mark: false }),
              k.text("Each August we stand over the big pan for a weekend and make about sixty jars from the garden's plums and blackcurrants. A jar goes on every table, and you can take one home for £5.", { tone: "default" }),
              k.link("Read the plum and ginger recipe", "/blog/plum-and-ginger-jam"),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Dinner and the rest of the day", { mark: false }),
          k.text("We don't serve dinner. The pub in Thornley is a 25 minute walk down the lane, and we'll book you a table when you ask. If you'd like a picnic for the hill, tell us the night before and we'll pack it for £9.", { tone: "default" }),
          k.button("Plan a walk", "/the-area", "arrow"),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function area(): Page {
  const k = kit("area");
  return {
    path: "/the-area",
    title: "The area",
    description: "Walks, places and distances around Wren Hollow: the reservoir, the moor, the market town and how to get there without a car.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Out of the gate and onto the hill", { mark: false }),
              k.text("The house stands at the top of Combe Lane, where the tarmac turns to stone. Everything below starts from the front door.", { tone: "default" }),
            ],
            [k.image("moor-wall.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Three walks from the door", { mark: false }),
          k.spacer("xs"),
          k.table("Walks that start at the gate", [
            ["Walk", "Distance", "Time", "Ground"],
            ["The reservoir", "1.5 miles there and back", "45 minutes", "Gentle, a stile and a gate"],
            ["The quarry road", "4 miles round", "2 hours", "Stone track, one steady climb"],
            ["Over the moor", "9 miles, one way", "4 to 5 hours", "Open hill, boots, and a map"],
          ], { look: "lines" }),
          k.text("The long walk ends at the next village, where there's a bus back at 4:15 and 6:15. Ask at breakfast and we'll check the day's timetable.", { tone: "default" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Places worth the trip", { mark: false }),
          k.spacer("xs"),
          k.grid([
            { title: "Thornley", text: "A market town 1.2 miles down the hill, with a butcher, a bakery, a bookshop and two pubs. Market on Thursdays.", photo: "orchard-path.jpg" },
            { title: "The reservoir", text: "A mile and a half from the house. A flat path round the edge and a shallow end for swimming in summer.", photo: "moor-trees.jpg" },
            { title: "The old quarry", text: "A sheltered spot with a view over three valleys, and a bench. Good for a picnic when the wind is up.", photo: "gate-path.jpg" },
          ], { columns: "3", background: "surface" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [
              k.heading("Getting here without a car", { mark: false }),
              k.steps(["Take the train to Thornley station. Trains run hourly from the city.", "Catch the 14 bus up the hill, or take a taxi: it's about £8.", "Or walk the lane. It takes 25 minutes and the bags can go ahead by taxi.", "We'll collect you from the bus stop if you ring ahead."]),
            ],
            [
              k.heading("If it rains", { mark: false }),
              k.iconList(["The bookshop in Thornley has a fire and a sofa", "The old chapel, now an arts centre, opens Wednesday to Saturday", "The pool at the leisure centre is 10 minutes by car", "Or stay in: the sitting room has a stove, a shelf of games and a very good armchair"], "check"),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("More walks in the journal", { mark: false }),
          k.raw("LatestPosts", { heading: "", headingLevel: "h3", count: 2, cover: "yes", linkLabel: "All posts" }),
        ], { paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function yourStay(): Page {
  const k = kit("stay");
  return {
    path: "/your-stay",
    title: "Your stay",
    description: "Arrival and check-in times, house rules, access and answers to common questions about staying at Wren Hollow.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("What to know before you arrive", { mark: false }),
              k.text("A short guide to the day you arrive and the day you leave, so nothing surprises you on the doorstep.", { tone: "default" }),
            ],
            [
              k.table("Times at a glance", [["Check in", "3:00 pm to 7:00 pm"], ["Breakfast", "8:00 am to 9:30 am"], ["Check out", "by 10:30 am"], ["Quiet hours", "from 10:00 pm"]], { headers: "none" }),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [
              k.heading("Arriving", { mark: false }),
              k.steps(["Come any time from three. If you'll be after seven, tell us and we'll wait up.", "There's parking for four cars in the yard, free for guests.", "Ring the bell by the green door. We'll show you the room and the kettle.", "Your breakfast time is set the first evening, over a cup of tea."]),
            ],
            [
              k.heading("House rules", { mark: false }),
              k.iconList(["No smoking or vaping, in the house or on the terrace", "Quiet from ten at night, because the walls are old", "Boots off at the back door, with a rack and a hose", "Dogs in the Orchard Room only, and never on the beds", "Please close the gate to the top field behind you"], "check"),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Access and accessibility", { mark: false })],
            [
              k.text("The Orchard Room is on the ground floor, with a bed at knee height and a shower with no step. There are two shallow steps at the front door; the back door, through the yard, has a ramp and is wide enough for a wheelchair.", { tone: "default" }),
              k.text("The other three rooms are up one or two flights of stairs, and the house has no lift. If stairs are hard for you, tell us and we'll keep the Orchard Room for you. Please ask about anything else: we'd rather know.", { tone: "default" }),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Questions we're asked", { mark: false }),
          k.spacer("xs"),
          k.accordion([
            ["Do you take children?", "Yes, from the age of six. The Long Room is best for a family, and we have a cot for younger guests on request."],
            ["Is there wifi, and a signal?", "Wifi is fast and free in every room. Mobile signal is patchy on the hill, which most guests come to like."],
            ["Can I charge an electric car?", "There is one socket in the yard. Ask us before you come, and bring your own cable."],
            ["What if the weather turns?", "We'll watch the forecast with you and suggest a shorter walk or a day in town. Nobody has to climb a hill in a gale."],
            ["Do you do weddings, or groups?", "No, the house is small. But the whole of it can be booked for a weekend; ask for a quote."],
            ["What is your cancellation policy?", "Free up to 14 days before. After that, the deposit is kept, unless we can re-let the room. Full terms are on the booking page."],
          ]),
        ], { paddingY: "xl" }),
        k.linkedSection("book-strip"),
      ],
    },
  };
}

function about(): Page {
  const k = kit("about");
  return {
    path: "/about",
    title: "About",
    description: "About Wren Hollow: a stone farmhouse turned into a four-room guesthouse by Mara and Joss Ellery, and how it is run.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("A farmhouse that learned to take guests", { mark: false }),
              k.text(["Wren Hollow was a hill farm until 1987, then a holiday let, then empty for six winters. We bought it in 2014 with a leaking roof and a very good view.", "We're Mara and Joss Ellery. Mara cooks, Joss mends things and meets walkers at the gate. We live in the end of the house with our dog, Biscuit."], { tone: "default" }),
            ],
            [k.image("moor-trees.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("The house, year by year", { mark: false }),
          k.spacer("xs"),
          k.table("A short history of the house", [["Year", "What happened"], ["1811", "The farmhouse is built from stone quarried on the hill"], ["1987", "The last sheep leave, and the farm is sold"], ["2014", "Mara and Joss buy the house and start on the roof"], ["2016", "The first four guests come to stay, in March, in snow"], ["2023", "Solar panels go on the barn, and the boiler goes out"]], { look: "lines" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("How we run the house", { mark: false }), k.text("A guesthouse is mostly small habits. These are ours.", { tone: "default" })],
            [k.iconList(["We buy food within ten miles, and say where it comes from", "Rooms are cleaned with plain soap and vinegar, not sprays", "Linen goes to a laundry in Thornley, not a chain", "Heat comes from the stove and a heat pump; lights go off when you leave", "We keep the bank holiday weekends for regulars, and tell you if we're full"], "leaf")],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.gallery([{ file: "windfalls.jpg", caption: "Windfalls from the old trees, every September" }, { file: "gate-path.jpg", caption: "The gate to the top field" }, { file: "jam-jars.jpg", caption: "August jam, sixty jars" }], { columns: "3", shape: "wide" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Come and see for yourself.", { display: true, align: "center", mark: false }),
          k.button("Ask about a date", "/book", "primary", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
      ],
    },
  };
}

function book(): Page {
  const k = kit("book");
  return {
    path: "/book",
    title: "Book",
    description: "Ask about a stay at Wren Hollow: how booking works, the deposit and cancellation terms, and how to reach us.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Ask about a date", { mark: false }),
              k.text("Tell us when you'd like to come and who's coming. We answer every enquiry within a day, usually the same evening. Nothing is booked until you pay the deposit.", { tone: "default" }),
              k.spacer("xs"),
              k.iconList(["No booking fee", "Reply within a day", "Prefer to talk? Ring any day between 9 and 7"], "check"),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "Anything we should know? (dogs, diets, stairs, a birthday)",
                fields: [
                  { label: "Arrival date", kind: "text", required: "yes" },
                  { label: "Number of nights", kind: "text", required: "yes" },
                  { label: "How many of you", kind: "text", required: "yes" },
                  { label: "Which room, if you have one in mind", kind: "text", required: "no" },
                  { label: "Phone", kind: "tel", required: "no" },
                ],
                submitLabel: "Send the enquiry",
                successMessage: "Thank you. We'll reply within a day with what's free and the price.",
              }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("How booking works", { mark: false })],
            [k.steps(["You send the enquiry, or ring.", "We reply with the rooms free and the total.", "You pay a 25% deposit by bank transfer. We hold the room for seven days while we wait for it.", "The balance is due on arrival, by card or cash.", "A week before, we send directions and the door code."])],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Deposit and cancellation", { mark: false }),
          k.spacer("xs"),
          k.table("What you pay and what you get back", [
            ["When you cancel", "What happens to the deposit"],
            ["More than 14 days before", "Returned in full"],
            ["7 to 14 days before", "Half returned"],
            ["Less than 7 days before", "Kept, unless we re-let the room"],
            ["We cancel, for any reason", "Returned in full, and we'll help you find somewhere else"],
          ], { look: "lines" }),
          k.text("We suggest travel insurance for stays over a bank holiday. Prices include VAT.", { tone: "default" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Find us", { mark: false }), k.text(ADDRESS, { tone: "default" })],
            [k.text([`Phone ${PHONE}`, `Email ${EMAIL}`], { tone: "default" })],
            [k.text("Top of Combe Lane, 1.2 miles above Thornley. The sat nav often stops short; keep going where the road turns to stone.", { tone: "default" })],
          ], { widths: "equal", gap: "xl", dividers: true }),
        ], { paddingY: "xl" }),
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
          [k.heading("Come and stay.", { display: true, mark: false })],
          [k.text("Tell us the dates and we'll tell you what's free. We answer within a day.", { tone: "default" }), k.button("Ask about a date", "/book")],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function posts(): Post[] {
  const post = (prefix: string, o: Omit<Post, "puck" | "cover" | "coverAlt"> & { photo: string }, body: (k: ReturnType<typeof kit>) => Block[]): Post => {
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
      "post-october",
      { slug: "october-on-the-hill", title: "October on the hill", description: "What the moor looks like in October, which walks to choose, and why we light the stove early.", date: "2026-10-09", photo: "moor-trees.jpg" },
      (k) => [
        k.text([
          "October is when the moor turns the colour of a fox. The bracken goes first, then the grass, and by the end of the month the whole hillside is rust and gold with the grey wall running through it.",
          "We light the stove in the sitting room on the first cold evening, usually around the tenth. After that it stays in until April.",
        ], { tone: "default" }),
        k.heading("Three walks for October", { mark: false }),
        k.iconList(["The reservoir at four in the afternoon, when the low sun lights the far bank", "The quarry road, for the view and the blackberries still on the wall", "The long walk, if the day is clear and you start by nine"]),
        k.text("Bring a hat. The wind up top is colder than it looks from the gate.", { tone: "default" }),
      ],
    ),
    post(
      "post-walk",
      { slug: "the-reservoir-walk", title: "The reservoir walk, step by step", description: "Our shortest walk from the gate: the path, the stile, the bench and how long it takes.", date: "2026-09-18", photo: "gate-path.jpg" },
      (k) => [
        k.text("The reservoir is our most popular walk because it asks so little: forty-five minutes, one stile and a bench at the far end for the flask.", { tone: "default" }),
        k.steps(["Leave by the front gate and turn right up Combe Lane.", "Where the tarmac stops, take the stone track beside the wall.", "Cross the stile at the top of the second field. The path is clear from here.", "The reservoir appears after the last rise. Go round the left side for the flat path."]),
        k.text("Come back the same way, or take the lower path through the wood for a change. Either is about the same length.", { tone: "default" }),
      ],
    ),
    post(
      "post-windfalls",
      { slug: "forty-kilos-of-windfalls", title: "Forty kilos of windfalls", description: "The old apple trees drop more than we can eat. Here's what happens to them.", date: "2026-09-02", photo: "windfalls.jpg" },
      (k) => [
        k.text([
          "There are five old trees at the bottom of the garden, planted by whoever farmed here before the war. Nobody knows their names. In September they drop apples faster than we can pick them up.",
          "Last year we weighed what we gathered: forty kilos. A third went into the kitchen, a third went to the neighbour's pigs and a third went to guests, in the bowl by the front door.",
        ], { tone: "default" }),
        k.heading("What we do with them", { mark: false }),
        k.iconList(["Stewed with a clove, for porridge", "Baked whole with a spoon of jam in the middle", "Pressed, by a friend with a press, into cloudy juice for breakfast"]),
        k.text("If you're here in September, you're welcome to pick a bag to take home.", { tone: "default" }),
      ],
    ),
    post(
      "post-jam",
      { slug: "plum-and-ginger-jam", title: "Plum and ginger jam", description: "The recipe for the jam on our breakfast table, with ordinary kitchen equipment.", date: "2026-08-21", photo: "jam-jars.jpg" },
      (k) => [
        k.text("This is the jam that goes on every breakfast table. It makes about four jars, and keeps for a year in a cool cupboard.", { tone: "default" }),
        k.heading("You'll need", { mark: false }),
        k.iconList(["1 kg ripe plums, stoned and halved", "800 g jam sugar", "A thumb of fresh ginger, grated", "The juice of half a lemon"]),
        k.heading("Method", { mark: false }),
        k.steps(["Put the plums, ginger and lemon juice in a wide pan and warm gently until the juices run.", "Add the sugar and stir until it has dissolved. Bring to a hard boil.", "Boil for about ten minutes, until a spoonful wrinkles when pushed on a cold plate.", "Skim, rest for five minutes, then pour into warm jars and seal."]),
      ],
    ),
    post(
      "post-winter",
      { slug: "what-changes-in-winter", title: "What changes in winter", description: "Which rooms are open from December to February, and why you might prefer the house then.", date: "2026-11-14", photo: "hills-tall.jpg" },
      (k) => [
        k.text([
          "From December to February we keep two rooms open, the Orchard Room and The Loft, and the house becomes quieter and slower. Breakfast moves to the kitchen table, closer to the stove.",
          "The days are short, so walks are short: the reservoir in the morning, a long lunch, and the fire by half past three.",
        ], { tone: "default" }),
        k.heading("What to bring", { mark: false }),
        k.iconList(["Boots with a good grip, because the stone track ices", "A torch for the lane after dark", "A book. There's one on every windowsill, but yours might be better"]),
        k.text("Winter prices are £10 lower a night, and we don't charge for the hot water bottle.", { tone: "default" }),
      ],
    ),
  ];
}

function chrome(): SiteChrome {
  return {
    header: {
      show: true,
      logo: { text: "Wren Hollow", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Rooms", href: "/rooms" },
        { label: "Breakfast", href: "/breakfast" },
        { label: "The area", href: "/the-area" },
        { label: "Your stay", href: "/your-stay" },
        { label: "About", href: "/about" },
        { label: "Journal", href: "/blog" },
      ],
      cta: { label: "Book", href: "/book" },
      sticky: true,
      style: "surface",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "A four-room guesthouse in the hills above Thornley. Breakfast included, dogs in one room, walks from the gate.",
      columns: [
        { title: "Stay", links: [{ label: "Rooms", href: "/rooms" }, { label: "Breakfast", href: "/breakfast" }, { label: "Your stay", href: "/your-stay" }, { label: "Book", href: "/book" }] },
        { title: "Explore", links: [{ label: "The area", href: "/the-area" }, { label: "About the house", href: "/about" }, { label: "Journal", href: "/blog" }] },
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
        k.linkedSection("book-strip"),
      ],
    },
    {
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("This path has moved, or was never here", { level: "h1", display: true, mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped. The rooms, the walks and the booking page are all a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("See the rooms", "/rooms", "arrow"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const stayParts: StarterParts = {
  pages: () => [home(), rooms(), breakfast(), area(), yourStay(), about(), book()],
  sections: () => [bookStrip()],
  posts,
  blog: { title: "Journal", intro: "Notes from the house: the seasons on the hill, walks, and what comes out of the kitchen." },
  chrome,
  designs,
};
