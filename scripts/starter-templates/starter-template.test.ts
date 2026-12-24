import { checkDesign, config, countPlaceholders, findBundledFont, findChromePlaceholders, findFontPair, matchingLook, readTemplate, type Template } from "@crust/blocks";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { gallerySources } from "../../apps/admin/src/templates/sources";
import { iconData } from "../../packages/blocks/src/icons-data";
import { findFiller } from "../../packages/render/src/template-check";
import { cropsGroup, gradientGroup, sectionKind, slotsGroup, varietyGroup } from "../../packages/render/src/template-strict";
import { buildStarter, corner, harbour, showcase, signal, starters } from "./starter";
import { png, standIn } from "./standins";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

type Block = { type: string; props: Record<string, unknown> };
/** A Text block that is nothing but links (a quiet link, or a footer's list of links). */
const isLinksOnly = (text: unknown) => {
  const blocks = (text as { blocks?: { type: string; children?: { href?: string }[] }[] })?.blocks;
  return !!blocks?.length && blocks.every((b) => b.type === "p" && b.children?.length === 1 && !!b.children[0]!.href);
};
/** Every block, nested ones included (sections, columns, tabs…). */
function allBlocks(content: unknown): Block[] {
  const out: Block[] = [];
  const walk = (list: unknown) => {
    if (!Array.isArray(list)) return;
    for (const b of list as Block[]) {
      if (!b || typeof b !== "object" || typeof b.type !== "string") continue;
      out.push(b);
      for (const v of Object.values(b.props ?? {})) if (Array.isArray(v) && v.some((x) => x && typeof x === "object" && "type" in x)) walk(v);
    }
  };
  walk(content);
  return out;
}

/** Blocks whose words or photos describe the made-up business, and the field that must be marked. */
const MUST_MARK: Record<string, string> = {
  Image: "src",
  Gallery: "images",
  Grid: "items",
  CardSlider: "items",
  Slideshow: "slides",
  IconList: "items",
  Accordion: "items",
  Stats: "items",
  Pricing: "plans",
  Tabs: "tabs",
  Table: "rows",
  LogoRow: "logos",
  Quote: "text",
  ImageOverlay: "imageSrc",
  // F105: the Showpieces blocks (F103, F104).
  ImageReveal: "src",
  MovingWords: "text",
  SidewaysGallery: "images",
  PinnedStory: "src",
};

const PAGES: Record<string, { paths: string[]; menu: string[]; contact: string; blog: string; posts?: number; strip?: string }> = {
  harbour: { paths: ["/", "/about", "/services", "/work", "/contact"], menu: ["Studio", "Services", "Projects", "Journal", "Contact"], contact: "/contact", blog: "Journal" },
  signal: { paths: ["/", "/work", "/services", "/about", "/contact"], menu: ["Work", "Services", "Studio", "Notes", "Contact"], contact: "/contact", blog: "Notes" },
  corner: { paths: ["/", "/menu", "/workshops", "/about", "/visit"], menu: ["Menu", "Workshops", "Our story", "News", "Visit us"], contact: "/visit", blog: "News" },
  portfolio: { paths: ["/", "/work", "/about", "/contact"], menu: ["Work", "About", "Contact"], contact: "/contact", blog: "Notes" },
  clinic: { paths: ["/", "/treatments", "/team", "/book"], menu: ["Treatments", "Team"], contact: "/book", blog: "News", strip: "book-strip" },
  trades: { paths: ["/", "/services", "/areas", "/quote"], menu: ["Services", "Areas"], contact: "/quote", blog: "Tips", strip: "quote-strip" },
  community: { paths: ["/", "/our-work", "/get-involved"], menu: ["Our work", "Get involved", "News"], contact: "/get-involved", blog: "News", strip: "join-strip" },
  writer: { paths: ["/", "/about", "/subscribe"], menu: ["Posts", "About"], contact: "/subscribe", blog: "Posts", strip: "subscribe-strip", posts: 4 },
  stay: { paths: ["/", "/rooms", "/breakfast", "/the-area", "/your-stay", "/about", "/book"], menu: ["Rooms", "Breakfast", "The area", "Your stay", "About", "Journal"], contact: "/book", blog: "Journal", strip: "book-strip", posts: 5 },
  gather: { paths: ["/", "/programme", "/makers", "/tickets", "/travel", "/exhibit", "/about"], menu: ["Programme", "Makers", "Travel", "Exhibit", "About", "News"], contact: "/tickets", blog: "News", strip: "tickets-strip", posts: 5 },
  academy: { paths: ["/", "/courses", "/tutors", "/dates", "/fees", "/apply", "/visit"], menu: ["Courses", "Tutors", "Dates", "Fees", "Visit", "News"], contact: "/apply", blog: "News", strip: "apply-strip", posts: 5 },
  bistro: { paths: ["/", "/menu", "/drinks", "/kitchen", "/private-dining", "/visit", "/book"], menu: ["Menu", "Drinks", "The kitchen", "Private dining", "Visit"], contact: "/book", blog: "Notes", strip: "book-strip", posts: 5 },
  counsel: { paths: ["/", "/services", "/fees", "/people", "/first-meeting", "/contact"], menu: ["Services", "Fees", "People", "First meeting", "Guides"], contact: "/contact", blog: "Guides", strip: "book-strip", posts: 5 },
  showcase: { paths: ["/", "/work", "/studio", "/contact"], menu: ["Work", "Studio", "Journal", "Contact"], contact: "/contact", blog: "Journal" },
  launch: { paths: ["/", "/features", "/pricing", "/contact"], menu: ["Features", "Pricing", "Changelog", "Contact"], contact: "/contact", blog: "Changelog", posts: 3, strip: "download-strip" },
};

describe.each(starters)("starter template $name (F049–F053, rebuilt in F084)", (spec) => {
  let template: Template;
  const plan = PAGES[spec.id]!;

  it("the committed file is up to date and opens like any template", async () => {
    const text = await readFile(join(root, "templates", `${spec.id}.crust`), "utf8");
    expect(text).toBe(`${JSON.stringify(await buildStarter(spec))}\n`);
    const read = readTemplate(text, config.components);
    expect(read.problems).toEqual([]);
    template = read.template!;
  });

  it("has pages that fit the business, a journal with two posts and the linked contact strip (F084)", () => {
    expect(template.pages.map((p) => p.path)).toEqual(plan.paths);
    expect(template.header.menu.map((m) => m.label)).toEqual(plan.menu);
    // D-13: no menu link with the same words as the button beside it, so nothing is said twice.
    const cta = template.header.cta;
    if (cta) for (const m of template.header.menu) expect(m.label.toLowerCase(), m.label).not.toBe(cta.label.toLowerCase());
    for (const m of template.header.menu) expect(m.href === "/blog" || plan.paths.includes(m.href), m.href).toBe(true);
    expect(template.blog.title).toBe(plan.blog);
    expect(template.posts).toHaveLength(plan.posts ?? 2);
    expect(template.sections.map((s) => s.id)).toContain(plan.strip ?? "contact-strip");
    for (const page of template.pages.filter((p) => p.path !== plan.contact)) {
      expect(allBlocks(page.puck.content).some((b) => b.type === "LinkedSection" && b.props.section === (plan.strip ?? "contact-strip")), page.path).toBe(true);
    }
    expect(allBlocks(template.pages.find((p) => p.path === plan.contact)!.puck.content).some((b) => b.type === "ContactForm")).toBe(true);
  });

  it("uses its Style library look, with bundled fonts and motion (F084)", () => {
    const match = matchingLook(template.tokens);
    expect(match?.look.id).toBe(spec.look.id);
    expect(match?.variation.id).toBe(spec.look.variation);
    const pair = findFontPair(template.tokens.fonts)!;
    expect(findBundledFont(pair.heading)).toBeDefined();
    expect(template.tokens.style?.motion).toBe(spec.motion);
  });

  it("is full length: Home has 8 or more sections, other pages 3 or more", () => {
    expect(template.pages[0]!.puck.content.length).toBeGreaterThanOrEqual(8);
    for (const page of template.pages.slice(1).filter((p) => p.path !== plan.contact)) expect(page.puck.content.length, page.path).toBeGreaterThanOrEqual(4);
    const kinds = new Set((template.pages[0]!.puck.content as Block[]).map((b, i) => sectionKind(b, i)));
    expect(kinds.size).toBeGreaterThanOrEqual(6);
  });

  it("passes the stricter check (F083): no empty slots, matching crops, variety, readable gradients", () => {
    for (const group of [slotsGroup(template), cropsGroup(template), varietyGroup(template), gradientGroup(template)]) {
      expect(group.items.filter((i) => i.status === "fail"), group.title).toEqual([]);
    }
  });

  it("has finished copy, no filler, and marks every made-up word and photo to replace", () => {
    const parts = [...template.pages.map((p) => p.puck.content), ...template.posts.map((p) => p.puck.content), ...template.sections.map((s) => s.content)];
    for (const content of parts) {
      expect(findFiller(content)).toEqual([]);
      for (const b of allBlocks(content)) {
        if (b.type === "Text" && !isLinksOnly(b.props.text)) expect(b.props.placeholder, `Text ${b.props.id}`).toContain("text");
        if (MUST_MARK[b.type]) expect(b.props.placeholder, `${b.type} ${b.props.id}`).toContain(MUST_MARK[b.type]);
        if (b.type === "Section" && b.props.imageSrc) expect(b.props.placeholder, "Section photo").toContain("imageSrc");
      }
    }
    const words = JSON.stringify(template.pages);
    for (const old of ["One line on this service", "Project name, the client, the year", "A sentence a happy client said", "Replace me"]) expect(words).not.toContain(old);
    expect(countPlaceholders(template.pages[0]!.puck.content)).toBeGreaterThanOrEqual(8);
  });

  it("marks the made-up words in the header, top bar and footer to replace (F137)", () => {
    const { header, footer } = template;
    const listed = findChromePlaceholders({ header, footer }).map((p) => p.path);
    const expected = ["header.logo.text"];
    if (header.topBar?.show) expected.unshift("header.topBar.text", "header.topBar.contact");
    if (footer.kind === "blocks") {
      // A linked section's blocks carry their own marks (checked above).
      expect(footer.placeholder).toBeUndefined();
    } else {
      expected.push("footer.text");
      footer.columns.forEach((c, i) =>
        c.links.forEach((l, j) => {
          if (/^(mailto|tel):/.test(l.href)) expected.push(`footer.columns.${i}.links.${j}.label`);
        }),
      );
    }
    expect(listed).toEqual(expected);
  });

  it.runIf(spec === corner)("lists the top bar's message and email (F137)", () => {
    expect(template.header.placeholder).toEqual([template.header.topBar!.text, "hello@corner.example", "Corner Workshop"]);
  });

  it("uses only icons cRust has, so no icon is left blank", () => {
    const parts = [...template.pages.map((p) => p.puck.content), ...template.posts.map((p) => p.puck.content), ...template.sections.map((s) => s.content)];
    const known = (name: unknown) => name === "numbers" || name === "" || name === undefined || Object.hasOwn(iconData, String(name));
    for (const content of parts) {
      for (const b of allBlocks(content)) {
        if (b.type === "Icon") expect(known(b.props.icon), `Icon ${String(b.props.icon)}`).toBe(true);
        if (b.type === "IconList") {
          expect(known(b.props.icon), `IconList ${String(b.props.icon)}`).toBe(true);
          for (const i of (b.props.items as { icon?: string }[]) ?? []) expect(known(i.icon), `IconList item ${String(i.icon)}`).toBe(true);
        }
      }
    }
  });

  it("ships its own post, blog and Page not found designs (F082)", () => {
    expect((template.designs ?? []).map((d) => d.kind).sort()).toEqual(["blog", "notFound", "post"]);
    for (const d of template.designs!) expect(checkDesign({ ...d, savedAt: "2026-11-03T00:00:00.000Z" }), d.kind).toEqual([]);
  });

  it("uses only its credited photos, each described (F052, F053, F084)", async () => {
    const credits =
      (await readFile(join(root, "scripts/starter-templates/photos/CREDITS.md"), "utf8")) +
      (await readFile(join(root, "ASSET_LICENSES.md"), "utf8")).replace(/`[^`]*\/([^/`]+)`/g, "| $1 |");
    expect(template.media.map((m) => m.file).sort()).toEqual(spec.photos.map((p) => p.file).sort());
    for (const m of template.media) {
      expect(credits, `${m.file} credited`).toContain(`| ${m.file} |`);
      expect(m.alt).not.toMatch(/stand-in/i);
      const bytes = Buffer.from(m.data, "base64");
      if (m.file.endsWith(".png")) {
        expect([...bytes.subarray(0, 4)], `${m.file} is a PNG`).toEqual([0x89, 0x50, 0x4e, 0x47]);
        expect(m.alt.length).toBeGreaterThan(2);
      } else {
        expect([...bytes.subarray(0, 3)], `${m.file} is a JPEG`).toEqual([0xff, 0xd8, 0xff]);
        expect(m.alt.length).toBeGreaterThan(20);
      }
      expect(bytes.length, `${m.file} size`).toBeLessThan(400_000);
      expect(Math.max(m.width, m.height)).toBeLessThanOrEqual(1920);
    }
    for (const part of [...template.pages, ...template.posts]) {
      for (const b of allBlocks(part.puck.content)) if (b.type === "Image") expect(String(b.props.src)).toMatch(/^\/media\/.+\.jpg$/);
    }
    for (const p of template.posts) {
      expect(p.cover).toMatch(/^\/media\/.+\.jpg$/);
      expect(p.coverAlt.length).toBeGreaterThan(20);
    }
  });

  it("puts text on a photo only under a tint (F053)", () => {
    for (const part of [...template.pages, ...template.sections.map((s) => ({ puck: { content: s.content } }))]) {
      for (const b of allBlocks(part.puck.content)) {
        if ((b.type === "Section" || b.type === "ImageOverlay") && b.props.imageSrc) expect(["light", "medium", "strong"]).toContain(b.props.tint);
      }
    }
  });

  it.runIf(spec === harbour)("opens on a type-led split with a framed photo and three facts, and shows projects as one large photo and two small (F123)", () => {
    const home = template.pages[0]!.puck.content as Block[];
    expect(home[0]!.props).toMatchObject({ background: "background", entrance: "rise" });
    expect(home[0]!.props.imageSrc).toBe("");
    const opening = allBlocks([home[0]!]);
    expect(opening.find((b) => b.type === "Heading" && b.props.level === "h1")).toBeTruthy();
    expect(opening.find((b) => b.type === "Image")!.props).toMatchObject({ shape: "square" });
    expect(opening.find((b) => b.type === "Stats")!.props).toMatchObject({ look: "lines" });
    expect(template.header.overHero).toBeFalsy();
    const all = allBlocks(home);
    expect(all.some((b) => b.type === "CardSlider" || b.type === "Slideshow" || b.type === "Tabs")).toBe(false);
    expect(all.some((b) => b.type === "ImageReveal")).toBe(true);
    expect(template.tokens.radius).toBe(2);
    expect(allBlocks(template.pages.find((p) => p.path === "/services")!.puck.content).some((b) => b.type === "Pricing")).toBe(true);
  });

  it.runIf(spec === signal)("opens words first with no picture, brings the work in next, keeps logos still, lists services in columns and closes on one big line (F123, F130)", () => {
    const home = template.pages[0]!.puck.content as Block[];
    expect(home[0]!.props).toMatchObject({ background: "background", height: "medium", entrance: "rise" });
    expect(home[0]!.props.imageSrc).toBe("");
    const opening = allBlocks([home[0]!]);
    expect(opening.find((b) => b.type === "Heading" && b.props.level === "h1")).toBeTruthy();
    expect(template.header.overHero).toBeFalsy();
    expect(template.footer).toMatchObject({ kind: "blocks", section: "site-footer" });
    expect(template.sections.map((s) => s.id)).toContain("site-footer");
    const all = allBlocks(home);
    expect(all.some((b) => ["CardSlider", "Slideshow", "Tabs", "ImageReveal", "ImageOverlay"].includes(b.type))).toBe(false);
    const logos = all.find((b) => b.type === "LogoRow")!;
    expect(logos.props.moving).toBeUndefined();
    expect((logos.props.logos as { src: string }[]).every((l) => l.src.endsWith(".png"))).toBe(true);
    const strip = template.sections.find((s) => s.id === "contact-strip")!;
    const band = strip.content[0] as Block;
    expect(band.props.background).toBe("dark");
    expect(allBlocks([band]).find((b) => b.type === "Heading")!.props).toMatchObject({ size: "display" });
    expect(template.tokens.radius).toBe(2);
    expect(JSON.stringify([template.pages, template.sections, template.header, template.footer, template.posts])).not.toMatch(/\+44|PHONE|Unit 4/);
  });

  it.runIf(spec === corner)("opens on one wide photo with the headline beneath, sets the address very large, closes on the one dark band and keeps its menu and hours (F123, F130)", () => {
    const home = template.pages[0]!.puck.content as Block[];
    expect(home[0]!.props).toMatchObject({ width: "full", imageSrc: "" });
    expect(allBlocks([home[0]!]).map((b) => b.type)).toEqual(["Section", "Image", "Image"]);
    const under = allBlocks([home[1]!]);
    expect(under.find((b) => b.type === "Heading" && b.props.level === "h1")!.props.text).toBe("Bakery, coffee and Saturday workshops on Mill Lane");
    expect(under.filter((b) => b.type === "Button")).toHaveLength(1);
    expect(template.header).toMatchObject({ layout: "stacked" });
    expect(template.header.overHero).toBeFalsy();
    expect(template.header.topBar?.text).toMatch(/7:00/);
    const all = allBlocks(home);
    expect(all.some((b) => ["CardSlider", "Slideshow", "Tabs", "ImageReveal", "ImageOverlay"].includes(b.type))).toBe(false);
    // The moment: the address set as a display heading, on its own flat section, before the closing band.
    const moment = home.findIndex((b) => b.type === "Section" && allBlocks([b]).some((x) => x.type === "Heading" && x.props.level === "h2" && x.props.size === "display" && /Mill Lane/.test(String(x.props.text))));
    expect(moment).toBeGreaterThan(1);
    expect(moment).toBe(home.length - 2);
    expect(home[moment]!.props.imageSrc).toBe("");
    expect(home[home.length - 1]!.type).toBe("LinkedSection");
    // One dark band per page: the closing strip.
    const strip = template.sections.find((x) => x.id === "contact-strip")!;
    expect((strip.content as Block[]).map((b) => b.props.background)).toEqual(["dark"]);
    for (const page of template.pages) expect((page.puck.content as Block[]).filter((b) => b.type === "Section" && b.props.background === "dark"), page.path).toEqual([]);
    expect(template.footer.style).not.toBe("primary");
    expect(template.tokens.radius).toBe(2);
    expect(template.tokens.fonts.heading).toMatch(/Fraunces/);
    expect(template.tokens.fonts.body).toMatch(/Work Sans/);
    expect(template.tokens.style).toMatchObject({ headingWeight: 600 });
    // Contacts: street and town only, no phone number, an @corner.example email.
    const words = JSON.stringify([template.pages, template.sections, template.header, template.footer, template.posts]);
    expect(words).not.toMatch(/\+353|PHONE|14 Mill/);
    expect(words).toContain("hello@corner.example");
    const tables = allBlocks(template.pages.find((p) => p.path === "/menu")!.puck.content).filter((b) => b.type === "Table");
    expect(tables.map((t) => t.props.caption)).toEqual(["Bread", "Pastry and cake", "Coffee", "Breakfast, until 11:30"]);
    for (const t of tables) for (const row of (t.props.rows as string[][]).slice(1)) expect(row[1]).toMatch(/^€\d/);
    expect(allBlocks(template.pages.find((p) => p.path === "/visit")!.puck.content).some((b) => b.type === "Table" && b.props.caption === "Opening hours")).toBe(true);
  });

  it.runIf(spec === showcase)("opens on one wide photograph with the headline beneath, leads with a gallery of work, has one image reveal as its moment, and closes on the one dark band (F123, F130)", () => {
    const home = template.pages[0]!.puck.content as Block[];
    expect(home[0]!.props).toMatchObject({ width: "full", imageSrc: "" });
    expect(allBlocks([home[0]!]).map((b) => b.type)).toEqual(["Section", "Image", "Image"]);
    expect(allBlocks([home[1]!]).find((b) => b.type === "Heading" && b.props.level === "h1")).toBeTruthy();
    // The pictures come before any long words (D-02: not Harbour's page again).
    expect(allBlocks([home[2]!]).find((b) => b.type === "Gallery")).toBeTruthy();
    expect(template.header.overHero).toBeFalsy();
    // No carousels, tabs or scroll-driven galleries; the one moment is the image reveal.
    for (const page of template.pages) {
      expect(allBlocks(page.puck.content).some((b) => ["CardSlider", "Slideshow", "Tabs", "SidewaysGallery", "PinnedStory", "MovingWords", "ImageOverlay"].includes(b.type)), page.path).toBe(false);
    }
    const all = allBlocks(home);
    expect(all.filter((b) => b.type === "ImageReveal")).toHaveLength(1);
    expect(all.find((b) => b.type === "ImageReveal")!.props).toMatchObject({ shape: "screen" });
    for (const page of template.pages.slice(1)) expect(allBlocks(page.puck.content).some((b) => b.type === "ImageReveal"), page.path).toBe(false);
    // Work is "one large photo, two smaller": two to three columns at 2/3 + 1/3, each with a visible text link.
    const work = allBlocks(template.pages.find((p) => p.path === "/work")!.puck.content);
    expect(work.filter((b) => b.type === "Columns" && (b.props.widths as { desktop: string }).desktop === "two-one" && b.props.count === "2")).toHaveLength(2);
    // One dark band per page: the closing strip.
    const strip = template.sections.find((x) => x.id === "contact-strip")!;
    expect((strip.content as Block[]).map((b) => b.props.background)).toEqual(["dark"]);
    for (const page of template.pages) expect((page.puck.content as Block[]).filter((b) => b.type === "Section" && b.props.background === "dark"), page.path).toEqual([]);
    expect(template.footer.style).not.toBe("primary");
    // The Journal look, Bone: Newsreader over Inter Tight, 2px corners.
    expect(template.tokens.radius).toBe(2);
    expect(template.tokens.fonts.heading).toMatch(/Newsreader/);
    expect(template.tokens.fonts.body).toMatch(/Inter Tight/);
    // Contacts: city and yard only, no phone number, an @northlight.example email.
    const words = JSON.stringify([template.pages, template.sections, template.header, template.footer, template.posts]);
    expect(words).not.toMatch(/\+44|PHONE|Unit 4|\b\d+ Coal/);
    expect(words).toContain("hello@northlight.example");
    expect(words).not.toMatch(/@(?!northlight\.example)[a-z]+\.(com|co\.uk|org)/);
  });

  it("opens the way its business needs: photo, words, facts or a frame (F130, D-01)", () => {
    const home = template.pages[0]!.puck.content as Block[];
    const types = (i: number) => allBlocks([home[i]!]).map((b) => b.type);
    if (["showcase", "stay", "corner", "bistro"].includes(spec.id)) {
      expect(types(0)).toEqual(["Section", "Image", "Image"]);
      // The same view twice, never both on one screen: a 3:2 photo for phones, a wide crop for the rest.
      const [phone, wide] = allBlocks([home[0]!]).filter((b) => b.type === "Image").map((b) => b.props);
      expect(phone).toMatchObject({ hideOn: ["tablet", "desktop"], shape: "wide" });
      expect(wide).toMatchObject({ hideOn: ["phone"] });
      expect(wide!.alt).toBeTruthy();
      expect(home[0]!.props.width).toBe("full");
      expect(types(1)).toContain("Heading");
      expect(types(1)).toContain("Button");
    } else if (["community", "signal", "writer"].includes(spec.id)) {
      expect(types(0).filter((t) => t === "Image" || t === "Stats")).toEqual([]);
      expect(types(0)).toContain("Button");
      expect(home[0]!.props.height).toBe("medium"); // the next section shows on the first screen
    } else if (["trades", "gather", "counsel"].includes(spec.id)) {
      expect(types(0)).toContain("Table");
      expect(types(0)).toContain("Button");
      expect(types(0)).not.toContain("Image");
    } else if (["clinic", "harbour", "academy"].includes(spec.id)) {
      // The facts come after the words and the photo, so a phone shows the photo before them.
      const order = types(0);
      expect(order.indexOf("Image")).toBeLessThan(order.indexOf("Stats"));
      expect(order.indexOf("Image")).toBeGreaterThan(order.indexOf("Heading"));
    }
  });

  it("has no map pinned to a real place and no unnamed 'Read more' (F130, C-40, A-04)", () => {
    if (spec.id === "launch" || spec.id === "portfolio") return;
    const blocks = [...template.pages, ...template.posts].flatMap((p) => allBlocks(p.puck.content));
    expect(blocks.filter((b) => b.type === "Map")).toEqual([]);
    expect(JSON.stringify([template.pages, template.sections])).not.toContain('"Read more"');
  });

  it("shows up in the Start from a template gallery", () => {
    expect(gallerySources().map((s) => s.id)).toContain(spec.id);
  });
});

describe("stand-in images", () => {
  it("are real PNG files, the same every time", () => {
    const a = standIn("arches", ["#ffffff", "#888888", "#000000"], 60, 40);
    expect([...a.slice(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(Buffer.from(a).equals(Buffer.from(standIn("arches", ["#ffffff", "#888888", "#000000"], 60, 40)))).toBe(true);
    expect(png(2, 1, () => [255, 0, 0]).length).toBeGreaterThan(40);
  });
});

describe("card photos (F053)", () => {
  it("keep their 16:9 shape even with a library photo's width and height attributes", async () => {
    const css = await readFile(join(root, "packages/blocks/src/styles.css"), "utf8");
    const rule = css.match(/\.cr-card-media \{([^}]*)\}/)![1]!;
    expect(rule).toContain("aspect-ratio: 16 / 9");
    expect(rule).toContain("height: auto");
  });
});
