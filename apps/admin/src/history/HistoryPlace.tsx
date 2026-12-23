/**
 * F140 (owner's pick A1): a page's history in the builder. The list is in the sidebar, under This page; then and now
 * lie side by side over the canvas. Bringing a version back is an ordinary change to the page: it is saved as a new
 * version on top, and Undo takes it back.
 */
import { createUsePuck, useGetPuck, type Data } from "@puckeditor/core";
import { createContext, useContext, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EditorFrameContext } from "../app-frame/EditorBar";
import { FrameIcon } from "../app-frame/icons";
import { fromPuckData, toPuckData } from "../pages/store";
import type { PreviewSite } from "../phone-sheet/PagePreview";
import { timeline } from "../undo/timeline";
import { ComparePages, DifferenceLines, SideSwitch, type Side } from "./Compare";
import { usePageHistory } from "./store";
import { useCompare } from "./use-compare";
import { VersionList } from "./VersionList";
import "./history.css";

/** Set where a page has a history to show (the page builder); null elsewhere. */
export const HistoryContext = createContext<{ path: string; preview: PreviewSite } | null>(null);
export const HISTORY_BUTTON = "hi-open-history";

const usePuck = createUsePuck();
/** Room for two readable pages. */
const WIDE = 720;

const canvasEl = () => document.querySelector<HTMLElement>('.Puck [class*="_PuckCanvas_"]');

/** The place over the canvas. While it is there the canvas is covered, so it can't be reached with the keyboard either. */
function useStage(): { host: HTMLElement | null; wide: boolean } {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const canvas = canvasEl();
    if (!canvas) return;
    const covered = [...canvas.children].filter((el): el is HTMLElement => el instanceof HTMLElement && !el.inert);
    covered.forEach((el) => (el.inert = true));
    document.documentElement.setAttribute("data-history", "");
    setHost(canvas);
    const measure = () => setWide(!canvas.clientWidth || canvas.clientWidth >= WIDE);
    measure();
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    watch?.observe(canvas);
    return () => {
      watch?.disconnect();
      covered.forEach((el) => (el.inert = false));
      document.documentElement.removeAttribute("data-history");
    };
  }, []);
  return { host, wide };
}

export function HistoryPlace({ onClose }: { onClose: () => void }) {
  const { path, preview } = useContext(HistoryContext)!;
  const { phase } = useContext(EditorFrameContext);
  const getPuck = useGetPuck();
  const data = useDeferredValue(usePuck((s) => s.appState.data as Data));
  const now = useMemo(() => fromPuckData(path, data), [path, data]);
  // Counts the saves that finished while this is open.
  const [saves, setSaves] = useState(0);
  const was = useRef(phase);
  useEffect(() => {
    if (phase === "saved" && was.current !== "saved") setSaves((n) => n + 1);
    was.current = phase;
  }, [phase]);
  const history = usePageHistory(path, saves);
  const compare = useCompare(history, now);
  const { host, wide } = useStage();
  const [side, setSide] = useState<Side>("both");
  const shown = !wide && side === "both" ? "then" : side;
  const title = useRef<HTMLHeadingElement>(null);
  const stage = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);

  const bringBack = () => {
    if (!compare.canBringBack || !compare.then) return;
    const next = toPuckData(compare.then);
    timeline.namePage(`version from ${compare.time}`, `Brought back: ${compare.time}`);
    getPuck().dispatch({ type: "setData", data: { ...next, zones: next.zones ?? {} }, recordHistory: true });
    onClose();
  };

  const page = now.title || path;
  return (
    <div className="af-place hi-place">
      <nav className="pd-path" aria-label="Path">
        <ol>
          <li>
            <button type="button" className="pd-path-step pd-path-page" onClick={onClose} aria-label="Back to This page">
              <FrameIcon name="back" size={14} />
              This page
            </button>
          </li>
          <li>
            <span className="pd-path-step pd-path-here" aria-current="location">
              History
            </span>
          </li>
        </ol>
      </nav>
      <h2 className="af-panel-title hi-title" ref={title} tabIndex={-1}>
        History
      </h2>
      <VersionList history={history} selected={compare.picked?.id ?? null} onPick={compare.pick} after={
          // Past the rest of a long list, for the keyboard.
          host ? (
            <button type="button" className="hi-skip" onClick={() => stage.current?.focus()}>
              Go to the comparison
            </button>
          ) : null
        } />
      {host
        ? createPortal(
            <section className="hi-stage" aria-label="Then and now">
              <div className="hi-bar">
                <h2 className="hi-stage-title" ref={stage} tabIndex={-1}>
                  History: {page}
                </h2>
                {compare.then ? <SideSwitch side={shown} onSide={setSide} both={wide} /> : null}
                <button type="button" className="hi-button" onClick={onClose}>
                  Back to the page
                </button>
                {compare.canBringBack ? (
                  <button type="button" className="hi-button hi-primary" onClick={bringBack}>
                    Bring this version back
                  </button>
                ) : null}
              </div>
              <div className="hi-said">
                <p role="status" className="hi-count">
                  {compare.said}
                </p>
                {compare.failed ? (
                  <button type="button" className="hi-button" onClick={compare.retry}>
                    Try again
                  </button>
                ) : null}
                <DifferenceLines
                  list={compare.differences}
                  onShow={(d) => {
                    // Shown alone, the page that has it comes forward.
                    if (shown === "then" && !d.then) setSide("now");
                    if (shown === "now" && !d.now) setSide("then");
                    compare.show(d);
                  }}
                />
                {compare.unknown ? <p className="hi-note">This version has a block Crust no longer uses, so it can’t be brought back.</p> : null}
                {compare.then ? <p className="hi-note">Shown with today’s colours, header and footer. Visitors see a version you bring back after you publish.</p> : null}
              </div>
              <ComparePages preview={preview} then={compare.then} now={now} time={compare.time} differences={compare.differences} side={shown} target={compare.target} />
            </section>,
            host,
          )
        : null}
    </div>
  );
}
