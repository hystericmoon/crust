/**
 * F141: a client's own page, made ready to type on. The publish renderer draws it as visitors see it; this finds where
 * each part a client may change was drawn, and marks everything else as looked after by the designer. Pure DOM work, so
 * it is tested without a browser; ClientSurface.tsx puts it on screen.
 */
import { blockName, type LinkedSectionFile, type Page } from "@crust/blocks";
import { MARK_TAG } from "@crust/render";
import type { ComponentData } from "@puckeditor/core";
import { previewHtml, type PreviewSite } from "../phone-sheet/PagePreview";
import { plainValue, type ClientField } from "./edits";

export const BLOCK = "data-cm-block";
export const FIELD = "data-cm-field";
export const PHOTO = "data-cm-photo";
export const RICH = "data-cm-rich";
export const LOCKED = "data-cm-locked";
/** A part that can be changed, but only in the list: it isn't drawn as words that can be typed on. */
export const LISTED = "data-cm-listed";

export const PILL = "data-cm-pill";

/** Every stop of "Next part to change", in the order they are on the page. */
export const EDITABLE = `[${FIELD}],[${PHOTO}],[${RICH}] .rt-editor,[${LISTED}]`;

const tidy = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const allBlocks = (content: unknown): ComponentData[] =>
  Array.isArray(content)
    ? content.filter((b): b is ComponentData => typeof b === "object" && b !== null && typeof (b as ComponentData).type === "string" && typeof (b as ComponentData).props === "object").flatMap((b) => [b, ...Object.values(b.props).flatMap(allBlocks)])
    : [];

export const partName = (f: ClientField) => (f.group === f.label || f.kind === "cell" ? f.label : `${f.group}, ${f.label}`);
export const lockedText = (name: string) => `${name}: your designer looks after this. Want a change? Write it in the note when you send.`;

/** Puts the words in a box of their own, so a heading stays a heading for screen readers. */
function typeBox(doc: Document, el: Element, f: ClientField) {
  const box = doc.createElement("span");
  box.setAttribute(FIELD, f.id);
  box.setAttribute("role", "textbox");
  box.setAttribute("aria-label", partName(f));
  box.setAttribute("contenteditable", "true");
  box.setAttribute("spellcheck", "true");
  box.append(...el.childNodes);
  el.append(box);
}

function lock(el: Element, name: string) {
  el.setAttribute(LOCKED, name);
  el.setAttribute("tabindex", "0");
  el.setAttribute("role", "button");
  el.setAttribute("aria-label", `${name}, locked`);
}

export interface ReadyPage {
  html: string;
  /** Fields that were found on the page. The others are only in the list. */
  drawn: Set<string>;
}

export function readyPage(preview: PreviewSite, page: Page, sections: LinkedSectionFile[], fields: ClientField[]): ReadyPage {
  const drawn = new Set<string>();
  const blocks = allBlocks(page.puck.content);
  const html = previewHtml(preview, page, sections, new Set(blocks.map((b) => String(b.props.id))), false);
  if (!html) return { html: "", drawn };
  const doc = new DOMParser().parseFromString(html, "text/html");
  // Nothing of the page's own may run here: its menu, sliders and forms are looked at, not used.
  doc.querySelectorAll("script").forEach((s) => s.remove());
  const policy = doc.createElement("meta");
  policy.setAttribute("http-equiv", "Content-Security-Policy");
  policy.setAttribute("content", "script-src 'none'; form-action 'none'; base-uri 'none'");
  doc.head.prepend(policy);

  const elements = new Map<string, Element[]>();
  doc.querySelectorAll(MARK_TAG).forEach((mark) => {
    const id = mark.getAttribute("data-id")!;
    const children = [...mark.children];
    // A block that draws only another block (or nothing) has no box of its own.
    const own = children.filter((c) => c.localName !== MARK_TAG);
    own.forEach((c) => c.setAttribute(BLOCK, id));
    elements.set(id, own);
  });
  doc.querySelectorAll(MARK_TAG).forEach((mark) => mark.replaceWith(...mark.childNodes));
  doc.querySelector(".cr-skip")?.remove();
  doc.querySelectorAll("details").forEach((d) => d.setAttribute("open", ""));
  // Only the parts below take the keyboard.
  doc.querySelectorAll("a, button, input, select, textarea, summary, iframe, video, [tabindex]").forEach((el) => el.setAttribute("tabindex", "-1"));

  const byBlock = new Map<string, ClientField[]>();
  for (const f of fields) byBlock.set(f.blockId, [...(byBlock.get(f.blockId) ?? []), f]);
  for (const [id, list] of byBlock) {
    const mine = (el: Element) => el.closest(`[${BLOCK}]`)?.getAttribute(BLOCK) === id;
    const inside = (elements.get(id) ?? []).flatMap((el) => [el, ...el.querySelectorAll("*")]).filter(mine);
    const used = new Set<Element>();
    for (const f of list) {
      if (f.kind === "alt") continue;
      if (f.kind === "rich") {
        const box = elements.get(id)?.[0];
        if (box) {
          box.setAttribute(RICH, f.id);
          drawn.add(f.id);
        }
        continue;
      }
      if (f.kind === "image") {
        const img = inside.find((el) => el.localName === "img" && !used.has(el) && el.getAttribute("src") === f.value);
        if (!img || !f.value) continue;
        used.add(img);
        img.setAttribute(PHOTO, f.id);
        img.setAttribute("tabindex", "0");
        img.setAttribute("role", "button");
        const alt = tidy(img.getAttribute("alt"));
        img.setAttribute("aria-label", `Change photo${alt ? `: ${alt}` : ""}`);
        drawn.add(f.id);
        continue;
      }
      let el: Element | undefined;
      if (f.kind === "cell") {
        const cell = inside.filter((x) => x.localName === "tr")[f.shownRow!]?.children[f.col!];
        el = cell && [cell, ...cell.querySelectorAll("*")].filter((x) => tidy(x.textContent) === tidy(cell.textContent)).pop();
      } else if (tidy(f.value as string) && !/\n/.test((f.value as string).trim())) {
        // The innermost box that says exactly this, in reading order; one that was taken belongs to an earlier field.
        el = inside.find((x) => !used.has(x) && tidy(x.textContent) === tidy(f.value as string) && ![...x.children].some((c) => tidy(c.textContent) === tidy(x.textContent)));
      }
      if (!el || used.has(el)) continue;
      used.add(el);
      typeBox(doc, el, f);
      drawn.add(f.id);
    }
  }

  // Everything else says who looks after it.
  for (const b of blocks) {
    const id = String(b.props.id);
    for (const el of elements.get(id) ?? []) {
      const own = byBlock.get(id) ?? [];
      if (el.querySelector(`[${BLOCK}],[${FIELD}],[${PHOTO}]`) || el.matches(`[${PHOTO}],[${RICH}]`)) continue;
      const name = blockName(b.type);
      if (own.some((f) => f.kind !== "alt" && plainValue(f.value).trim())) {
        el.setAttribute(LISTED, own[0]!.id);
        el.setAttribute("tabindex", "0");
        el.setAttribute("role", "button");
        el.setAttribute("aria-label", `${own[0]!.group}: change it in the list`);
      } else {
        const words = tidy(el.textContent);
        lock(el, words && words.length <= 40 ? `${name} “${words}”` : name);
      }
    }
  }
  doc.querySelectorAll("main a, main button").forEach((el) => {
    if (el.closest(`[${LOCKED}],[${LISTED}],[${RICH}]`) || el.querySelector(`[${FIELD}],[${PHOTO}]`) || el.closest(`[${FIELD}]`) || el.matches(`[${PHOTO}]`)) return;
    const words = tidy(el.textContent);
    if (words) lock(el, `Button or link “${words.slice(0, 40)}”`);
  });
  doc.querySelectorAll("body > header").forEach((el) => lock(el, "Header and menu"));
  doc.querySelectorAll("body > footer").forEach((el) => lock(el, "Footer"));
  return { html: `<!DOCTYPE html>${doc.documentElement.outerHTML}`, drawn };
}

/** Shows a value where it is drawn. What is being typed in right now is left alone. */
export function showValue(doc: Document, f: ClientField, value: string, alt?: string) {
  const id = CSS.escape(f.id);
  if (f.kind === "image") {
    const img = doc.querySelector<HTMLImageElement>(`[${PHOTO}="${id}"]`);
    if (!img) return;
    if (value && img.getAttribute("src") !== value) {
      // The page's smaller copies are of the old photo.
      img.closest("picture")?.querySelectorAll("source").forEach((s) => s.remove());
      img.removeAttribute("srcset");
      img.setAttribute("src", value);
    }
    if (alt !== undefined) img.setAttribute("aria-label", `Change photo${alt ? `: ${alt}` : ""}`);
    return;
  }
  const box = doc.querySelector<HTMLElement>(`[${FIELD}="${id}"]`);
  if (box && doc.activeElement !== box && tidy(box.textContent) !== tidy(value)) box.textContent = value;
}

/** The labels lie over the page, in a layer of their own, so nothing on the page moves. The photo itself is what the keyboard reaches. */
export function drawPills(doc: Document) {
  doc.querySelector(".cm-pills")?.remove();
  const layer = doc.createElement("div");
  layer.className = "cm-pills";
  layer.setAttribute("aria-hidden", "true");
  const view = doc.defaultView!;
  const headers = [...doc.querySelectorAll("body > header")].map((h) => h.getBoundingClientRect().bottom + view.scrollY);
  const under = Math.max(0, ...headers.filter((y) => y < 400));
  doc.querySelectorAll<HTMLElement>(`[${PHOTO}]`).forEach((img) => {
    const r = img.getBoundingClientRect();
    if (r.width < 60 || r.height < 40) return;
    const pill = doc.createElement("span");
    pill.setAttribute(PILL, img.getAttribute(PHOTO)!);
    pill.textContent = r.width < 160 ? "Change" : "Change photo";
    // A photo under a see-through header: below the menu, not on it.
    const top = Math.max(r.top + view.scrollY + 10, r.top + view.scrollY < under ? under + 10 : 0);
    pill.style.top = `${top}px`;
    pill.style.left = `${Math.min(r.right + view.scrollX, view.innerWidth) - 10}px`;
    layer.append(pill);
  });
  doc.body.append(layer);
}

/** The part after `at`, where the keyboard was last; round to the first after the last one. */
export function nextPart(doc: Document, at: Element | null): HTMLElement | null {
  const parts = [...doc.querySelectorAll<HTMLElement>(EDITABLE)];
  if (!parts.length) return null;
  if (!at || !doc.contains(at)) return parts[0]!;
  // 4: DOCUMENT_POSITION_FOLLOWING
  return parts.find((p) => !p.contains(at) && at.compareDocumentPosition(p) & 4) ?? parts[0]!;
}
