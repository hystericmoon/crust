/**
 * Gather (F132): an event, Folio Fair, a made-up two-day small-press fair in a
 * corn exchange, made with the Hallmark skill (job "attend", theme Paste-up):
 * kraft-paper ground, copy-white cards, toner-black buttons, League Gothic
 * over Newsreader, black-and-white photographs. The opening is Direction B
 * "Framed" (F123): the date and the place are the headline, three hard facts
 * beside one tall photo. Seven pages (Home, Programme, Makers, Tickets,
 * Travel, Exhibit, About) plus the automatic News list and five posts.
 * There is no payment in Crust: tickets are reserved on a form and paid at
 * the door; the form block says "not connected yet" until the owner connects
 * it. Every made-up word, name, price and photo is marked "to replace".
 */
import { richParagraphs, type Page, type Post, type SiteChrome, type TemplateDesign } from "@crust/blocks";
import { img, altOf, kit, type Block } from "./kit";
import type { StarterParts } from "./parts";

const EMAIL = "hello@foliofair.example";
const PHONE = "01632 960 148";
const ADDRESS = "The Corn Exchange, Market Place, Wexcombe, WX1 2XX";

const saturday = [
  ["Time", "What", "Where"],
  ["10:00", "Doors open", "Main hall"],
  ["10:30", "Talk: making your first zine at home", "Back room"],
  ["11:30", "Risograph demo: one drawing, three colours", "Riso room"],
  ["12:30", "Talk: paper, grain and weight for small books", "Back room"],
  ["13:30", "Swap table hour: bring a zine, take a zine", "Main hall"],
  ["14:30", "Workshop: fold and staple a zine (12 places)", "Back room"],
  ["15:30", "Talk: selling at a fair, and what to charge", "Back room"],
  ["16:15", "Reading: five short pieces from new zines", "Main hall"],
];

const sunday = [
  ["Time", "What", "Where"],
  ["10:00", "Quiet hour: music off, seats out, fewer people", "Main hall"],
  ["11:00", "Talk: posting small parcels without losing money", "Back room"],
  ["12:00", "Risograph demo: a booklet cover in two colours", "Riso room"],
  ["13:00", "Swap table hour: bring a zine, take a zine", "Main hall"],
  ["14:00", "Talk: running a fair with volunteers", "Back room"],
  ["15:00", "Workshop: fold and staple a zine (12 places)", "Back room"],
  ["16:00", "Talk: comics, pages and the order things happen in", "Back room"],
];

const highlights = [
  ["When", "What", "Where"],
  ["Sat 11:30", "Risograph demo: one drawing, three colours", "Riso room"],
  ["Sat 13:30", "Swap table hour: bring a zine, take a zine", "Main hall"],
  ["Sat 14:30", "Workshop: fold and staple a zine (12 places)", "Back room"],
  ["Sun 10:00", "Quiet hour: music off, seats out, fewer people", "Main hall"],
  ["Sun 14:00", "Talk: running a fair with volunteers", "Back room"],
];

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Folio Fair is a two-day fair of zines, prints and small-press books in the Corn Exchange, Wexcombe. Saturday 12 and Sunday 13 June 2027, 10:00 to 17:00.",
    puck: {
      root: { props: {} },
      content: [
        k.framedHero({
          eyebrow: "",
          title: "Ninety small presses. 12\u00a0and\u00a013\u00a0June, Wexcombe.",
          line: "Zines, prints and books, sold by the people who made them.",
          buttons: [["Get tickets", "/tickets"], ["See the programme", "/programme"]],
          facts: [["90", "tables of zines, prints and books"], ["£6", "a day, under-16s free"], ["10 to 5", "Saturday and Sunday"]],
          photo: "press-tall.jpg",
        }),
        k.section("background", [
          k.heading("Who is on the tables", { mark: false }),
          k.text("Ninety presses and makers are coming to the hall in 2027. These three are in the room both days. The full list is on the makers page.", { tone: "default" }),
          k.spacer("xs"),
          k.largeAndTwo([
            { title: "Thistle & Tin Press", line: "Table 14. Letterpress pamphlets of poems and bus timetables, printed by hand.", photo: "ink-rollers.jpg", link: ["All the makers", "/makers"] },
            { title: "Gull Street Riso", line: "Table 31. Three-colour risograph prints and zines about the harbour.", photo: "riso.jpg", link: ["See riso demo times", "/programme"] },
            { title: "Sixpenny Binders", line: "Table 52. Hand-sewn notebooks and artists' books in small editions.", photo: "paper-stack.jpg", link: ["Where to find them", "/makers"] },
          ]),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Two days, in numbers", { mark: false }),
          k.spacer("xs"),
          k.stats([["2", "days, Saturday and Sunday"], ["90", "tables in three rooms"], ["6", "talks and two workshops"], ["1", "risograph room, with demos"]], { look: "lines", size: "lg", colour: "text" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("A few things to put in the diary", { mark: false }),
              k.text("The full programme is on its own page. These are the five things most people plan their day around.", { tone: "default" }),
              k.link("Read the whole programme", "/programme"),
            ],
            [k.table("Programme highlights", highlights, { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("bike-racks.jpg", "", "wide")],
            [
              k.heading("Ten minutes from the station", { mark: false }),
              k.text("The Corn Exchange is on Market Place, a ten minute walk from Wexcombe station. There are bike racks at the door and two car parks nearby. The hall has step-free entry and a lift to the gallery.", { tone: "default" }),
              k.link("Travel and access", "/travel"),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Before you come", { mark: false }), k.text("The four questions we hear most. The rest are on the tickets page.", { tone: "default" })],
            [
              k.accordion([
                ["Do I need a ticket in advance?", "No. You can pay at the door. Reserving a ticket online holds the price and puts your name on the list."],
                ["Is it free for children?", "Under-16s come in free on both days."],
                ["Can I pay by card?", "Yes, by card or cash at the door."],
                ["Is there step-free access?", "Yes. Entry is step-free from Market Place, and there is a lift to the gallery."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.raw("LatestPosts", { heading: "News from the fair", headingLevel: "h2", count: 3, cover: "yes", linkLabel: "" }),
        k.section("background", [k.link("All the news", "/blog")], { paddingY: "sm" }),
        k.linkedSection("tickets-strip"),
      ],
    },
  };
}


function programme(): Page {
  const k = kit("programme");
  return {
    path: "/programme",
    title: "Programme",
    description: "The Folio Fair programme for Saturday 12 and Sunday 13 June 2027: talks, risograph demos, zine-making workshops and swap table hours.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Two days, three rooms, ninety tables", { mark: false }),
              k.text("Three rooms, open 10:00 to 17:00 both days.", { tone: "default" }),
              k.button("Get tickets", "/tickets"),
            ],
            [k.image("hall-interior.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Saturday 12 June", { mark: false, display: true }),
          k.spacer("xs"),
          k.table("Saturday 12 June: what is on, when and where", saturday, { look: "lines" }),
          k.text("Doors close at 17:00.", { tone: "default" }),
        ], { paddingY: "xl", anchor: "saturday" }),
        k.section("background", [
          k.heading("Sunday 13 June", { mark: false, display: true }),
          k.spacer("xs"),
          k.table("Sunday 13 June: what is on, when and where", sunday, { look: "lines" }),
          k.text("Doors close at 17:00. The first hour is the quiet hour: the hall is open to everyone, with the music off and seats put out.", { tone: "default" }),
        ], { paddingY: "xl", anchor: "sunday" }),
        k.section("surface", [
          k.columns([
            [k.heading("Workshop places and changes", { mark: false })],
            [
              k.text("Each workshop has 12 places. Put your name down at the information desk when you arrive; we keep them for people who are in the room, not for people on the way.", { tone: "default" }),
              k.text("Talks and demos need no booking, but the Back room and the Riso room seat about 40 and 15. The programme may change. The version on the door is the right one.", { tone: "default" }),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("tickets-strip"),
      ],
    },
  };
}

function makers(): Page {
  const k = kit("makers");
  return {
    path: "/makers",
    title: "Makers",
    description: "Some of the ninety presses and makers at Folio Fair 2027, with their table numbers and what they make: zines, prints, and books and bindings.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Some of the ninety tables", { mark: false }),
              k.text("Each press has its own numbered table.", { tone: "default" }),
            ],
            [k.image("ink-rollers.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Zines", { mark: false }),
          k.spacer("xs"),
          k.grid([
            { title: "Small Hours Zines", text: "Table 3. Photocopied zines about night buses, late shifts and being awake." },
            { title: "Damp Paper Press", text: "Table 8. Poetry zines folded from one sheet, with hand-drawn covers." },
            { title: "Bus Stop Books", text: "Table 19. Comics about getting there, and not getting there." },
            { title: "Loose Leaf Collective", text: "Table 27. A shared table of new zines from eleven first-time makers." },
            { title: "Ash Lane Pamphlets", text: "Table 44. Folk song words and local history in stapled pamphlets." },
            { title: "The Folding Room", text: "Table 61. Tiny single-sheet books, and how to fold them." },
          ], { columns: "3", background: "surface" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Prints", { mark: false }),
          k.spacer("xs"),
          k.grid([
            { title: "Gull Street Riso", text: "Table 31. Three-colour risograph prints and zines about the harbour." },
            { title: "Number Nine Prints", text: "Table 9. Linocuts of birds, bridges and bad weather, in small runs." },
            { title: "Fen Road Letterpress", text: "Table 22. Posters set in wood and metal type, one colour at a time." },
            { title: "Halfway Studio", text: "Table 36. Screen prints of maps that are not quite right." },
            { title: "Blue Pencil Editions", text: "Table 48. Drawings, risographed on thick cream paper." },
            { title: "Tidemark Press", text: "Table 83. Woodcuts of the coast, pulled on a hand press." },
          ], { columns: "3", background: "surface" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Books and bindings", { mark: false }),
          k.spacer("xs"),
          k.grid([
            { title: "Sixpenny Binders", text: "Table 52. Hand-sewn notebooks and artists' books in small editions." },
            { title: "Thistle & Tin Press", text: "Table 14. Letterpress pamphlets of poems and bus timetables." },
            { title: "Kettle & Thread Books", text: "Table 57. Stitched books of recipes, repairs and letters." },
            { title: "Marrow Press", text: "Table 66. Short novels and long poems, printed and bound by two people." },
          ], { columns: "2", background: "surface" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("Full table plan on the day", { mark: false })],
            [
              k.text("A paper plan of the three rooms is handed out at the door, with every table number and name. It is also pinned up by the main stairs.", { tone: "default" }),
              k.text("Want a table next year? Applications for 2027 are open until 28 February.", { tone: "default" }),
              k.link("Apply for a table", "/exhibit"),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("tickets-strip"),
      ],
    },
  };
}

function tickets(): Page {
  const k = kit("tickets");
  return {
    path: "/tickets",
    title: "Tickets",
    description: "Tickets for Folio Fair, 12 and 13 June 2027: a day is £6, the weekend £10, concessions £4 a day, under-16s free. Reserve here and pay at the door.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Tickets: £6 a day, £10 for both", { mark: false }),
              k.text("Reserve here, pay at the door. Under-16s free.", { tone: "default" }),
              k.button("Reserve tickets", "#reserve"),
            ],
            [k.image("corn-exchange.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("What a ticket costs", { mark: false }),
          k.spacer("xs"),
          k.pricing([
            { name: "Day", price: "£6", period: "one day", description: "Saturday or Sunday, 10:00 to 17:00.", features: ["Entry to all three rooms", "Talks and demos, no booking needed", "Leave and come back the same day"], button: ["Reserve a day", "#reserve"] },
            { name: "Weekend", price: "£10", period: "both days", description: "Saturday and Sunday.", features: ["Everything in a day ticket", "Both days, for £2 less than two days", "A free fair tote bag, while they last"], button: ["Reserve a weekend", "#reserve"] },
            { name: "Concession day", price: "£4", period: "one day", description: "Students, over-65s, and people on benefits.", features: ["Everything in a day ticket", "Bring proof of status at the door", "A carer comes in free"], button: ["Reserve a concession", "#reserve"] },
            { name: "Under 16", price: "Free", period: "both days", description: "Children and young people.", features: ["Everything in a day ticket", "Under-12s come with an adult", "Workshops are open to them too"], button: ["Reserve a free place", "#reserve"] },
          ], { highlight: "2", badge: "Best value", planStyle: "background", highlightStyle: "primary" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("Reserve now, pay at the door", { mark: false }),
              k.text("There is no online payment. A reservation puts your name on the list and holds the price; you pay by card or cash when you arrive, and show your confirmation on a phone or on paper. Reservations are kept until noon on the day.", { tone: "default" }),
              k.iconList(["Card and cash both work at the door", "No booking fee, ever", "You can also just turn up: tickets are sold on the door both days"], "check"),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "Who is coming? (names, access needs, a carer)",
                fields: [
                  { label: "Which day: Saturday, Sunday or both", kind: "text", required: "yes" },
                  { label: "How many tickets, and which kind", kind: "text", required: "yes" },
                  { label: "Phone", kind: "tel", required: "no" },
                ],
                submitLabel: "Reserve my tickets",
                successMessage: "Thank you. We've put your name on the list and will email a confirmation within a day.",
              }),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl", anchor: "reserve" }),
        k.section("surface", [
          k.columns([
            [k.heading("Questions we're asked", { mark: false }), k.text("Can't see yours? Write to us and we'll answer within two days.", { tone: "default" }), k.link(EMAIL, `mailto:${EMAIL}`)],
            [
              k.accordion([
                ["Can I leave and come back?", "Yes. Show your wristband or the stamp on your hand at the door, on the same day."],
                ["Can I bring a bag?", "Yes. Small bags are fine. Large bags and suitcases go in the cloakroom, for free, to keep the aisles clear."],
                ["Are children welcome?", "Yes, and under-16s are free. There is a drawing table in the Back room both days, and the workshops are open to children."],
                ["Can I bring a dog?", "Assistance dogs are welcome. Other dogs have to stay at home, because the aisles are narrow and the hall is busy."],
                ["What if the fair is cancelled?", "We have never had to. Tickets are paid for at the door, so there is nothing to refund, and stallholders get their fee back in full."],
                ["Is the hall accessible?", "Yes. Entry is step-free from Market Place, there is a lift to the gallery, and an accessible toilet on the ground floor."],
                ["What is the quiet hour?", "From 10:00 to 11:00 on Sunday the music is off, the hall is less crowded, and seats are put out along the walls."],
                ["Will there be somewhere to sit?", "Yes. Seats are along the walls of the Main hall, in the Back room and the Riso room, and in the cafe."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("tickets-strip"),
      ],
    },
  };
}

function travel(): Page {
  const k = kit("travel");
  return {
    path: "/travel",
    title: "Travel",
    description: "How to get to Folio Fair at the Corn Exchange, Wexcombe: by train, bus, bike or car, with step-free access details and places to stay.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("The Corn Exchange, Market Place, Wexcombe", { mark: false }),
              k.text("Ten minutes from the station, with bike racks at the door.", { tone: "default" }),
              k.button("Get tickets", "/tickets"),
            ],
            [k.image("corn-exchange.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("Find us", { mark: false }),
          k.spacer("xs"),
          k.raw("Map", { place: "The Corn Exchange", address: "Market Place\nWexcombe WX1 2XX", pin: { lat: 52.9548, lng: -1.1581 }, zoom: "street", ratio: "16:9", imageSrc: img("corn-exchange.jpg"), placeholder: ["place", "address", "imageSrc"] }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("By train", { mark: false }),
              k.steps(["Take any train to Wexcombe. They run twice an hour from the city, and the last one home leaves at 22:40.", "Leave the station by the front and turn left along Station Road.", "Cross the bridge, keep going to the clock, and Market Place is on your right. About ten minutes.", "The Corn Exchange is the tall brick building with a row of arched windows near the roof."]),
            ],
            [
              k.heading("By bus, bike or car", { mark: false }),
              k.iconList([["Bus 7 and 12 stop on Market Place, outside the door", "bus"], ["Bike racks for 60 bikes by the side entrance, free and watched", "bike"], ["Castle Street car park, 4 minutes' walk, £3 for the day", "car"], ["Mill Lane car park, 6 minutes' walk, free on Sundays", "car"], ["Blue badge spaces on Market Place, ask a steward", "check"]], "check"),
            ],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Access", { mark: false })],
            [
              k.text("Entry from Market Place is step-free, through the wide doors on the left. A lift takes you to the gallery, and there is an accessible toilet on the ground floor and another upstairs.", { tone: "default" }),
              k.text("Aisles in the Main hall are wider on Sunday morning, in the quiet hour. Seats are along the walls, and a steward will bring one to you if you ask. Tell us what else would help before you come.", { tone: "default" }),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.heading("Where to stay", { mark: false }),
          k.spacer("xs"),
          k.grid([
            { title: "The Station Hotel", text: "Two minutes from the platform, and ten from the hall. Breakfast included." },
            { title: "Market Place Rooms", text: "Six rooms over a bakery, across the square from the door." },
            { title: "Wexcombe Hostel", text: "Dorm beds and a few private rooms, a 15 minute walk away." },
          ], { columns: "3", background: "surface" }),
        ], { paddingY: "xl" }),
        k.linkedSection("tickets-strip"),
      ],
    },
  };
}

function exhibit(): Page {
  const k = kit("exhibit");
  return {
    path: "/exhibit",
    title: "Exhibit",
    description: "Apply for a table at Folio Fair 2027. Applications close 28 February 2027. Table fees, what is included, how we choose, and the form.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("Applications close 28 February 2027", { mark: false }),
              k.text("Send a link to your work, or email us three photos. We reply by 31 March.", { tone: "default" }),
              k.button("Apply for a table", "#apply"),
            ],
            [k.image("paper-stack.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [
              k.heading("Table fees", { mark: false }),
              k.text("Fees pay for the hall, the heating and the stewards. Both days, one price.", { tone: "default" }),
            ],
            [k.table("Table fees for both days", [["Table", "Size", "Fee"], ["Half table", "0.9 m by 0.75 m", "£30"], ["Full table", "1.8 m by 0.75 m", "£55"], ["Shared riso room table", "One table, shared by two makers", "£40"]], { look: "lines" })],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("What is included", { mark: false })],
            [k.iconList(["A table, a chair and a cloth", "Wifi, and a power socket if you ask", "Load-in from 08:00 on both days, with a trolley", "Your name in the table plan and on the website", "Two helper wristbands, so you can take a break"], "check")],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("How we choose", { mark: false })],
            [k.steps(["You apply by 28 February, with a link to your work, or three photos by email.", "Four volunteers read every application, without seeing who sent it.", "We aim for a mix: new makers and old hands, zines and books, cheap things and dear ones.", "We email everyone by 31 March. If it is a yes, the fee is due by 30 April.", "If it is a no, we keep you on a waiting list for cancellations."])],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [
              k.heading("Apply for a table", { mark: false }),
              k.text("One application per press or maker. You can ask for a half table, a full table or the riso room table, and say if you would share.", { tone: "default" }),
            ],
            [
              k.raw("ContactForm", {
                nameLabel: "Your name",
                emailLabel: "Email",
                messageLabel: "What do you make, and what will be on your table?",
                fields: [
                  { label: "Name of your press or studio", kind: "text", required: "yes" },
                  { label: "Which table: half, full or riso room", kind: "text", required: "yes" },
                  { label: "A link to your work", kind: "text", required: "no" },
                  { label: "Phone", kind: "tel", required: "no" },
                ],
                submitLabel: "Send the application",
                successMessage: "Thank you. We have your application and will answer by 31 March.",
              }),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl", anchor: "apply" }),
        k.linkedSection("tickets-strip"),
      ],
    },
  };
}

function about(): Page {
  const k = kit("about");
  return {
    path: "/about",
    title: "About",
    description: "About Folio Fair: a small-press fair run by volunteers in Wexcombe since 2016, how it is paid for, and how to get in touch.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("A fair run by volunteers", { mark: false }),
              k.text("Folio Fair began in 2016 with 24 tables in a pub.", { tone: "default" }),
            ],
            [k.image("stapler-black.jpg", "", "wide")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.heading("The fair, year by year", { mark: false }),
          k.spacer("xs"),
          k.table("A short history of Folio Fair", [["Year", "What happened"], ["2016", "24 tables in a pub back room, one day, free entry"], ["2018", "Moved to the town hall, and added a second day"], ["2021", "Held online, as a shared catalogue of 60 presses"], ["2023", "First year in the Corn Exchange, with 70 tables"], ["2027", "Ninety tables, six talks and a riso room"]], { look: "lines" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("How it is run", { mark: false }), k.text("Folio Fair is not-for-profit. Ten volunteers plan it over the year, and about forty more help on the days. Nobody is paid.", { tone: "default" })],
            [k.iconList(["Table fees pay for the hall, the heating and the insurance", "Ticket money pays for stewards' lunches, signs and printing", "Anything left over goes to a printing bursary for new makers", "Accounts are shown at the November meeting, open to anyone", "We say no to sponsors that want to be on the tables"], "check")],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.heading("Contact", { mark: false })],
            [k.text([`Email ${EMAIL}`, `Phone ${PHONE}`, ADDRESS], { tone: "default" })],
            [k.text("Press and stallholder questions go to the same address. We answer within two working days.", { tone: "default" })],
          ], { widths: "equal", gap: "xl", dividers: true }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.columns([
            [k.heading("The mailing list", { mark: false }), k.text("Four emails a year: applications open, the programme, tickets, and a note after the fair. No more. Leave any time.", { tone: "default" })],
            [k.form("Which news would you like: programme, tickets, table applications or all of it?", "Join the list", "Thank you. You are on the list, and the next email will come when applications open.")],
          ], { widths: "equal", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("tickets-strip"),
      ],
    },
  };
}

function ticketsStrip() {
  const k = kit("strip");
  return {
    id: "tickets-strip",
    name: "Tickets strip",
    content: [
      k.section("primary", [
        k.columns([
          [k.heading("12 and 13 June. £6 a day.", { display: true, mark: false })],
          [k.text("Reserve online and pay at the door. Under-16s come in free.", { tone: "default" }), k.button("Get tickets", "/tickets")],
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
      "post-apply",
      { slug: "applications-open-for-2027-tables", title: "Applications are open for 2027 tables", description: "How to apply for a table at Folio Fair 2027: the fees, the deadline, and what we look for.", date: "2026-11-02", photo: "paper-stack.jpg" },
      (k) => [
        k.text([
          "Applications for tables at Folio Fair 2027 are open now, and close on 28 February. The fair is on Saturday 12 and Sunday 13 June, in the Corn Exchange in Wexcombe.",
          "There are three kinds of table. A half table is £30, a full table is £55, and a shared table in the riso room is £40. All of them cover both days, and come with a chair, a cloth and wifi. You can load in from 08:00.",
        ], { tone: "default" }),
        k.heading("What to send", { mark: false }),
        k.iconList(["The name of your press or studio", "A link to your work, or three photos of what will be on your table, sent by email", "Which table you would like, and whether you would share", "A line on what you make and how much it costs"]),
        k.text([
          "Four volunteers read every application without seeing the names, and we try to choose a mix: new makers and old hands, zines and books, cheap things and dear ones.",
          "We answer everyone by 31 March. Fees are due by 30 April, and anyone we cannot fit goes on a waiting list for cancellations.",
        ], { tone: "default" }),
        k.link("Apply for a table", "/exhibit"),
      ],
    ),
    post(
      "post-programme",
      { slug: "the-2027-programme-is-out", title: "The 2027 programme is out", description: "Six talks, two zine workshops, risograph demos and swap table hours: what is on at Folio Fair 2027, and when.", date: "2026-12-14", photo: "hall-interior.jpg" },
      (k) => [
        k.text([
          "The programme for Folio Fair 2027 is on the website. There are six talks, two workshops, two risograph demos, swap table hours both days, and a reading on Saturday afternoon.",
          "Talks are in the Back room, which seats about 40, and need no booking. Come early for the ones you care about.",
        ], { tone: "default" }),
        k.heading("Three things to plan around", { mark: false }),
        k.iconList(["Saturday 11:30, a risograph demo in the riso room: one drawing, three colours", "Saturday 14:30 and Sunday 15:00, a workshop on folding and stapling a zine, 12 places each", "Sunday 10:00, the quiet hour, with the music off and seats put out"]),
        k.text("Workshop places are given out at the information desk on the day, to people who are in the room. The programme may change, and the printed one on the door is the right one.", { tone: "default" }),
        k.link("See the programme", "/programme"),
      ],
    ),
    post(
      "post-riso",
      { slug: "inside-the-riso-room", title: "Inside the riso room", description: "What a risograph is, why makers like it, and how the demo in the riso room at Folio Fair works.", date: "2026-11-20", photo: "riso.jpg" },
      (k) => [
        k.text([
          "A risograph looks like a photocopier and works like a stencil. It cuts a tiny master from your drawing, wraps it round a drum, and presses ink through it onto the paper, one colour at a time.",
          "Makers like it for the colours. The inks are soy-based and come in bright, flat shades that you cannot get from a desktop printer, and when two layers overlap, they make a third.",
        ], { tone: "default" }),
        k.heading("How the demo works", { mark: false }),
        k.steps(["You see a drawing split into three layers, one for each colour.", "Each layer is printed on its own drum, with the paper fed through again each time.", "The layers are lined up by eye, so every copy is a little different.", "You take the first print home, still smelling of ink."]),
        k.text("The demos last 30 minutes and run both days. The room seats about 15, so arrive a few minutes early. Several tables at the fair sell riso prints, and you can ask them how they do it.", { tone: "default" }),
      ],
    ),
    post(
      "post-travel",
      { slug: "getting-there-without-a-car", title: "Getting there without a car", description: "Trains, buses and bikes to the Corn Exchange in Wexcombe, with walking times and the last train home.", date: "2026-12-02", photo: "bike-hoops.jpg" },
      (k) => [
        k.text("Most people come to Folio Fair on foot or by train, and the hall is built for it. Here is the short way.", { tone: "default" }),
        k.heading("By train", { mark: false }),
        k.text("Trains to Wexcombe run twice an hour from the city. Walk out of the station, turn left along Station Road, cross the bridge and keep going to the clock. Market Place is on your right and the Corn Exchange is the tall brick building with a row of arched windows near the roof. It takes about ten minutes. The last train home leaves at 22:40.", { tone: "default" }),
        k.heading("By bus or bike", { mark: false }),
        k.iconList([["Buses 7 and 12 stop outside the door on Market Place", "bus"], ["There are racks for 60 bikes at the side entrance, free and watched", "bike"], ["Bring a lock, and leave bags with the cloakroom rather than on the bike", "check"]], "check"),
        k.text("If you must drive, Castle Street car park is four minutes away and costs £3 for the day. Mill Lane is a little further and free on Sundays.", { tone: "default" }),
        k.link("Travel and access", "/travel"),
      ],
    ),
    post(
      "post-zine",
      { slug: "make-your-first-zine-for-the-swap-table", title: "Make your first zine for the swap table", description: "A one-sheet zine, folded and stapled in ten minutes, to bring to the swap table hour at Folio Fair.", date: "2026-12-09", photo: "stapler-green.jpg" },
      (k) => [
        k.text([
          "The swap table hour is at 13:30 on Saturday and 13:00 on Sunday. The rule is that you bring a zine and take one home. It does not have to be good, and it does not have to be long.",
          "The easiest zine is made from one sheet of A4. You need a pair of scissors, a pen and a stapler, and ten minutes.",
        ], { tone: "default" }),
        k.steps(["Fold the sheet in half, then in half again, then in half once more, and open it flat.", "Fold it in half the long way, and cut along the middle fold from the edge to the crease.", "Open it out and push the two ends together so that it makes a little book with eight pages.", "Draw or write on every page, and give the cover a title and your name.", "Photocopy it a few times, or stay with the one you have."]),
        k.text("Bring it to the swap table in the Main hall. If you want help, the zine workshop runs at 14:30 on Saturday and 15:00 on Sunday, with a stapler for everyone.", { tone: "default" }),
      ],
    ),
  ];
}

function chrome(): SiteChrome {
  return {
    header: {
      show: true,
      logo: { text: "Folio Fair", imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Programme", href: "/programme" },
        { label: "Makers", href: "/makers" },
        { label: "Tickets", href: "/tickets" },
        { label: "Travel", href: "/travel" },
        { label: "Exhibit", href: "/exhibit" },
        { label: "About", href: "/about" },
        { label: "News", href: "/blog" },
      ],
      cta: { label: "Tickets", href: "/tickets" },
      sticky: true,
      style: "surface",
      layout: "classic",
      overHero: false,
    },
    footer: {
      show: true,
      text: "A two-day fair of zines, prints and small-press books. Saturday 12 and Sunday 13 June 2027, 10:00 to 17:00, at the Corn Exchange, Wexcombe.",
      columns: [
        { title: "The fair", links: [{ label: "Programme", href: "/programme" }, { label: "Makers", href: "/makers" }, { label: "Tickets", href: "/tickets" }, { label: "Travel", href: "/travel" }] },
        { title: "More", links: [{ label: "Exhibit", href: "/exhibit" }, { label: "About", href: "/about" }, { label: "News", href: "/blog" }] },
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
        k.linkedSection("tickets-strip"),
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
        k.linkedSection("tickets-strip"),
      ],
    },
    {
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("This page is not on the table plan", { level: "h1", display: true, mark: false }),
          k.raw("Text", { text: richParagraphs("The address may be mistyped. The programme, the makers and the tickets are all a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.button("Go to the home page", "/"),
          k.button("See the programme", "/programme", "secondary"),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const gatherParts: StarterParts = {
  pages: () => [home(), programme(), makers(), tickets(), travel(), exhibit(), about()],
  sections: () => [ticketsStrip()],
  posts,
  blog: { title: "News", intro: "News from the fair: applications, the programme, how to get there, and how to make something for the swap table." },
  chrome,
  designs,
};
