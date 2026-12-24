/**
 * F138: the builder's side of the one Undo: the page's history joins the timeline, Undo, Redo and their keys work on
 * the timeline instead of the page alone, and a message names what was taken back. It stays until it is dismissed or
 * something else changes (no time limit, WCAG 2.2.1), and is read out without moving the focus (4.1.3).
 */
import { createUsePuck, useGetPuck, type Data } from "@puckeditor/core";
import { useEffect, useRef } from "react";
import { FrameIcon } from "../app-frame/icons";
import { announce } from "../keyboard/KeyboardEditing";
import { describePage } from "./describe";
import { timeline, useTimeline, type Direction } from "./timeline";
import "./undo.css";

type PuckApi = ReturnType<ReturnType<typeof useGetPuck>>;
const usePuck = createUsePuck();

const UNDO_BUTTON = "af-undo";

/** Goes to one entry of Puck's history. Puck would also bring back the panels as they were then; they stay as they are now. */
function showEntry(getPuck: () => PuckApi, index: number) {
  const puck = getPuck();
  const ui = puck.appState.ui;
  const selected = puck.selectedItem?.props.id as string | undefined;
  puck.history.setHistoryIndex(index);
  const after = getPuck();
  let itemSelector: typeof ui.itemSelector = null;
  if (selected) {
    try {
      itemSelector = after.getSelectorForId(selected) ?? null;
    } catch {
      // The selected block was the one taken back.
    }
  }
  after.dispatch({ type: "setUi", ui: { ...ui, itemSelector, field: { ...ui.field, focus: null } }, recordHistory: false });
}

/** Puck writes an edit into its history a quarter of a second after it is made. */
const RECORD_MS = 300;
/** Whether the page has an edit that isn't in the history yet; set while the builder is open. */
let unrecorded: () => boolean = () => false;
let waiting: ReturnType<typeof setTimeout> | undefined;

/**
 * Undo or redo one step. Pressed right after an edit, it waits until that edit is recorded; it would otherwise be
 * skipped, and the edit before it taken back.
 */
export function step(direction: Direction) {
  if (waiting) return;
  if (!unrecorded()) return stepNow(direction);
  waiting = setTimeout(() => {
    waiting = undefined;
    stepNow(direction);
  }, RECORD_MS);
}

/** Does the step. A focused control that disappears with the change hands the focus to the Undo button. */
function stepNow(direction: Direction) {
  const focused = document.activeElement;
  if (!(direction === "undo" ? timeline.undo() : timeline.redo())) {
    announce(direction === "undo" ? "Nothing to undo." : "Nothing to redo.");
    return;
  }
  if (!focused || focused === document.body) return;
  requestAnimationFrame(() => {
    if (!focused.isConnected && (document.activeElement === document.body || !document.activeElement)) document.getElementById(UNDO_BUTTON)?.focus();
  });
}

const asElement = (t: EventTarget | null) => (t && typeof (t as Element).closest === "function" ? (t as Element) : null);

/** Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl/Cmd+Y, before Puck's own (which only know the page). */
export function undoKey(e: KeyboardEvent): void {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.defaultPrevented) return;
  const key = e.key.toLowerCase();
  if (key !== "z" && !(key === "y" && !e.shiftKey)) return;
  const target = asElement(e.target);
  // Text being typed on the page or in the text editor has its own undo.
  if (target?.closest("[contenteditable=''], [contenteditable='true'], [data-inline-editing]")) return;
  // Dialogs and search boxes aren't part of the site: the browser's own undo works there, and the page behind stays as it is.
  if (target?.closest("dialog, [role='dialog'], input[type='search']")) return e.stopPropagation();
  e.preventDefault();
  e.stopPropagation();
  step(key === "z" && !e.shiftKey ? "undo" : "redo");
}

/** Installs the keys on one document (the app, or the canvas, which is a document of its own). */
export function installUndoKeys(doc: Document): () => void {
  doc.addEventListener("keydown", undoKey, true);
  return () => doc.removeEventListener("keydown", undoKey, true);
}

/** Puts the page's edits on the timeline. Lives inside Puck. */
export function PageUndoWatcher() {
  const getPuck = useGetPuck();
  const histories = usePuck((s) => s.history.histories);
  const index = usePuck((s) => s.history.index);
  /** Entries already looked at; the first one is the page as it was opened. */
  const seen = useRef(new Set<string>());

  useEffect(() => {
    for (let i = 1; i <= index && i < histories.length; i++) {
      const entry = histories[i]!;
      const id = String(entry.id);
      if (seen.current.has(id)) continue;
      seen.current.add(id);
      const label = describePage(histories[i - 1]!.state.data as Data, entry.state.data as Data, getPuck().config);
      if (label) timeline.recordPage(id, label);
    }
  }, [histories, index, getPuck]);

  useEffect(() => {
    const release = timeline.onPage((id, direction) => {
      const at = getPuck().history.histories.findIndex((h) => String(h.id) === id);
      if (at < 1) return false;
      showEntry(getPuck, direction === "undo" ? at - 1 : at);
      return true;
    });
    unrecorded = () => {
      const { appState, history } = getPuck();
      const last = history.histories[history.index]?.state.data;
      return !!last && last !== appState.data && JSON.stringify(last) !== JSON.stringify(appState.data);
    };
    return () => {
      release();
      timeline.dropPage();
      unrecorded = () => false;
      clearTimeout(waiting);
      waiting = undefined;
    };
  }, [getPuck]);
  useEffect(() => installUndoKeys(document), []);
  return null;
}

const isMac = () => /Mac|iP(hone|ad)/.test(navigator.platform);

/** The top bar's two buttons. They stay focusable with nothing to do, so the last Undo doesn't drop the focus. */
export function UndoRedoButtons() {
  const { steps, at } = useTimeline();
  const [back, forward] = [steps[at - 1], steps[at]];
  const keys = isMac() ? { undo: "⌘Z", redo: "⇧⌘Z" } : { undo: "Ctrl+Z", redo: "Ctrl+Shift+Z" };
  return (
    <>
      <button type="button" id={UNDO_BUTTON} className="af-icon-button" aria-label="Undo" title={back ? `Undo: ${back.label} (${keys.undo})` : "Nothing to undo"} aria-disabled={!back} onClick={() => step("undo")}>
        <FrameIcon name="undo" />
      </button>
      <button type="button" className="af-icon-button" aria-label="Redo" title={forward ? `Redo: ${forward.label} (${keys.redo})` : "Nothing to redo"} aria-disabled={!forward} onClick={() => step("redo")}>
        <FrameIcon name="redo" />
      </button>
    </>
  );
}

/** "Undid: Primary colour", with the way back beside it. The words are in a live region; the buttons are not. */
export function UndoMessage() {
  const { note } = useTimeline();
  const text = note ? (note.direction === "did" ? note.label : `${note.direction === "undo" ? "Undid" : "Redid"}: ${note.label}`) : "";
  const other = note?.direction === "undo" ? "redo" : "undo";
  return (
    <div className="un-note" data-open={note ? "" : undefined}>
      <p role="status" aria-live="polite" className="un-text">
        {/* A new element each time, so the same words twice are read out twice. */}
        {note ? <span key={note.count}>{text}</span> : null}
      </p>
      {note ? (
        <>
          <button type="button" className="un-button" onClick={() => step(other)}>
            {other === "redo" ? "Redo" : "Undo"}
          </button>
          <button
            type="button"
            className="un-button un-close"
            aria-label="Dismiss"
            title="Dismiss"
            onClick={() => {
              timeline.dismiss();
              document.getElementById(UNDO_BUTTON)?.focus();
            }}
          >
            <span aria-hidden="true">×</span>
          </button>
        </>
      ) : null}
    </div>
  );
}
