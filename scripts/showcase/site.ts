/**
 * F106: the showcase site, a hosted demo made with Crust (like home/content), for
 * the home page and screenshots. A made-up company, Stillwater, that runs slow
 * walking journeys on quiet coasts and northern lakes. It is the Showcase
 * template (F105) with striking photos: the Matte look, Motion Lively and every
 * Showpieces block.
 *
 * Photos: Shopify Burst (owner, 2026-12-03: "just use the Shopify Burst"), free
 * for commercial use on a website, credited on /photos. They are not files in
 * this repository: showcase/photos.json lists where each one is, and
 * scripts/showcase/fetch-photos.ts downloads them when the site is published.
 * They are never part of the downloadable template.
 *
 * `npm run build:showcase` writes showcase/content/ from this file; the
 * home-site test fails if the committed content is out of date.
 */
import { lookTokens } from "../starter-templates/starter";
import { addPhotos, img, kit, type Block, type Kit } from "../starter-templates/kit";
import type { Page, RichText, SiteChrome, TemplateDesign } from "@crust/blocks";
import { richParagraphs } from "@crust/blocks";
import photos from "../../showcase/photos.json" with { type: "json" };

export interface ShowcasePhoto {
  file: string;
  alt: string;
  width: number;
  height: number;
  bytes: number;
  title: string;
  photographer: string;
  /** The photo's page on Burst (credited on /photos). */
  page: string;
  /** Where the publish step downloads it from. */
  url: string;
}

export const showcasePhotos: ShowcasePhoto[] = photos;
addPhotos(showcasePhotos);

export const SITE_NAME = "Stillwater";
export const BASE_URL = "https://crust-showcase.pages.dev";
/** Where "Made with Crust" leads: the Crust home page. */
export const CRUST_HOME = "https://crust-home.pages.dev";
export const look = { look: { id: "matte", variation: "oat" }, motion: "lively" } as const;

/** The journeys, one photo each: the sideways gallery on Home. */
const JOURNEYS = [
  { name: "Still Lakes", where: "Western Norway, 6 days", photo: "fog-calm-lake.jpg" },
  { name: "Island Mornings", where: "Lake District, 4 days", photo: "foggy-lake-islets.jpg" },
  { name: "The Grey Coast", where: "Faroe Islands, 7 days", photo: "rock-plateau-sea.jpg" },
  { name: "Cliff Paths", where: "Atlantic coast, 5 days", photo: "green-cliff-path.jpg" },
  { name: "Stone and Sea", where: "Orkney, 5 days", photo: "stone-outcrop-grey-sea.jpg" },
  { name: "Fog Islands", where: "Stockholm archipelago, 4 days", photo: "fog-island.jpg" },
  { name: "Two Lakes", where: "Highlands, 6 days", photo: "calm-lake-hills.jpg" },
  { name: "High Ridge", where: "South Island, 8 days", photo: "ridge-over-lake.jpg" },
] as const;

const words = (k: Kit, text: string, direction: "left" | "right" = "left") => k.raw("MovingWords", { text, size: "giant", direction });
const reveal = (k: Kit, file: string, caption: string) => k.raw("ImageReveal", { src: img(file), alt: altFor(file), caption, shape: "screen" });
const altFor = (file: string) => showcasePhotos.find((p) => p.file === file)!.alt;

/** One rich paragraph per line, each a link: "Title, by Name" → the photo's Burst page. */
function creditList(): RichText {
  return {
    rich: 1,
    blocks: showcasePhotos.map((p) => ({ type: "p", children: [{ text: `${p.title}, by ${p.photographer}. `, }, { text: "See it on Burst", href: p.page }] })),
  } as RichText;
}

function home(): Page {
  const k = kit("home");
  return {
    path: "/",
    title: "Home",
    description: "Stillwater runs slow walking journeys on quiet coasts and northern lakes: small groups, short days and a lot of looking. A demo site made with Crust.",
    puck: {
      root: { props: {} },
      content: [
        k.section("dark", [
          k.h1("Walk slowly. Stay longer by the water.", { eyebrow: "Slow journeys, north and west", mark: false }),
          k.text("Small-group walks on quiet coasts and mountain lakes, with time to stop and look.", { tone: "default" }),
          k.spacer("xs"),
          k.columns([[k.button("See the journeys", "/journeys")], [k.button("Made with Crust", CRUST_HOME, "arrow")]], { gap: "sm", widths: "one-three", valign: "middle" }),
        ], { photo: "faroe-hills-mist.jpg", height: "full", valign: "bottom", tint: "medium", parallax: true, focus: { x: 50, y: 60 } }),
        k.section("background", [
          k.heading("We walk about ten kilometres a day. The rest of the time is for the water, the weather and whoever is sitting next to you.", { eyebrow: "How we travel", mark: false }),
          k.link("How a journey works", "/about"),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("background", [words(k, "Fog · Water · Stone · Slow mornings")], { width: "full", paddingY: "md" }),
        k.section("background", [reveal(k, "glassy-lake-peak.jpg", "Still Lakes, day three: the lake before breakfast.")], { width: "full", paddingY: "md" }),
        k.section("background", [
          k.stats([["8", "journeys, all on foot"], ["10 km", "a day, on average"], ["12", "people at most"], ["0", "early alarms"]], { look: "lines", size: "lg" }),
        ], { paddingY: "md" }),
        k.section("background", [
          k.columns([[k.heading("The journeys", { mark: false })], [k.link("All journeys", "/journeys", "right")]], { widths: "two-one", valign: "bottom", gap: "sm" }),
          k.raw("SidewaysGallery", { shape: "wide", images: JOURNEYS.map((j) => ({ src: img(j.photo), alt: altFor(j.photo), caption: `${j.name} · ${j.where}` })) }),
        ], { width: "full", paddingY: "lg" }),
        k.section("background", [
          k.heading("A day on the water", { eyebrow: "On a journey", mark: false }),
          k.raw("PinnedStory", {
            src: img("misty-lake-house.jpg"),
            alt: altFor("misty-lake-house.jpg"),
            titleLevel: "h3",
            side: "left",
            steps: [
              { title: "Morning", text: "Coffee on the jetty while the fog lifts. Nobody hurries; the boat waits for the light." },
              { title: "Midday", text: "Four hours along the shore, lunch in a boathouse, a swim for anyone who wants one." },
              { title: "Afternoon", text: "Free time: read, sleep, sketch, or walk on alone with a map we've marked for you." },
              { title: "Evening", text: "Dinner at one long table, cooked from what the valley grows that week." },
            ],
          }),
        ], { width: "full", paddingY: "lg" }),
        k.section("surface", [
          k.heading("Three ways to start", { mark: false }),
          k.spacer("xs"),
          k.grid([
            { title: "A weekend by the sea", text: "Two nights, two coast walks, one long lunch. For a first taste of travelling slowly.", photo: "foggy-beach.jpg", link: ["See weekends", "/journeys"] },
            { title: "A week in the mountains", text: "Six days between two lakes, with one high day for anyone who wants it.", photo: "pond-grey-mountain.jpg", link: ["See mountain weeks", "/journeys"] },
            { title: "Islands by boat", text: "Short crossings, short walks, and a different island to sleep on each night.", photo: "lighthouse-at-sea.jpg", link: ["See island journeys", "/journeys"] },
          ], { columns: "3", background: "background" }),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.quote("I walked less than I do at home and saw more than I have in years. I still think about that first morning on the jetty.", "Ines Duarte", "Still Lakes, 2026", { align: "center" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.section("surface", [
          k.columns([
            [k.image("misty-road.jpg")],
            [
              k.heading("Why we never start before nine", { eyebrow: "Our one rule", mark: false }),
              k.text("The best light on a northern lake comes slowly, and so do the best conversations. A late start costs nothing and changes the whole day."),
              k.link("About Stillwater", "/about"),
            ],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], {}),
        k.linkedSection("made-with-crust"),
      ],
    },
  };
}

function journeys(): Page {
  const k = kit("journeys");
  const pair = (file: string, title: string, line: string) => [k.image(file), k.heading(title, { level: "h3", mark: false }), k.text(line)];
  return {
    path: "/journeys",
    title: "Journeys",
    description: "Eight slow walking journeys on quiet coasts, lakes and islands: where they go, how long they take and when they run.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Eight journeys, all on foot", { eyebrow: "Journeys", mark: false }),
          k.text("Each one is planned around water and weather, with short walking days and nights in small, quiet places."),
        ], { paddingY: "xl" }),
        k.section("background", [
          k.overlay("cold-lake-rocks.jpg", "Still Lakes", "Six days in western Norway, from one mirror-flat lake to the next. Our first journey, and still the one people come back for.", { height: "large", level: "h2" }),
        ], { paddingY: "sm" }),
        k.section("background", [k.columns([
          pair("grey-pebble-shore.jpg", "The Grey Coast", "Seven days on the Faroe Islands: cliffs, sheep, and lunch wherever the wind drops."),
          pair("pond-grey-mountain.jpg", "Two Lakes", "Six days in the Highlands between two lochs, with one high day for anyone who wants it."),
        ], { gap: "xl" })], {}),
        k.section("background", [words(k, "Fjords · Islands · Long tables", "right")], { width: "full", paddingY: "md" }),
        k.section("background", [
          k.columns([
            [k.heading("When they run", { mark: false }), k.text("Prices include every night, breakfast and dinner, boats and a guide who knows the way. Flights are yours to book.")],
            [
              k.table("Journeys in 2027", [
                ["Journey", "Days", "Months", "From"],
                ["Still Lakes", "6", "May to September", "€1,950"],
                ["Island Mornings", "4", "April to October", "€1,280"],
                ["The Grey Coast", "7", "June to August", "€2,400"],
                ["Cliff Paths", "5", "April to October", "€1,600"],
                ["High Ridge", "8", "November to March", "€2,900"],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("made-with-crust"),
      ],
    },
  };
}

function about(): Page {
  const k = kit("about");
  return {
    path: "/about",
    title: "About",
    description: "Stillwater is a small company that plans slow walking journeys. How a journey works and the questions people ask first.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.columns([
            [
              k.h1("A small company for slow journeys", { eyebrow: "About", mark: false }),
              k.text("Stillwater plans walking journeys for people who would rather see one valley well than five in a hurry. Groups are small, days are short, and every place we stay is one we'd go back to ourselves."),
              k.link("See the journeys", "/journeys"),
            ],
            [k.image("calm-lake-hills.jpg")],
          ], { widths: "equal", valign: "middle", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.section("dark", [
          k.heading("The fog lifts when it lifts. We plan the day around that.", { display: true, mark: false }),
        ], { photo: "stone-outcrop-grey-sea.jpg", tint: "strong", height: "medium", valign: "bottom" }),
        k.section("background", [
          k.columns([
            [k.heading("Questions people ask", { mark: false })],
            [
              k.accordion([
                ["How fit do I need to be?", "If you can walk for three hours with breaks, you can join any journey. The one high day on each trip is always optional."],
                ["What if the weather is bad?", "It often is, a little. We carry spare routes for every day, and some of the best photos happen in the rain."],
                ["Can I come alone?", "Most people do. Rooms are single unless you ask to share."],
                ["Is Stillwater real?", "No. Stillwater is a made-up company, and this is a demo site made with Crust to show what it can do."],
              ]),
            ],
          ], { widths: "one-two", gap: "xl" }),
        ], { paddingY: "xl" }),
        k.linkedSection("made-with-crust"),
      ],
    },
  };
}

function credits(): Page {
  const k = kit("photos");
  return {
    path: "/photos",
    title: "Photo credits",
    description: "Who took the photos on this demo site. All are from Burst, Shopify's free stock photo library.",
    puck: {
      root: { props: {} },
      content: [
        k.section("background", [
          k.h1("Photo credits", { eyebrow: "Thank you", mark: false }),
          k.text("Every photo on this demo site comes from Burst, Shopify's free stock photo library, and is used under its licence. Thank you to the photographers."),
          k.raw("Text", { text: creditList(), align: "left", tone: "default" }),
        ], { width: "narrow", paddingY: "xl" }),
        k.linkedSection("made-with-crust"),
      ],
    },
  };
}

/** The strip at the foot of every page: this site was made with Crust. */
function madeWithCrust() {
  const k = kit("crust");
  return {
    id: "made-with-crust",
    name: "Made with Crust",
    content: [
      k.section("dark", [
        k.columns([
          [k.heading("This site was made with Crust", { eyebrow: "A demo", mark: false })],
          [k.text("Stillwater isn't real. Its site is a Crust template with new photos, published as plain, fast pages.", { tone: "default" }), k.button("Make a site like this", CRUST_HOME)],
        ], { widths: "two-one", valign: "bottom", gap: "xl" }),
      ], { paddingY: "xl" }),
    ] as Block[],
  };
}

function chrome(): SiteChrome {
  return {
    header: {
      show: true,
      logo: { text: SITE_NAME, imageSrc: "", imageAlt: "" },
      menu: [
        { label: "Journeys", href: "/journeys" },
        { label: "About", href: "/about" },
        { label: "Photos", href: "/photos" },
      ],
      cta: { label: "", href: "" },
      sticky: false,
      style: "background",
      layout: "classic",
      overHero: true,
    },
    footer: {
      show: true,
      text: "Stillwater is a made-up company. This demo site was made with Crust; the photos are from Burst.",
      columns: [
        { title: "Stillwater", links: [{ label: "Journeys", href: "/journeys" }, { label: "About", href: "/about" }, { label: "Photo credits", href: "/photos" }] },
        { title: "Crust", links: [{ label: "Make a site like this", href: CRUST_HOME }] },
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
      kind: "notFound",
      title: "Page not found",
      content: [
        k.section("background", [
          k.heading("Lost in the fog", { level: "h1", display: true, eyebrow: "Page not found", mark: false }),
          k.raw("Text", { text: richParagraphs("This address doesn't lead anywhere. The journeys are a click away."), align: "left", tone: "muted" }),
          k.spacer("sm"),
          k.columns([[k.button("Go to the home page", "/")], [k.button("See the journeys", "/journeys", "arrow")]], { gap: "sm", widths: "one-three", valign: "middle" }),
        ], { width: "narrow", paddingY: "xl", height: "medium" }),
      ],
    },
  ];
}

export const showcaseSite = {
  name: SITE_NAME,
  baseUrl: BASE_URL,
  tokens: () => lookTokens(look),
  chrome,
  pages: () => [home(), journeys(), about(), credits()],
  sections: () => [madeWithCrust()],
  designs,
};
