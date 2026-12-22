/**
 * The starter templates: Harbour, Signal, Corner and (F105) Showcase. First made in F049–F053;
 * rebuilt in F084 on the Milestone 8 layer (Style library looks, bundled
 * fonts, display headings and labels, sections v2, the new blocks, post /
 * blog / 404 designs, header and footer v2) with full-length pages and
 * finished copy for a made-up business each. Snapshot:
 * design/f084-starter-rebuild-v1.html.
 *
 * Photos are the owner's picks (F052/F053, CC0, credited in
 * photos/CREDITS.md). Every made-up word, figure, price and photo is marked
 * "to replace" (F046), so a buyer can't publish it by accident.
 *
 * `npm run build:starters` writes templates/<id>.crust from this file; the
 * starter-template test fails if a committed file is out of date.
 */
import { applyLook, defaultTokens, findLook, makeTemplate, markChromeSamples, type SiteTokens, type Template, type TemplateSource } from "@crust/blocks";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { clinicParts } from "./clinic";
import { communityParts } from "./community";
import { cornerParts } from "./corner";
import { harbourParts } from "./harbour";
import type { StarterParts } from "./parts";
import { launchParts } from "./launch";
import { portfolioParts } from "./portfolio";
import { clinicPhotos, communityPhotos, cornerPhotos, harbourPhotos, launchPhotos, portfolioPhotos, showcasePhotos, signalFramedPhotos, signalLogos, tradesPhotos, writerPhotos, stayPhotos, gatherPhotos, academyPhotos, bistroPhotos, counselPhotos, type Photo } from "./photo-sets";
import { showcaseParts } from "./showcase";
import { stayParts } from "./stay";
import { gatherParts } from "./gather";
import { academyParts } from "./academy";
import { bistroParts } from "./bistro";
import { counselParts } from "./counsel";
import { counselColour } from "./counsel-colour";
import { tradesParts } from "./trades";
import { signalParts } from "./signal";
import { toBase64 } from "./standins";
import { writerParts } from "./writer";

export interface StarterSpec {
  /** File name: templates/<id>.crust */
  id: string;
  name: string;
  description: string;
  siteName: string;
  /** F134, F135: the site language (dates follow it); "en" when not set. */
  language?: string;
  /** The Style library look (F072) and colour variation the template uses. */
  look: { id: string; variation: string };
  motion: "off" | "subtle" | "lively";
  /** F133: section styles this template sets beyond the look's (a band colour of its own). */
  sectionStyles?: Partial<NonNullable<SiteTokens["sectionStyles"]>>;
  photos: Photo[];
  parts: StarterParts;
}

/** A Style library look applied to the default tokens, with the template's motion. */
export function lookTokens(s: Pick<StarterSpec, "look" | "motion" | "sectionStyles">): SiteTokens {
  const look = findLook(s.look.id);
  const variation = look?.variations.find((v) => v.id === s.look.variation);
  if (!look || !variation) throw new Error(`No look ${s.look.id} · ${s.look.variation}`);
  const tokens = applyLook(defaultTokens, look, variation);
  return {
    ...tokens,
    style: { ...tokens.style!, motion: s.motion },
    ...(s.sectionStyles ? { sectionStyles: { ...tokens.sectionStyles!, ...s.sectionStyles } } : {}),
  };
}

export const harbour: StarterSpec = {
  id: "harbour",
  name: "Harbour",
  description: "Calm and editorial, for architects, interior designers and studios: a headline beside one framed photo, three hard facts under them, projects as one large photo and two small, prices and a journal. Instrument Serif on warm stone, deep green.",
  siteName: "Harbour Studio",
  look: { id: "gallery", variation: "moss" },
  motion: "subtle",
  photos: harbourPhotos,
  parts: harbourParts,
};

export const signal: StarterSpec = {
  id: "signal",
  name: "Signal",
  description: "Bold and confident, for agencies, product studios and events: a large statement to open, named work, client logos, services in three columns and fixed prices. Paper and signal orange, Schibsted Grotesk with mono labels.",
  siteName: "Signal & Co",
  look: { id: "nordic", variation: "flare" },
  motion: "lively",
  photos: [...signalFramedPhotos, ...signalLogos],
  parts: signalParts,
};

export const corner: StarterSpec = {
  id: "corner",
  name: "Corner",
  description: "Warm and local, for bakeries, cafés, shops and makers: one wide photo with the headline beneath, the menu as one large photo and two small, workshops with prices, and the address set large. Fraunces on cream, terracotta.",
  siteName: "Corner Workshop",
  look: { id: "bistro", variation: "crust" },
  motion: "subtle",
  photos: cornerPhotos,
  parts: cornerParts,
};

/** F105: the flagship template; F123: Direction B "Framed", on the Journal look in Bone with its own photos. */
export const showcase: StarterSpec = {
  id: "showcase",
  name: "Showcase",
  description: "Quiet and exact, for photographers, architects and studios: one wide photograph to open, a gallery of work, one photograph that opens as you scroll, and a clear price. Newsreader and Inter Tight on bone, in black.",
  siteName: "Northlight",
  look: { id: "journal", variation: "bone" },
  motion: "lively",
  photos: showcasePhotos,
  parts: showcaseParts,
};

/** F124: a freelance designer's portfolio, Direction B "Framed" on the Maison look. */
export const portfolio: StarterSpec = {
  id: "portfolio",
  name: "Portfolio",
  description: "Quiet and framed, for freelance designers, developers, illustrators and writers: a big headline with one photo beside it, selected work, a clients table and a contact form. Bodoni on warm paper, bordeaux.",
  siteName: "Tavi Marsh Design",
  look: { id: "maison", variation: "bordeaux" },
  motion: "subtle",
  photos: portfolioPhotos,
  parts: portfolioParts,
};

/** F125: Direction B "Framed" (F123) for a clinic: Clinic look, Sage. */
export const clinic: StarterSpec = {
  id: "clinic",
  name: "Clinic",
  description: "Calm and clear, for physios, dentists, therapists and yoga studios: a big headline beside one framed photo, three facts under them, treatments, prices, the team and an enquiry form. Plus Jakarta Sans on sage.",
  siteName: "Alder Row Physiotherapy",
  look: { id: "clinic", variation: "sage" },
  motion: "subtle",
  photos: clinicPhotos,
  parts: clinicParts,
};


/** F128: for small software makers, Direction B "Framed" on the Studio look, Paper. */
export const launch: StarterSpec = {
  id: "launch",
  name: "Launch",
  description: "Light and plain, for small software makers and side projects: a big headline with three facts beside one tall photo, features, three prices and a changelog. Crisp type with mono labels, black on white.",
  siteName: "Tidemark",
  look: { id: "studio", variation: "paper" },
  motion: "subtle",
  photos: launchPhotos,
  parts: launchParts,
};
/** F126: Direction B "Framed" (F123) for local trades: Atelier look, Clay. */
export const trades: StarterSpec = {
  id: "trades",
  name: "Local trades",
  description: "Sturdy and friendly, for plumbers, electricians, cleaners, gardeners and movers: a big headline beside what common jobs cost, services, the areas you cover and a quote form. Warm clay tones with a burnt-orange accent.",
  siteName: "Hartley & Pike",
  look: { id: "atelier", variation: "clay" },
  motion: "subtle",
  photos: tradesPhotos,
  parts: tradesParts,
};
/** F127: Direction B "Framed" (F123) for charities, clubs, schools and places of worship: Playground look, Sunny. */
export const community: StarterSpec = {
  id: "community",
  name: "Community",
  description: "Warm and welcoming, for charities, clubs, schools and places of worship: a large statement to open, the week at a glance, what you do, ways to help, a donate button and a news page. Friendly rounded type on warm cream.",
  siteName: "Little Orchard Community Garden",
  look: { id: "playground", variation: "sunny" },
  motion: "subtle",
  photos: communityPhotos,
  parts: communityParts,
};


/** F129: Direction B "Framed" for writers and newsletters: Heritage · Parchment, a reading look. */
export const writer: StarterSpec = {
  id: "writer",
  name: "Writer",
  description: "For writers, journalists and newsletters, posts first: a large statement, your latest posts straight away, an about page and a subscribe form. Cormorant Garamond and Lora on warm paper.",
  siteName: "The Slow Letter",
  look: { id: "heritage", variation: "parchment" },
  motion: "subtle",
  photos: writerPhotos,
  parts: writerParts,
};

/** F131: Direction B "Framed" for guesthouses and B&Bs: Hedgerow look (Prata over Manrope), booking by enquiry. */
export const stay: StarterSpec = {
  id: "stay",
  name: "Stay",
  description: "Quiet and rural, for guesthouses, B&Bs and small holiday lets: one wide photo with the headline beneath, rooms with prices, breakfast, walks from the door, house rules and an enquiry form. Prata on leaf green, with one chartreuse.",
  siteName: "Wren Hollow",
  look: { id: "hedgerow", variation: "hedge" },
  motion: "subtle",
  photos: stayPhotos,
  parts: stayParts,
};

/** F132: Direction B "Framed" for fairs, festivals and other events: Paste-up look (League Gothic over Newsreader), tickets reserved by form and paid at the door. */
export const gather: StarterSpec = {
  id: "gather",
  name: "Gather",
  description: "Loud and printed, for fairs, festivals and one-off events: the date and the place as the headline beside the first day's programme, who is there, tickets and prices, how to get in, and a form to apply for a table. League Gothic on white with mint bands and teal buttons.",
  siteName: "Folio Fair",
  look: { id: "pasteup", variation: "mint" },
  motion: "subtle",
  // Mint bands for the openings and "Dark" sections; "Primary" stays the teal.
  sectionStyles: { dark: { bg: "#9BE3C4", button: "inverse" } },
  photos: gatherPhotos,
  parts: gatherParts,
};

/** F133: Direction B "Framed" for schools, courses and workshops: Werkstatt look (Jost over Karla), a blackboard base with a putty band and a blue field, applications by form. */
export const academy: StarterSpec = {
  id: "academy",
  name: "Academy",
  description: "Square and plain, for small schools, courses and workshops: a big headline beside one black-and-white photo, three facts under them, the courses one by one, tutors, term dates and fees in ruled tables, and an application form. Jost on a blackboard ground with a yellow.",
  siteName: "Kiln Lane School of Making",
  look: { id: "werkstatt", variation: "blackboard" },
  motion: "subtle",
  // Two bands of their own: Putty for "Dark" sections, a blue field for "Primary" ones.
  sectionStyles: { dark: { bg: "#D2C9B9", button: "inverse" }, primary: { bg: "#2351DE", button: "inverse" } },
  photos: academyPhotos,
  parts: academyParts,
};

/** F134: a restaurant: the Spore look in its Lamp colourway (warm near-black, one ochre), Young Serif over Instrument Sans, public-domain paintings, booking by form. Opens on the widest painting, then tonight's menu. */
export const bistro: StarterSpec = {
  id: "bistro",
  name: "Bistro",
  description: "Warm and dark, for neighbourhood restaurants: a wide painting with the headline and booking button under it, this week's menu as rows with prices, menus with allergens written out, drinks, the kitchen, a private room and a booking form. Young Serif on near-black with ochre.",
  siteName: "Lamp Street",
  language: "en-GB",
  look: { id: "spore", variation: "lamp" },
  motion: "subtle",
  // One raised warm band for "Dark" sections; "Primary" stays the ochre.
  sectionStyles: { dark: { bg: "#1D1611", button: "solid" } },
  photos: bistroPhotos,
  parts: bistroParts,
};

/** F135: for small law and advisory practices: Almanac look, facts first (the fixed fees beside the headline). */
export const counsel: StarterSpec = {
  id: "counsel",
  name: "Counsel",
  description: "Clear and ruled, for small law, accounting and advisory practices: a headline beside a sheet of fixed fees, services and hours in ruled tables, the people, what happens at a first meeting, five guides and an enquiry form. Hanken Grotesk over Newsreader with mono figures.",
  siteName: "Tidewell Law",
  language: "en-GB",
  look: { id: "almanac", variation: counselColour },
  motion: "off",
  photos: counselPhotos,
  parts: counselParts,
};

export const starters: StarterSpec[] = [harbour, signal, corner, showcase, portfolio, clinic, launch, trades, community, writer, stay, gather, academy, bistro, counsel];

const photoDir = join(dirname(fileURLToPath(import.meta.url)), "photos");

/** The template's source, as the builder would collect it from a site. */
export function starterSource(s: StarterSpec): TemplateSource {
  return {
    site: { name: s.siteName, language: s.language ?? "en" },
    tokens: lookTokens(s),
    chrome: s.parts.chrome(),
    pages: s.parts.pages(),
    sections: s.parts.sections(),
    layouts: [],
    blog: s.parts.blog,
    posts: s.parts.posts(),
    designs: s.parts.designs(),
    media: s.photos.map(({ file, alt, width, height, focus }) => ({ file, alt, width, height, ...(focus ? { focus } : {}) })),
  };
}

/** The finished template. The date is fixed so a rebuilt file is identical. */
export async function buildStarter(s: StarterSpec): Promise<Template> {
  const source = starterSource(s);
  // F137: the header, top bar and footer words about the made-up business are marked "to replace" too.
  const { template, missing } = await makeTemplate({ name: s.name, description: s.description }, { ...source, chrome: markChromeSamples(source.chrome) }, async (file) => {
    const p = s.photos.find((x) => x.file === file);
    return p ? toBase64(await readFile(join(photoDir, p.path))) : null;
  }, new Date("2026-11-03T00:00:00Z"));
  if (missing.length) throw new Error(`Missing images: ${missing.join(", ")}`);
  return template;
}
