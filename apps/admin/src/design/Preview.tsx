import type { ColorRole, Site } from "@crust/blocks";
import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { roleForElement } from "../settings/pick";
import { useLinkedSections } from "../linked/store";
import type { Draw } from "./drawings";
import { ScaledPage, type ScreenId } from "./ScaledPage";

const widths = [
  { id: "desktop", label: "Desktop" },
  { id: "tablet", label: "Tablet" },
  { id: "mobile", label: "Phone" },
] as const;

/** A page exactly as the publish step renders it, with a choice of widths. */
export interface PreviewProps {
  site: Site;
  draw: Draw;
  /** What it says above the page, and the frame's name for screen readers. */
  note: string;
  title: string;
  /** Which page is shown, and the way to edit it. */
  tools?: ReactNode;
  /** Click on the preview: which part styles that spot (pointer shortcut, F014; the list is the keyboard's way). */
  onPick?: (role: ColorRole, el: Element) => void;
}

const narrow = () => typeof matchMedia === "function" && matchMedia("(max-width: 899px)").matches;

export function Preview({ site, draw, note, title, tools, onPick }: PreviewProps) {
  // Narrow screens: it can be folded to its bar, and on a phone it starts that way.
  const [open, setOpen] = useState(() => !(typeof matchMedia === "function" && matchMedia("(max-width: 599px)").matches));
  const deferredSite = useDeferredValue(site);
  // On a phone, start with the phone layout; a scaled-down desktop page is unreadable there.
  const [widthId, setWidthId] = useState<ScreenId>(() => (narrow() ? "mobile" : "desktop"));

  // F076: linked sections, for a footer built from blocks (and pages that show one).
  const { sections } = useLinkedSections();
  // A section that is gone or still loading draws as nothing; only settings that can't be drawn give no page.
  const html = useMemo(() => draw(deferredSite, sections ?? []) || null, [deferredSite, draw, sections]);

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
      <div className="st-preview-pane" id="st-preview-pane" role="group" aria-label={title} tabIndex={0}>
        {html === null ? (
          <p className="st-preview-error">The preview can't be drawn with these settings. If a field is marked in red, fix it and the preview comes back.</p>
        ) : (
          <ScaledPage html={html} size={widthId} title={title} onPick={onPick && ((el) => onPick(roleForElement(el), el))} />
        )}
      </div>
    </section>
  );
}
