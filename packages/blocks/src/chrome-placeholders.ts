/**
 * F137: a template's sample words in the header, top bar and footer. The
 * header and the footer may each carry `placeholder` (optional): the exact
 * sample words that came with the template. Something is left to replace
 * while those words are still there, so changing them is all it takes, and
 * moving a link or a column around doesn't lose track. "Keep as is" takes
 * the words off the list.
 */
import { contactHref, type SiteChrome } from "./chrome-model";

export type ChromePart = "header" | "footer";

export interface ChromePlaceholder {
  part: ChromePart;
  /** The field that holds the words, e.g. "header.topBar.contact" or "footer.columns.1.links.0.label". */
  path: string;
  /** Where it is, in the owner's words. */
  where: "Header" | "Top bar" | "Footer";
  /** What it is: "name", "message", "email", "phone number", "text", "email link", "phone link". */
  what: string;
  /** What's there now, as visitors see it (a link that only keeps the old address: that address). */
  value: string;
  /** The marks "Keep as is" takes off. */
  marks: string[];
}

const kindOf = (href: string) => (href.startsWith("tel:") ? "phone" : "email");
const isContact = (href: string) => /^(mailto|tel):/.test(href);

interface Field extends Omit<ChromePlaceholder, "marks"> {
  /** What a mark has to say to mean this field. */
  mark: string;
  /** Fields of one link count once. */
  group: string;
}

/** The fields that hold facts about one business: what a template's sample words can be. Menu labels and buttons suit any site. */
function fields(chrome: SiteChrome): Field[] {
  const { header: h, footer: f } = chrome;
  const out: Field[] = [];
  const add = (field: Omit<Field, "mark" | "group"> & { mark?: string; group?: string }) => {
    if (field.value.trim()) out.push({ mark: field.value, group: field.path, ...field });
  };
  if (h.show) {
    if (h.topBar?.show) {
      add({ part: "header", path: "header.topBar.text", where: "Top bar", what: "message", value: h.topBar.text });
      const href = contactHref(h.topBar.contact);
      add({ part: "header", path: "header.topBar.contact", where: "Top bar", what: href ? (kindOf(href) === "phone" ? "phone number" : "email") : "contact line", value: h.topBar.contact });
    }
    if (!h.logo.imageSrc.trim()) add({ part: "header", path: "header.logo.text", where: "Header", what: "name", value: h.logo.text });
  }
  if (f.show && f.kind !== "blocks") {
    add({ part: "footer", path: "footer.text", where: "Footer", what: "text", value: f.text });
    f.columns.forEach((c, i) =>
      c.links.forEach((l, j) => {
        if (!isContact(l.href) && !contactHref(l.label)) return;
        const path = `footer.columns.${i}.links.${j}`;
        const kind = kindOf(isContact(l.href) ? l.href : contactHref(l.label)!);
        if (contactHref(l.label)) add({ part: "footer", path: `${path}.label`, where: "Footer", what: kind === "phone" ? "phone number" : "email", value: l.label, group: path });
        if (isContact(l.href)) add({ part: "footer", path: `${path}.href`, where: "Footer", what: `${kind} link`, value: l.href.replace(/^(mailto|tel):/, ""), mark: l.href, group: path });
      }),
    );
  }
  return out;
}

const marksOf = (part: { placeholder?: unknown }): string[] => (Array.isArray(part.placeholder) ? part.placeholder.filter((m): m is string => typeof m === "string") : []);

/** Sample words still in the header, top bar and footer, in the order visitors meet them. */
export function findChromePlaceholders(chrome: SiteChrome): ChromePlaceholder[] {
  const marks = { header: marksOf(chrome.header), footer: marksOf(chrome.footer) };
  const out = new Map<string, ChromePlaceholder>();
  for (const { mark, group, ...field } of fields(chrome)) {
    if (!marks[field.part].includes(mark)) continue;
    const same = out.get(group);
    if (same) same.marks.push(mark);
    else out.set(group, { ...field, marks: [mark] });
  }
  return [...out.values()];
}

function withMarks<P extends { placeholder?: string[] }>(part: P, marks: string[]): P {
  const { placeholder: _old, ...rest } = part;
  return (marks.length ? { ...rest, placeholder: marks } : rest) as P;
}

/** Marks everything in the header and footer that is about one business: for a template's own sample site. `except`: words that aren't samples. */
export function markChromeSamples(chrome: SiteChrome, except: string[] = []): SiteChrome {
  const all = fields(chrome).filter((f) => !except.includes(f.mark));
  const of = (part: ChromePart) => [...new Set(all.filter((f) => f.part === part).map((f) => f.mark))];
  return { header: withMarks(chrome.header, of("header")), footer: withMarks(chrome.footer, of("footer")) };
}

/** "Keep as is": these words stay. */
export function keepChromePlaceholder(chrome: SiteChrome, p: Pick<ChromePlaceholder, "part" | "marks">): SiteChrome {
  const part = chrome[p.part];
  return { ...chrome, [p.part]: withMarks(part, marksOf(part).filter((m) => !p.marks.includes(m))) };
}

/** "Top bar email “hello@corner.example”": how the publish check names it. */
export const chromePlaceholderLabel = (p: ChromePlaceholder): string => `${p.where} ${p.what} “${p.value.length > 40 ? `${p.value.slice(0, 39).trimEnd()}…` : p.value}”`;
