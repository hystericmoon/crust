/**
 * F136: the guided start's answers put into a template before it is
 * applied: the name and phone number wherever the sample ones stand, a
 * colourway of the template's own look, and only the pages that are kept.
 * Nothing here writes anything; the result is an ordinary template.
 */
import { applyLook, chromeLimits, isRichText, markChromeSamples, matchingLook, richTextToPlain, type MenuLink, type RichBlock, type RichSpan, type RichText, type SiteTokens, type Template } from "@crust/blocks";
import { ITEM_LINK_PROPS, LINK_PROPS, relinkHref, withoutPage } from "@crust/blocks/links";

export interface Answers {
  /** Empty: the template's sample name stays. */
  name: string;
  /** Empty: the sample number stays. */
  phone: string;
  /** A colourway's id; null: the template's own. */
  colour: string | null;
  /** Page addresses to leave out. */
  without: string[];
}

export const noAnswers: Answers = { name: "", phone: "", colour: null, without: [] };

type Obj = Record<string, unknown>;
type Block = { type: string; props: Obj };
const isObject = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isBlock = (v: unknown): v is Block => isObject(v) && typeof v.type === "string" && isObject(v.props);
const isBlocks = (v: unknown): v is Block[] => Array.isArray(v) && v.length > 0 && v.every(isBlock);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// --- Words: the name and the phone number --------------------------------------------------

/** Not words: ids, addresses, files, and descriptions of the sample photos (the photo still shows what it says). */
const NOT_WORDS = new Set(["id", "type", "href", "src", "file", "slug", "path", "alt", "imageAlt", "imageSrc", "placeholder", "section"]);

function mapWords<T>(value: T, fn: (s: string) => string, key = ""): T {
  if (typeof value === "string") {
    if (NOT_WORDS.has(key) || /Href$|Src$|Alt$/.test(key)) return value;
    const next = fn(value);
    // A search description has a limit; a long name mustn't break it.
    return (key === "description" && next.length > 300 ? value : next) as T;
  }
  if (Array.isArray(value)) return value.map((v) => mapWords(v, fn, NOT_WORDS.has(key) ? key : "")) as T;
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapWords(v, fn, k)])) as T;
}

/** Sample businesses named after their street: "14 Lamp Street", "on Kiln Lane", "Alder Row, Leeds". */
const STREET = /\b(?:Street|Lane|Row|Road|Yard|Square|Avenue)$/;

/** The sample name → yours. When it is also the name of a street, the street stays a street. */
export function replaceName(text: string, names: string[], name: string): string {
  // A stand-in, so a new name that holds the old one isn't replaced twice.
  const mark = "\u0000";
  let out = text;
  for (const n of names) {
    const word = `(?<!\\p{L})${escapeRe(n)}(?!\\p{L})`;
    const street = `(?<=\\bat )${word}|(?<!\\d |\\bon |\\bof |\\balong )${word}(?!, \\p{Lu}| is the (?:first|second|third|next))`;
    out = out.replace(new RegExp(STREET.test(n) ? street : word, "gu"), mark);
  }
  return out.split(mark).join(name);
}

/** The name written out in full, then the short one in the logo, if they differ. */
const sampleNames = (t: Template) => [...new Set([t.site.name, t.header.logo.text])].filter((n) => n.trim());

const digitsOf = (s: string) => s.replace(/[^\d+]/g, "");
export const telHref = (phone: string) => `tel:${digitsOf(phone)}`;

/** The template's sample numbers, as digits: its phone links, else numbers in its words. */
export function samplePhones(t: Template): string[] {
  const text = JSON.stringify([t.pages, t.sections, t.posts, t.header, t.footer]);
  const links = [...text.matchAll(/"tel:([+\d]+)"/g)].map((m) => m[1]!);
  const found = links.length ? links : [...text.matchAll(/(?:\+44|\b0)[\d\s]{8,}\d/g)].map((m) => digitsOf(m[0]));
  return [...new Set(found)];
}

const phonePattern = (digits: string) => new RegExp(`(?<!\\d)${[...digits].map(escapeRe).join("[\\s-]?")}(?!\\d)`, "g");

/** What's wrong with a phone number, or null. Empty is fine: it's optional. */
export function phoneProblem(phone: string): string | null {
  const p = phone.trim();
  if (!p) return null;
  if (!/^\+?[\d\s()./-]+$/.test(p) || digitsOf(p).length < 3) return "Use digits and spaces, for example 020 7946 0000.";
  return p.length > 30 ? "That number is longer than 30 characters." : null;
}

const relinkPhones = <T>(value: T, from: string[], to: string): T => {
  if (Array.isArray(value)) return value.map((v) => relinkPhones(v, from, to)) as T;
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [k, typeof v === "string" && /href$/i.test(k) && from.includes(v.replace(/^tel:/, "")) ? to : relinkPhones(v, from, to)]),
  ) as T;
};

/** Words that are now exactly your name or number have nothing left to replace. */
function unmark<T>(value: T, done: string[]): T {
  if (Array.isArray(value)) return value.map((v) => unmark(v, done)) as T;
  if (!isObject(value)) return value;
  const out = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, unmark(v, done)])) as Obj;
  const marks = out.placeholder;
  if (Array.isArray(marks) && marks.includes("text") && done.includes((typeof out.text === "string" ? out.text : isRichText(out.text) ? richTextToPlain(out.text) : "").trim())) {
    const left = marks.filter((m) => m !== "text");
    if (left.length) out.placeholder = left;
    else delete out.placeholder;
  }
  return out as T;
}

/** The number in the footer, under the email address, for a template that has none there. */
function addToFooter(t: Template, phone: string): Template {
  const href = telHref(phone);
  if (t.footer.columns.some((c) => c.links.some((l) => l.href === href))) {
    // "Ring us" becomes the number itself: people look for it at the foot of a page.
    const link = (l: MenuLink) => (l.href === href && !/\d/.test(l.label) ? { ...l, label: phone } : l);
    return { ...t, footer: { ...t.footer, columns: t.footer.columns.map((c) => ({ ...c, links: c.links.map(link) })) } };
  }
  if (t.footer.kind === "blocks") {
    let added = false;
    const visit = (v: unknown): unknown => {
      if (Array.isArray(v)) return v.map(visit);
      if (!isObject(v)) return v;
      if (!added && isRichText(v) && JSON.stringify(v).includes('"mailto:')) {
        added = true;
        return { ...v, blocks: [...v.blocks, { type: "p", children: [{ text: phone, href }] }] };
      }
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, visit(x)]));
    };
    return { ...t, sections: t.sections.map((s) => (s.id === t.footer.section && !JSON.stringify(s).includes(`"${href}"`) ? { ...s, content: visit(s.content) as typeof s.content } : s)) };
  }
  const columns = t.footer.columns;
  const mail = columns.findIndex((c) => c.links.some((l) => l.href.startsWith("mailto:")));
  const at = mail >= 0 ? mail : columns.length - 1;
  const link = { label: phone, href };
  if (at < 0) return { ...t, footer: { ...t.footer, columns: [{ title: "Contact", links: [link] }] } };
  if (columns[at]!.links.length >= chromeLimits.links) return t;
  return { ...t, footer: { ...t.footer, columns: columns.map((c, i) => (i === at ? { ...c, links: [...c.links, link] } : c)) } };
}

/**
 * F137: header and footer marks are the sample words themselves, so they follow the words:
 * a part that had marks is marked again as it reads now, leaving out your own name and number
 * and what the template's maker had chosen to keep.
 */
function remarkChrome(t: Template, before: Template, yours: string[], words: (s: string) => string): Template {
  const all = markChromeSamples(before);
  const kept = [...(all.header.placeholder ?? []).filter((m) => !before.header.placeholder?.includes(m)), ...(all.footer.placeholder ?? []).filter((m) => !before.footer.placeholder?.includes(m))];
  const marked = markChromeSamples(t, [...yours, ...kept.map(words)]);
  return { ...t, header: before.header.placeholder ? marked.header : t.header, footer: before.footer.placeholder ? marked.footer : t.footer };
}

// --- Colours ------------------------------------------------------------------------------

export interface Colourway {
  id: string;
  name: string;
  tokens: SiteTokens;
  /** The template's own. */
  own: boolean;
}

/** The template's own colours first, then the other colourways of the same look. */
export function colourways(t: Template): Colourway[] {
  const now = matchingLook(t.tokens);
  if (!now) return [];
  const others = now.look.variations
    .filter((v) => v.id !== now.variation.id)
    .map((v) => {
      const tokens = applyLook(t.tokens, now.look, v);
      // A band colour picked for the template's own colours doesn't belong with the others: those follow the new colours.
      const sectionStyles = Object.fromEntries(Object.entries(tokens.sectionStyles ?? {}).filter(([, s]) => !s?.bg.startsWith("#"))) as SiteTokens["sectionStyles"];
      return { id: v.id, name: v.name, tokens: { ...tokens, sectionStyles }, own: false };
    });
  return [{ id: now.variation.id, name: now.variation.name, tokens: t.tokens, own: true }, ...others];
}

// --- Pages --------------------------------------------------------------------------------

/** The page the header's button opens: that button is on every page, so its page stays. */
const buttonPage = (t: Template) => t.pages.find((p) => p.path !== "/" && t.header.cta.label.trim() && relinkHref(t.header.cta.href, p.path, p.path) !== null)?.path ?? null;

/** Pages that can be left out, and the titles of those that always come along. */
export function pageChoices(t: Template): { optional: { path: string; title: string }[]; always: string[] } {
  const button = buttonPage(t);
  const fixed = (path: string) => path === "/" || path === button;
  return { optional: t.pages.filter((p) => !fixed(p.path)).map(({ path, title }) => ({ path, title })), always: t.pages.filter((p) => fixed(p.path)).map((p) => p.title) };
}

/** Blocks without links to the pages in `gone`: a button goes, a card keeps its words, a line that was only the link goes. */
function unlinkBlocks(blocks: Block[], gone: (href: unknown) => boolean): Block[] {
  const spans = (list: RichSpan[]) => {
    const words = list.filter((s) => s.text.trim());
    if (words.length && words.every((s) => gone(s.href))) return null;
    return list.map((s) => {
      if (!gone(s.href)) return s;
      const { href: _gone, ...rest } = s;
      return rest;
    });
  };
  const rich = (text: RichText): RichText => ({
    ...text,
    blocks: text.blocks.flatMap((b): RichBlock[] => {
      if (b.type === "p") {
        const children = spans(b.children);
        return children ? [{ ...b, children }] : [];
      }
      const items = b.items.map(spans).filter((i) => i !== null);
      return items.length ? [{ ...b, items }] : [];
    }),
  });
  return blocks.flatMap((b) => {
    const own = LINK_PROPS[b.type];
    if (b.type === "Button" && gone(b.props.href)) return [];
    const props: Obj = {};
    for (const [key, value] of Object.entries(b.props)) {
      if (key === own && gone(value)) props[key] = "";
      else if (isRichText(value)) props[key] = rich(value);
      else if (isBlocks(value)) props[key] = unlinkBlocks(value, gone);
      else if (key === ITEM_LINK_PROPS[b.type]?.[0] && Array.isArray(value)) {
        const link = ITEM_LINK_PROPS[b.type]![1];
        props[key] = value.map((item: unknown) => (isObject(item) && gone(item[link]) ? { ...item, [link]: "" } : item));
      } else props[key] = value;
    }
    const emptied = isRichText(b.props.text) && b.props.text.blocks.length > 0 && isRichText(props.text) && props.text.blocks.length === 0;
    return emptied ? [] : [{ ...b, props }];
  });
}

/** Every list of blocks inside a page, post, section, layout or design. */
function mapBlockLists<T>(value: T, fn: (blocks: Block[]) => Block[]): T {
  if (isBlocks(value)) return fn(value) as T;
  if (Array.isArray(value)) return value.map((v) => mapBlockLists(v, fn)) as T;
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapBlockLists(v, fn)])) as T;
}

function withoutPages(t: Template, paths: string[]): Template {
  const leaving = pageChoices(t).optional.map((p) => p.path).filter((p) => paths.includes(p));
  if (!leaving.length) return t;
  const gone = (href: unknown) => typeof href === "string" && leaving.some((p) => relinkHref(href, p, p) !== null);
  const drop = <V>(v: V) => mapBlockLists(v, (blocks) => unlinkBlocks(blocks, gone));
  const top = t.header.topBar;
  return {
    ...t,
    pages: drop(t.pages.filter((p) => !leaving.includes(p.path))),
    sections: drop(t.sections),
    layouts: drop(t.layouts),
    posts: drop(t.posts),
    ...(t.designs ? { designs: drop(t.designs) } : {}),
    header: {
      ...t.header,
      menu: leaving.reduce((menu, p) => withoutPage(menu, p), t.header.menu),
      ...(top && gone(top.link.href) ? { topBar: { ...top, link: { label: "", href: "" } } } : {}),
    },
    footer: { ...t.footer, columns: t.footer.columns.map((c) => ({ ...c, links: c.links.filter((l) => !gone(l.href)) })).filter((c) => c.links.length) },
  };
}

// --- All of it ----------------------------------------------------------------------------

/** The template with the answers in it. No answers: the template as it is. */
export function personalise(template: Template, answers: Answers): Template {
  let t = withoutPages(template, answers.without);
  const colour = answers.colour ? colourways(template).find((c) => c.id === answers.colour && !c.own) : undefined;
  if (colour) t = { ...t, tokens: colour.tokens };

  const name = answers.name.replace(/\s+/g, " ").trim();
  const phone = phoneProblem(answers.phone) ? "" : answers.phone.replace(/\s+/g, " ").trim();
  const names = sampleNames(template);
  const rename = name !== "" && name !== template.site.name;
  if (!rename && !phone) return t;

  const phones = phone ? samplePhones(template) : [];
  const patterns = phones.map(phonePattern);
  const words = (s: string) => {
    const named = rename ? replaceName(s, names, name) : s;
    return patterns.reduce((out, p) => out.replace(p, () => phone), named);
  };
  const say = <V>(v: V): V => unmark(relinkPhones(mapWords(v, words), phones, telHref(phone)), [name, phone].filter(Boolean));
  const footer = say(t.footer);
  t = {
    ...t,
    site: { ...t.site, name: rename ? name : t.site.name },
    header: { ...say(t.header), logo: { ...t.header.logo, text: rename ? name : t.header.logo.text } },
    footer: footer.text.length > chromeLimits.text ? { ...footer, text: t.footer.text } : footer,
    pages: say(t.pages),
    sections: say(t.sections),
    blog: say(t.blog),
    posts: say(t.posts),
    ...(t.designs ? { designs: say(t.designs) } : {}),
  };
  return remarkChrome(phone ? addToFooter(t, phone) : t, template, [name, ...(phone ? [phone, telHref(phone)] : [])].filter(Boolean), words);
}
