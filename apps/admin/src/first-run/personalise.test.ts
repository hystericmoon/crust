/** F136: the guided start's answers, put into each of the free templates. */
import { checkContrast, config, findChromePlaceholders, readTemplate, sectionStyleWarnings, validateChrome, validateTokens, type Template } from "@crust/blocks";
import { countLinks } from "@crust/blocks/links";
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { previewHtml } from "../templates/start";
import { audienceOf, fitting, siteKinds } from "./kinds";
import { colourways, noAnswers, pageChoices, personalise, phoneProblem, replaceName, samplePhones } from "./personalise";

const ids = readdirSync("templates").filter((f) => f.endsWith(".crust")).map((f) => f.replace(/\.crust$/, ""));
/** The free templates without their photos' bytes (megabytes; nothing here reads them). */
const all = ids.map((id) => {
  const t = JSON.parse(readFileSync(`templates/${id}.crust`, "utf8")) as Template;
  return { id, t: { ...t, media: [] as Template["media"] } };
});
const get = (id: string) => all.find((a) => a.id === id)!.t;
const words = (t: Template) => JSON.stringify([t.site, t.header, t.footer, t.pages, t.sections, t.blog, t.posts, t.designs]);

describe("guided start: what a site is for", () => {
  it("every free template fits at least one kind, and says who it is for", () => {
    const offered = new Set(siteKinds.flatMap((k) => k.fits));
    expect(ids.filter((id) => !offered.has(id))).toEqual([]);
    expect([...offered].filter((id) => !ids.includes(id))).toEqual([]);
    expect(ids.filter((id) => !audienceOf(id))).toEqual([]);
  });

  it("offers a few that fit, or all of them", () => {
    expect(fitting(siteKinds[0]!, ids)).toEqual(["bistro", "corner"]);
    expect(fitting(siteKinds.at(-1)!, ids)).toEqual(ids);
    expect(fitting(siteKinds[0]!, ["harbour"])).toEqual(["harbour"]);
  });
});

describe("guided start: the name", () => {
  it("leaves streets that share the name alone", () => {
    const lamp = (s: string) => replaceName(s, ["Lamp Street"], "Rina's");
    expect(lamp("Lamp Street is at 14 Lamp Street, Brackenford")).toBe("Rina's is at 14 Lamp Street, Brackenford");
    expect(lamp("Lamp Street is the second on the right")).toBe("Lamp Street is the second on the right");
    const kiln = (s: string) => replaceName(s, ["Kiln Lane School of Making", "Kiln Lane"], "Kiln Lane Pottery");
    expect(kiln("How to find Kiln Lane School of Making on Kiln Lane, Ardenham")).toBe("How to find Kiln Lane Pottery on Kiln Lane, Ardenham");
    expect(kiln("A term at Kiln Lane")).toBe("A term at Kiln Lane Pottery");
  });

  it.each(all)("$id: the sample name is gone from its words, the rest is untouched", ({ t }) => {
    const out = personalise(t, { ...noAnswers, name: "Rina & Co" });
    expect(out.site.name).toBe("Rina & Co");
    expect(out.header.logo.text).toBe("Rina & Co");
    const left: string[] = [];
    const visit = (v: unknown, key = "") => {
      if (typeof v === "string") {
        if (/alt$/i.test(key)) return;
        for (const n of [t.site.name, t.header.logo.text])
          for (const m of v.matchAll(new RegExp(n.replace(/[&.]/g, "\\$&"), "g"))) left.push(v.slice(Math.max(0, m.index - 14), m.index + n.length + 14));
      } else if (Array.isArray(v)) v.forEach((x) => visit(x, key));
      else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => visit(x, k));
    };
    visit([out.site, out.header, out.footer, out.pages, out.sections, out.blog, out.posts, out.designs]);
    // What's left is an address or directions.
    for (const s of left) expect(s).toMatch(/\d (Lamp Street|Alder Row)|(on|of|along) (Kiln Lane|Lamp Street|Alder Row)|Kiln Lane, Ardenham|Lamp Street is the second|^"?Alder Row, Leeds/);
    expect(out.pages.map((p) => p.path)).toEqual(t.pages.map((p) => p.path));
  });
});

describe("guided start: the phone number", () => {
  it.each(all)("$id: every sample number becomes yours, and it is in the footer", ({ t }) => {
    const out = personalise(t, { ...noAnswers, phone: "020 7946 0123" });
    for (const p of samplePhones(t)) expect(words(out).replace(/[\s-]/g, "")).not.toContain(p);
    const footer = out.footer.kind === "blocks" ? JSON.stringify(out.sections.find((s) => s.id === out.footer.section)) : JSON.stringify(out.footer);
    expect(footer).toContain('"tel:02079460123"');
    expect(validateChrome({ header: out.header, footer: out.footer })).toEqual([]);
    expect(previewHtml(out, { kind: "page", path: "/" }, "")).toContain("020 7946 0123");
  });

  it("is optional, and says what's wrong", () => {
    expect(phoneProblem("  ")).toBeNull();
    expect(phoneProblem("+44 (0)20 7946 0123")).toBeNull();
    expect(phoneProblem("call me")).toMatch(/digits/);
    expect(phoneProblem("1".repeat(31))).toMatch(/30/);
  });

  it("a line that is now your own number is no longer marked as sample", () => {
    const marked = (t: Template) => JSON.stringify(t.pages).split('"placeholder"').length;
    expect(marked(personalise(get("community"), { ...noAnswers, phone: "020 7946 0123" }))).toBeLessThanOrEqual(marked(get("community")));
  });
});

describe("guided start: what's left to replace in the header and footer (F137)", () => {
  const left = (t: Template) => findChromePlaceholders(t).map((p) => p.value);
  const community = () => get("community");
  const sentence = "and Food Share, Marsh Lane, Bristol.";

  it("leaves out your own name and number, keeps the sample sentence and email", () => {
    const out = personalise(community(), { ...noAnswers, name: "Rina & Co", phone: "020 7946 0123" });
    expect(left(out)).toEqual([`Rina & Co ${sentence}`, "hello@littleorchard.example"]);
    expect(out.header.placeholder).toBeUndefined();
  });

  it("follows the new words when only the name is given", () => {
    const out = personalise(community(), { ...noAnswers, name: "Rina & Co" });
    expect(left(out)).toEqual([`Rina & Co ${sentence}`, "0117 496 0134", "hello@littleorchard.example"]);
  });

  it("keeps the sample name listed when only the number is given", () => {
    const out = personalise(community(), { ...noAnswers, phone: "020 7946 0123" });
    expect(left(out)).toEqual(["Little Orchard", `Little Orchard Community Garden ${sentence}`, "hello@littleorchard.example"]);
  });

  it.each(all)("$id: a number added to the footer is not listed, a sample email still is", ({ t }) => {
    const out = personalise(t, { ...noAnswers, name: "Rina & Co", phone: "020 7946 0123", without: pageChoices(t).optional.map((p) => p.path) });
    const values = left(out);
    expect(values).not.toContain("020 7946 0123");
    expect(values).not.toContain("02079460123");
    expect(values).not.toContain("Rina & Co");
    for (const p of findChromePlaceholders(t).filter((p) => p.what.startsWith("email"))) expect(values).toContain(p.value);
    if (out.footer.kind !== "blocks") expect(values).toContain(out.footer.text);
  });

  it("changes nothing with no answers, and adds no marks to a part without them", () => {
    expect(personalise(community(), noAnswers)).toBe(community());
    const { placeholder: _marks, ...footer } = community().footer;
    const out = personalise({ ...community(), footer }, { ...noAnswers, name: "Rina & Co", phone: "020 7946 0123" });
    expect(out.footer.placeholder).toBeUndefined();
    expect(left(out)).toEqual([]);
  });
});

describe("guided start: colours", () => {
  it.each(all)("$id: has two or more colourways, all readable", ({ t }) => {
    const ways = colourways(t);
    expect(ways.length).toBeGreaterThanOrEqual(2);
    expect(ways[0]).toMatchObject({ own: true, tokens: t.tokens });
    for (const w of ways) {
      const tokens = personalise(t, { ...noAnswers, colour: w.id }).tokens;
      expect(validateTokens(tokens)).toEqual([]);
      expect(sectionStyleWarnings(tokens)).toEqual([]);
      expect(checkContrast(tokens.colors).filter((c) => !c.passes)).toEqual([]);
      expect(tokens.fonts).toEqual(t.tokens.fonts);
    }
  });
});

describe("guided start: pages", () => {
  it.each(all)("$id: leaving out every optional page leaves no link to them", ({ t }) => {
    const { optional, always } = pageChoices(t);
    const without = optional.map((p) => p.path);
    const out = personalise(t, { ...noAnswers, without });
    expect(out.pages.map((p) => p.title)).toEqual(always);
    for (const path of without) {
      expect(out.pages.reduce((n, p) => n + countLinks(p.puck, path), 0)).toBe(0);
      expect(words(out)).not.toMatch(new RegExp(`"${path}([#?][^"]*)?"`));
    }
    expect(validateChrome({ header: out.header, footer: out.footer })).toEqual([]);
    for (const p of out.pages) expect(previewHtml(out, { kind: "page", path: p.path }, "")).toContain("<h1");
  });

  it("the header button's page always comes along", () => {
    expect(pageChoices(get("bistro")).always).toEqual(["Home", "Book"]);
    expect(personalise(get("bistro"), { ...noAnswers, without: ["/book", "/"] }).pages).toHaveLength(7);
  });
});

it("all answers at once still make a template cRust accepts", () => {
  for (const { id } of all) {
    const t = JSON.parse(readFileSync(`templates/${id}.crust`, "utf8")) as Template;
    const out = personalise(t, { name: "N".repeat(80), phone: "+44 20 7946 0123", colour: colourways(t).at(-1)!.id, without: pageChoices(t).optional.slice(0, 2).map((p) => p.path) });
    expect(readTemplate(JSON.stringify(out), config.components).problems, id).toEqual([]);
  }
  // No answers: the very same template.
  expect(personalise(get("harbour"), noAnswers)).toBe(get("harbour"));
}, 30_000);
