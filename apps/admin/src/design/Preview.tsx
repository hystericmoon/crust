import type { ColorRole, Page, Site } from "@crust/blocks";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { roleForElement } from "../settings/pick";
import { useLinkedSections } from "../linked/store";
import { previewHtml } from "../phone-sheet/PagePreview";

const widths = [
  { id: "desktop", label: "Desktop", width: 1280, screen: 800 },
  { id: "tablet", label: "Tablet", width: 768, screen: 1024 },
  { id: "mobile", label: "Phone", width: 375, screen: 812 },
] as const;
type WidthId = (typeof widths)[number]["id"];

/**
 * The frame is as tall as the page, so a section "as tall as the screen" would grow with it at every measure. In here
 * a screen has a fixed height.
 */
const screenHeights = (screen: number) =>
  `<style>${[["medium", 0.5], ["large", 0.75], ["full", 1]].map(([name, part]) => `.cr-height-${name}{min-height:${screen * (part as number)}px!important}`).join("")}</style>`;

/**
 * A page exactly as the publish step renders it, in a sandboxed iframe
 * scaled to fit. No scripts run inside it.
 */
export interface PreviewProps {
  site: Site;
  page: Page;
  /** What it says above the page, and the frame's name for screen readers. */
  note: string;
  title: string;
  /** Which page is shown, and the way to edit it. */
  tools?: ReactNode;
  /** Click on the preview: which part styles that spot (pointer shortcut, F014; the list is the keyboard's way). */
  onPick?: (role: ColorRole, el: Element) => void;
}

const narrow = () => typeof matchMedia === "function" && matchMedia("(max-width: 899px)").matches;

export function Preview({ site, page, note, title, tools, onPick }: PreviewProps) {
  // Narrow screens: it can be folded to its bar, and on a phone it starts that way.
  const [open, setOpen] = useState(() => !(typeof matchMedia === "function" && matchMedia("(max-width: 599px)").matches));
  const deferredSite = useDeferredValue(site);
  // On a phone, start with the phone layout; a scaled-down desktop page is unreadable there.
  const [widthId, setWidthId] = useState<WidthId>(() => (narrow() ? "mobile" : "desktop"));
  const { width, screen } = widths.find((w) => w.id === widthId)!;
  const paneRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [paneWidth, setPaneWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(800);

  // F076: linked sections, for a footer built from blocks (and pages that show one).
  const { sections } = useLinkedSections();
  const html = useMemo(() => {
    const { tokens, ...rest } = deferredSite;
    // A section that is gone or still loading draws as nothing; only settings that can't be drawn give no page.
    const drawn = previewHtml({ site: rest, tokens }, page, sections ?? [], undefined, false);
    return drawn ? drawn.replace("</head>", `${screenHeights(screen)}</head>`) : null;
  }, [deferredSite, page, sections, screen]);

  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    const observer = new ResizeObserver(([entry]) => setPaneWidth(entry?.contentRect.width ?? 0));
    observer.observe(pane);
    return () => observer.disconnect();
  }, []);

  const measure = () => {
    const doc = frameRef.current?.contentDocument;
    // The body, not <html>: <html> is never shorter than the iframe itself.
    if (doc?.body) setContentHeight(Math.max(200, Math.ceil(doc.body.getBoundingClientRect().height)));
  };

  // Re-measure when the width changes: text reflows, so the height does too.
  useEffect(() => {
    const id = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(id);
  }, [width, html]);

  const scale = paneWidth > 0 ? Math.min(1, paneWidth / width) : 1;

  // The iframe ignores the pointer (no scripts run in it); map the click on
  // the stage back into the page's own coordinates instead.
  const pick = (e: MouseEvent<HTMLDivElement>) => {
    const doc = frameRef.current?.contentDocument;
    if (!onPick || !doc) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const el = doc.elementFromPoint((e.clientX - rect.left) / scale, (e.clientY - rect.top) / scale);
    if (el) onPick(roleForElement(el), el);
  };

  return (
    <section className={open ? "st-preview" : "st-preview is-collapsed"} aria-label="Preview">
      <div className="st-preview-bar">
        <span className="st-preview-title">{note}</span>
        {tools}
        <div className="st-segmented" role="group" aria-label="Preview width">
          {widths.map((w) => (
            <button
              key={w.id}
              type="button"
              className="st-segment"
              aria-pressed={w.id === widthId}
              onClick={() => setWidthId(w.id)}
            >
              {w.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="st-button st-preview-toggle"
          aria-expanded={open}
          aria-controls="st-preview-pane"
          onClick={() => setOpen(!open)}
        >
          {open ? "Hide preview" : "Show preview"}
        </button>
        {onPick ? <p className="st-preview-hint">Click part of the page to jump to its settings.</p> : null}
      </div>
      {/* It scrolls and holds nothing to focus, so it takes the focus itself (WCAG 2.1.1). */}
      <div className="st-preview-pane" id="st-preview-pane" ref={paneRef} role="group" aria-label={title} tabIndex={0}>
        {html === null ? (
          <p className="st-preview-error">The preview can't be drawn with these settings. If a field is marked in red, fix it and the preview comes back.</p>
        ) : (
          <div
            className={onPick ? "st-preview-stage is-pickable" : "st-preview-stage"}
            style={{ width: width * scale, height: contentHeight * scale }}
            onClick={pick}
            title={onPick ? "Click part of the page to find its settings" : undefined}
          >
            <iframe
              ref={frameRef}
              title={title}
              sandbox="allow-same-origin"
              tabIndex={-1}
              srcDoc={html}
              onLoad={measure}
              style={{ width, height: contentHeight, transform: `scale(${scale})` }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
