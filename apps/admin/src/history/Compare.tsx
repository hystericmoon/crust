/**
 * F140: the page then and now. Both are drawn by the publish renderer with today's colours, header and footer, in
 * frames where nothing can run or be pressed. What differs is outlined and labelled "Different", and every difference
 * is also a line of text; pressing a line brings both pages to it.
 */
import type { LinkedSectionFile, Page } from "@crust/blocks";
import { MARK_TAG } from "@crust/render";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useLinkedSections } from "../linked/store";
import { previewHtml, type PreviewSite } from "../phone-sheet/PagePreview";
import type { Difference } from "./differences";

const MARK = "data-crust-different";
const LAYER = "data-crust-marks";
/** Side by side, each page keeps its desktop layout and is drawn smaller. */
const DESKTOP = 1024;

/** A page to look at: nothing in it takes the keyboard except the page itself, which scrolls. */
export function comparePage(preview: PreviewSite, page: Page, sections: LinkedSectionFile[], mark: ReadonlySet<string>): string {
  const html = previewHtml(preview, page, sections, mark);
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("a, button, input, select, textarea, summary, iframe, video, [tabindex]").forEach((el) => el.setAttribute("tabindex", "-1"));
  // The marks only carried the ids through: without them the page is laid out exactly as published.
  doc.querySelectorAll(MARK_TAG).forEach((el) => {
    [...el.children].forEach((child) => child.setAttribute(MARK, el.getAttribute("data-id")!));
    el.replaceWith(...el.childNodes);
  });
  doc.body.setAttribute("tabindex", "0");
  return `<!DOCTYPE html>${doc.documentElement.outerHTML}`;
}

const markOf = (doc: Document, id: string) => doc.querySelector<HTMLElement>(`[${MARK}="${CSS.escape(id)}"]`);

/** Outlines over the page, so the page's own layout and clipping stay as they are. Two colours, to show on any background. */
function drawMarks(doc: Document, scale: number) {
  doc.querySelector(`[${LAYER}]`)?.remove();
  const boxes = new Map<string, { left: number; top: number; right: number; bottom: number }>();
  const view = doc.defaultView;
  if (!view) return;
  doc.querySelectorAll<HTMLElement>(`[${MARK}]`).forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const id = el.getAttribute(MARK)!;
    const box = { left: r.left + view.scrollX, top: r.top + view.scrollY, right: r.right + view.scrollX, bottom: r.bottom + view.scrollY };
    const known = boxes.get(id);
    boxes.set(id, known ? { left: Math.min(known.left, box.left), top: Math.min(known.top, box.top), right: Math.max(known.right, box.right), bottom: Math.max(known.bottom, box.bottom) } : box);
  });
  if (!boxes.size) return;
  const app = getComputedStyle(document.documentElement);
  const [line, edge] = [app.getPropertyValue("--app-acc").trim(), app.getPropertyValue("--app-acc-fg").trim()];
  const px = (n: number) => `${n / scale}px`;
  const layer = doc.createElement("div");
  layer.setAttribute(LAYER, "");
  // The words are in the list of differences already; here they are for the eye.
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none";
  const width = doc.documentElement.clientWidth;
  const inset = 3 / scale;
  const labels: { x: number; y: number }[] = [];
  for (const b of boxes.values()) {
    // A little outside the block, so the line doesn't cross its words.
    const pad = 3 / scale;
    const [left, right] = [Math.max(inset, b.left - pad), Math.min(width - inset, b.right + pad)];
    const [top, bottom] = [Math.max(inset, b.top - pad), b.bottom + pad];
    const box = doc.createElement("div");
    box.style.cssText = `position:absolute;box-sizing:border-box;left:${left}px;top:${top}px;width:${right - left}px;height:${bottom - top}px;outline:${px(3)} solid ${line};box-shadow:0 0 0 ${px(5)} ${edge},inset 0 0 0 ${px(2)} ${edge}`;
    // Above the box, or inside it at the top of the page; never on another label.
    const height = 22 / scale;
    let y = top - height >= 0 ? top - height : top;
    while (labels.some((l) => Math.abs(l.y - y) < height && Math.abs(l.x - left) < 90 / scale)) y += height;
    labels.push({ x: left, y });
    const label = doc.createElement("span");
    label.textContent = "Different";
    label.style.cssText = `position:absolute;left:${left}px;top:${y}px;box-sizing:border-box;height:${height}px;padding:0 ${px(8)};background:${line};color:${edge};font:600 ${px(13)}/${px(22)} system-ui,sans-serif;white-space:nowrap`;
    layer.append(box, label);
  }
  doc.body.append(layer);
}

function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize((was) => (was.width === el.clientWidth && was.height === el.clientHeight ? was : { width: el.clientWidth, height: el.clientHeight }));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref]);
  return size;
}

function PageFrame({ html, title, desktop, target }: { html: string; title: string; desktop: boolean; target: { id: string | null; count: number } }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const { width, height } = useSize(box);
  const scale = desktop && width && width < DESKTOP ? width / DESKTOP : 1;
  const place = useRef(0);
  const [loads, setLoads] = useState(0);

  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!loads || !doc?.body) return;
    drawMarks(doc, scale);
    if (typeof ResizeObserver === "undefined") return;
    // Photos and fonts arrive later and move things.
    const watch = new ResizeObserver(() => drawMarks(doc, scale));
    watch.observe(doc.body);
    return () => watch.disconnect();
  }, [loads, scale]);

  useEffect(() => {
    const doc = frame.current?.contentDocument;
    const el = target.id && doc ? markOf(doc, target.id) : null;
    if (!el || !doc?.defaultView) return;
    doc.defaultView.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + doc.defaultView.scrollY - doc.defaultView.innerHeight / 5));
    // Also after a load: the page may still have been drawing when the line was pressed.
  }, [target, loads]);

  return (
    <div className="hi-frame-box" ref={box}>
      <iframe
        ref={frame}
        className="hi-frame"
        title={title}
        // allow-same-origin only so the outlines can be drawn and the scroll place kept; no scripts are allowed in it.
        sandbox="allow-same-origin"
        srcDoc={html}
        style={scale === 1 ? undefined : { width: DESKTOP, height: height / scale, transform: `scale(${scale})` }}
        onLoad={() => {
          const win = frame.current?.contentWindow;
          if (!win) return;
          win.scrollTo(0, place.current);
          win.addEventListener("scroll", () => void (place.current = win.scrollY), { passive: true });
          setLoads((n) => n + 1);
        }}
      />
    </div>
  );
}

export type Side = "both" | "then" | "now";

/** Which pages are on screen, as pressed buttons. Narrow places have no room for both. */
export function SideSwitch({ side, onSide, both }: { side: Side; onSide: (side: Side) => void; both: boolean }) {
  const options: [Side, string][] = [...(both ? ([["both", "Side by side"]] as [Side, string][]) : []), ["then", "Then"], ["now", "Now"]];
  return (
    <div className="hi-seg" role="group" aria-label="Pages shown">
      {options.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={side === id} onClick={() => onSide(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function ComparePages({ preview, then, now, time, differences, side, target, heading: Title = "h3" }: {
  heading?: "h2" | "h3";
  preview: PreviewSite;
  /** The earlier page; null shows only the page as it is now. */
  then: Page | null;
  now: Page;
  time: string;
  differences: Difference[];
  side: Side;
  target: { then: string | null; now: string | null; count: number };
}) {
  const { sections } = useLinkedSections();
  // The site's details arrive as a new object every render; compare them by value.
  const key = JSON.stringify(preview);
  const marks = JSON.stringify([differences.flatMap((d) => d.then ?? []), differences.flatMap((d) => d.now ?? [])]);
  const [thenHtml, nowHtml] = useMemo(() => {
    const site = JSON.parse(key) as PreviewSite;
    const [a, b] = JSON.parse(marks) as [string[], string[]];
    return [then ? comparePage(site, then, sections ?? [], new Set(a)) : "", comparePage(site, now, sections ?? [], new Set(b))];
  }, [key, marks, then, now, sections]);
  const goThen = useMemo(() => ({ id: target.then, count: target.count }), [target]);
  const goNow = useMemo(() => ({ id: target.now, count: target.count }), [target]);
  const shown = then ? side : "now";
  const name = now.title || now.path;
  const column = (which: "then" | "now", heading: string, html: string, title: string, go: typeof goThen) => (
    <section className="hi-side" aria-label={heading}>
      <Title className="hi-side-title">{heading}</Title>
      {html ? <PageFrame html={html} title={title} desktop={shown === "both"} target={go} /> : <p className="hi-note hi-undrawn">This page can’t be drawn here. {which === "then" ? "What differs is listed above." : ""}</p>}
    </section>
  );
  return (
    <div className="hi-pages" data-side={shown}>
      {then && shown !== "now" ? column("then", `Then: ${time}`, thenHtml, `${name}, then: ${time}`, goThen) : null}
      {shown !== "then" ? column("now", "Now", nowHtml, `${name}, now`, goNow) : null}
    </div>
  );
}

/** Every difference as a line; the ones on the page are buttons that go to them. */
export function DifferenceLines({ list, onShow, shown = 4 }: { shown?: number; list: Difference[]; onShow: (d: Difference) => void }) {
  const [all, setAll] = useState(false);
  useEffect(() => setAll(false), [list]);
  if (!list.length) return null;
  return (
    <>
      <ul className="hi-lines">
        {(all ? list : list.slice(0, shown)).map((d, i) => (
          <li key={i}>
            {d.then || d.now ? (
              <button type="button" className="hi-line" title="Show it on the page" onClick={() => onShow(d)}>
                {d.text}
              </button>
            ) : (
              d.text
            )}
          </li>
        ))}
      </ul>
      {list.length > shown ? (
        <button type="button" className="hi-link" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${list.length} differences`}
        </button>
      ) : null}
    </>
  );
}
