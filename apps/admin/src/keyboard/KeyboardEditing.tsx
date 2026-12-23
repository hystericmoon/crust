/**
 * Keyboard editing for the builder (F005). Every drag action has a key:
 *
 *   Enter            select the focused block (fields open on the right)
 *   Alt+↑ / Alt+↓    move the block up / down
 *   Alt+←            move it out of its section or column
 *   Alt+→            move it into the section or columns above it
 *   Alt+Shift+← / →  move it to the previous / next column
 *   Enter on a block in the list   add it after the selected block
 *   Escape           deselect
 *   ?                keyboard help
 *
 * The same moves are buttons on the selected block's action bar. Results are
 * announced in a polite live region.
 */
import { isInlineEditing, isInlineType, startInlineEdit } from "../inline-text/store";
import { ActionBar, createUsePuck, useGetPuck, type ComponentData, type Config, type Data } from "@puckeditor/core";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { SectionToolbar } from "../sections/editing";
import { returnToBox } from "../page-drawing/return";
import { availableMoves, planInsert, planMove, type MoveKind } from "./moves";
import { installDragStatus } from "./drag-status";
import { installFocusClear } from "./focus-clear";
import { installPuckChromeFixes } from "./puck-chrome";
import { installTooltips } from "./tooltips";

type PuckApi = ReturnType<ReturnType<typeof useGetPuck>>;
const usePuckSelector = createUsePuck();

// --- Announcements --------------------------------------------------------

let message = "";
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export function announce(text: string) {
  // Clear first so the same text twice is still read out.
  message = "";
  emit();
  setTimeout(() => {
    message = text;
    emit();
  }, 50);
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// --- Help dialog ----------------------------------------------------------

let helpOpener: (() => void) | null = null;
export const openKeyboardHelp = () => helpOpener?.();

const shortcuts: [string, string][] = [
  ["Tab", "Move between blocks on the page"],
  ["Enter", "Select the block and edit it in the panel on the right; on a heading or text, type right on the page (Escape to finish)"],
  ["Alt + ↑ / ↓", "Move the block up or down"],
  ["Alt + ←", "Move the block out of its section or column"],
  ["Alt + →", "Move the block into the section or columns above it"],
  ["Alt + Shift + ← / →", "Move the block to the previous or next column"],
  ["Enter", "In the block list: add that block after the selected one (or at the end of the last section)"],
  ["Layouts", "Top-bar button: add a designed section or a whole page after the selected section (or at the end)"],
  ["Ctrl or ⌘ + Z", "Undo the last change, on the page or in Styles, Header and Footer (add Shift to redo)"],
  ["Escape", "Deselect"],
  ["?", "Show these shortcuts"],
];

function KeyboardHelp() {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    helpOpener = () => ref.current?.showModal();
    return () => {
      helpOpener = null;
    };
  }, []);
  return (
    <dialog ref={ref} className="kb-help" aria-labelledby="kb-help-title">
      <h2 id="kb-help-title">Keyboard shortcuts</h2>
      <p>On a Mac, Alt is the Option key. The same moves are buttons on the selected block.</p>
      <table>
        <tbody>
          {shortcuts.map(([keys, what]) => (
            <tr key={keys + what}>
              <th scope="row">
                <kbd>{keys}</kbd>
              </th>
              <td>{what}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <form method="dialog">
        <button className="kb-help-close" autoFocus>
          Close
        </button>
      </form>
    </dialog>
  );
}

// --- Actions ----------------------------------------------------------------

let canvasDoc: Document | null = null;

const labelOf = (config: Config, item: ComponentData) => config.components[item.type]?.label ?? item.type;

/** F093: what a drag id means in words: a block's name, "the page", or "inside Columns". */
export function dragName(puck: PuckApi, id: string): string {
  // Puck throws for an id that isn't on the page yet, like an element being dragged in from the list.
  const find = (blockId: string) => {
    try {
      return puck.getItemById(blockId);
    } catch {
      return undefined;
    }
  };
  const item = find(id);
  if (item) return labelOf(puck.config, item);
  const [owner] = id.split(":");
  if (!owner || owner === "root") return "the page";
  const parent = find(owner);
  return parent ? `inside ${labelOf(puck.config, parent)}` : id.replace(/-[\w-]{6,}$/, "");
}

export function focusBlock(id: string) {
  // Wait for Puck to re-render the canvas before moving focus back.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const el = canvasDoc?.querySelector<HTMLElement>(`[data-puck-component="${CSS.escape(id)}"]`);
      el?.focus({ preventScroll: false });
      el?.scrollIntoView({ block: "nearest" });
    }),
  );
}

/**
 * "Skip to page" (F069, WCAG 2.4.1): straight to the first block on the
 * canvas, past the top bar and the block list (33 Tab presses before).
 * An empty page focuses the canvas itself.
 */
export function skipToPage(): boolean {
  const first = canvasDoc?.querySelector<HTMLElement>("[data-puck-component]");
  if (first) {
    first.focus();
    first.scrollIntoView({ block: "nearest" });
    return true;
  }
  const frame = document.querySelector<HTMLIFrameElement>("iframe#preview-frame");
  frame?.focus();
  return !!frame;
}

/** Takes the getter, not a snapshot: right after a move the snapshot's positions are stale. */
export function select(getPuck: () => PuckApi, id: string | null) {
  const puck = getPuck();
  puck.dispatch({ type: "setUi", ui: { itemSelector: id ? (puck.getSelectorForId(id) ?? null) : null } });
}

const moveNames: Record<MoveKind, string> = {
  up: "up",
  down: "down",
  out: "out of its container",
  into: "into the block above",
  prevSlot: "to the previous column",
  nextSlot: "to the next column",
};

export function runMove(getPuck: () => PuckApi, id: string, kind: MoveKind) {
  const puck = getPuck();
  const data = puck.appState.data as Data;
  const plan = planMove(data, puck.config, id, kind);
  const item = puck.getItemById(id);
  if (!plan) {
    if (item) announce(`${labelOf(puck.config, item)} can't move ${moveNames[kind]} from here.`);
    return;
  }
  puck.dispatch(plan.action);
  select(getPuck, id);
  focusBlock(id);
  announce(plan.announcement);
}

function runInsert(getPuck: () => PuckApi, type: string) {
  const puck = getPuck();
  const selected = puck.selectedItem?.props.id as string | undefined;
  const newId = `${type}-${crypto.randomUUID()}`;
  const plan = planInsert(puck.appState.data as Data, puck.config, type, selected ?? null, newId);
  if (!plan) return;
  puck.dispatch(plan.action);
  select(getPuck, newId);
  focusBlock(newId);
  announce(plan.announcement);
}

// Canvas nodes come from the iframe's own window, so `instanceof Element`
// is false for them; check for the method instead.
const asElement = (t: EventTarget | null): Element | null =>
  t && typeof (t as Element).closest === "function" ? (t as Element) : null;

const isTyping = (t: EventTarget | null) =>
  asElement(t)?.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']") != null;

const arrowMoves: Record<string, [MoveKind, MoveKind | null]> = {
  ArrowUp: ["up", null],
  ArrowDown: ["down", null],
  ArrowLeft: ["out", "prevSlot"],
  ArrowRight: ["into", "nextSlot"],
};

/** One handler for the main page and the canvas iframe. */
export function handleKey(e: KeyboardEvent, getPuck: () => PuckApi) {
  if (e.defaultPrevented || isTyping(e.target) || isInlineEditing()) return;
  const target = asElement(e.target);
  const puck = getPuck();

  // Add a block from the list.
  const drawerItem = target?.closest<HTMLElement>("[data-puck-drawer-item]");
  if (drawerItem && (e.key === "Enter" || e.key === " ")) {
    const type = drawerItem.dataset.testid?.replace(/^drawer-item:/, "");
    if (type) {
      e.preventDefault();
      e.stopPropagation();
      runInsert(getPuck, type);
    }
    return;
  }

  if (e.key === "?" && !e.altKey && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    openKeyboardHelp();
    return;
  }

  const block = target?.closest<HTMLElement>("[data-puck-component]");
  const focusedId = block?.dataset.puckComponent;

  if (e.key === "Enter" && block && target === block) {
    e.preventDefault();
    select(getPuck, focusedId!);
    const item = puck.getItemById(focusedId!);
    // F090: a heading or text block opens for typing right on the page.
    if (item && isInlineType(item.type)) {
      startInlineEdit(focusedId!);
      announce(`Typing in ${labelOf(puck.config, item)}. Escape to finish.`);
      return;
    }
    if (item) announce(`${labelOf(puck.config, item)} selected. Edit it in the panel on the right; Alt and the arrow keys move it.`);
    return;
  }

  if (e.key === "Escape" && puck.selectedItem && !target?.closest("dialog")) {
    // F109: from the block's settings in the sidebar, the page drawing comes back with the keyboard on that block's box.
    // Also when focus had fallen to the page body, so it does not stay lost.
    if (!target || target === document.body || target.closest(".af-section-settings")) returnToBox(String(puck.selectedItem.props.id));
    select(getPuck, null);
    announce("Nothing selected.");
    return;
  }

  const arrow = arrowMoves[e.key];
  if (arrow && e.altKey && !e.ctrlKey && !e.metaKey) {
    const id = focusedId ?? (puck.selectedItem?.props.id as string | undefined);
    if (!id) return;
    const kind = e.shiftKey ? arrow[1] : arrow[0];
    if (!kind) return;
    e.preventDefault();
    e.stopPropagation();
    runMove(getPuck, id, kind);
  }
}

// --- Screen-reader labels on canvas blocks --------------------------------

const HELP_ID = "crust-block-help";

function summary(item: ComponentData): string {
  const text = ["text", "title", "label", "alt"].map((k) => item.props[k]).find((v) => typeof v === "string" && v.trim());
  if (typeof text !== "string") return "";
  const one = text.replace(/\s+/g, " ").trim();
  return one.length > 50 ? `${one.slice(0, 49)}…` : one;
}

function labelBlocks(doc: Document, puck: PuckApi) {
  if (!doc.getElementById(HELP_ID)) {
    const help = doc.createElement("p");
    help.id = HELP_ID;
    help.hidden = true;
    help.textContent = "Enter to select and edit. Alt and arrow keys to move. Question mark for all shortcuts.";
    doc.body.appendChild(help);
  }
  const set = (el: Element, name: string, value: string) => {
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  };
  // F093: the page being edited is the canvas document's main content.
  const root = doc.querySelector<HTMLElement>("[class*='_DropZone--isRootZone_']");
  if (root) {
    set(root, "role", "main");
    set(root, "aria-label", "Page content");
  }
  for (const el of doc.querySelectorAll<HTMLElement>("[data-puck-component]")) {
    const item = puck.getItemById(el.dataset.puckComponent ?? "");
    if (!item) continue;
    const text = summary(item);
    set(el, "aria-label", text ? `${labelOf(puck.config, item)}: ${text}` : labelOf(puck.config, item));
    // A group, not a button: a block holds buttons and links of its own (nested controls),
    // and a button's name must contain its visible words, which a block's label doesn't.
    set(el, "role", "group");
    // The drag library marks these as pressed/grabbed buttons; both are wrong on a group, and drag status is spoken (drag-status.ts).
    el.removeAttribute("aria-pressed");
    el.removeAttribute("aria-grabbed");
    set(el, "aria-roledescription", "block");
    set(el, "aria-describedby", HELP_ID);
    set(el, "aria-keyshortcuts", "Enter Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight");
  }
}

// --- Puck overrides ---------------------------------------------------------

/** overrides.puck: listens on the main page and hosts the live region and help. */
export function KeyboardRoot({ children }: { children: ReactNode }) {
  const getPuck = useGetPuck();
  const live = useSyncExternalStore(subscribe, () => message);
  useEffect(() => {
    // Tooltips first, so Escape closes an open tooltip before it deselects.
    const removeTooltips = installTooltips(document);
    const removeChromeFixes = installPuckChromeFixes(document);
    const removeFocusClear = installFocusClear(document);
    const removeDragStatus = installDragStatus(document, (id) => dragName(getPuck(), id), announce);
    const onKey = (e: KeyboardEvent) => handleKey(e, getPuck);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      removeDragStatus();
      removeFocusClear();
      removeChromeFixes();
      removeTooltips();
    };
  }, [getPuck]);
  return (
    <>
      <a
        className="kb-skip"
        href="#preview-frame"
        onClick={(e) => {
          e.preventDefault();
          skipToPage();
        }}
      >
        Skip to page
      </a>
      {children}
      <div className="kb-live" role="status" aria-live="polite">
        {live}
      </div>
      <KeyboardHelp />
    </>
  );
}

/**
 * A008: the selected top section's bar floats above its top edge, which is
 * where the site header sits, so it hid the header's menu and button. For the
 * first section only, drop the bar just inside the section instead (8px down).
 * Puck's own offset is kept in data-cr-top and put back when the section is
 * no longer first.
 */
export function keepFirstBarInside(doc: Document, bar: HTMLElement, scale: number): void {
  const box = bar.closest("[class*='_DraggableComponent_']");
  const first = doc.querySelector("[data-puck-dropzone='root:default-zone'] > [data-puck-component]");
  const isFirst = !!box && !!first && Math.abs(box.getBoundingClientRect().top - first.getBoundingClientRect().top) < 2;
  if (isFirst) {
    if (bar.dataset.crTop === undefined) bar.dataset.crTop = bar.style.top;
    const inside = `${8 * scale}px`;
    if (bar.style.top !== inside) bar.style.top = inside;
  } else if (bar.dataset.crTop !== undefined) {
    bar.style.top = bar.dataset.crTop;
    delete bar.dataset.crTop;
  }
}

/**
 * F069: Puck right-aligns the selected block's action bar and scales it up
 * by 1/zoom, so the Section toolbar (style, Height, Image, Save as layout,
 * Make linked) came out wider than the canvas and hung off its left edge;
 * opening a name box then scrolled the whole canvas sideways. Cap each bar
 * at the room it has (its right edge, less a margin, in unscaled pixels) so
 * it wraps onto a second row instead, and put the canvas scroll back when
 * something pushed it sideways.
 */
export function fitActionBars(doc: Document): void {
  for (const bar of doc.querySelectorAll<HTMLElement>("[class*='_DraggableComponent-actions_']")) {
    const scale = Number(/scale\(([\d.]+)/.exec(bar.style.transform)?.[1] ?? 1) || 1;
    const right = bar.getBoundingClientRect().right + (doc.defaultView?.scrollX ?? 0);
    const room = Math.max(160, Math.floor((Math.min(right, doc.documentElement.clientWidth) - 8) / scale));
    if (bar.style.maxWidth !== `${room}px`) bar.style.maxWidth = `${room}px`;
    keepFirstBarInside(doc, bar, scale);
  }
  const view = doc.defaultView;
  if (view && view.scrollX !== 0) view.scrollTo({ left: 0, top: view.scrollY });
}

/** overrides.iframe: the canvas lives in its own document. */
export function KeyboardCanvas({ children, document: doc }: { children: ReactNode; document?: Document }) {
  const getPuck = useGetPuck();
  useEffect(() => {
    if (!doc) return;
    canvasDoc = doc;
    // F093: the canvas is a document of its own and needs a title (WCAG 2.4.2).
    if (!doc.title) doc.title = "Page preview";
    const removeTooltips = installTooltips(doc);
    const removeFocusClear = installFocusClear(doc);
    const onKey = (e: KeyboardEvent) => handleKey(e, getPuck);
    doc.addEventListener("keydown", onKey, true);
    let frame = 0;
    const relabel = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        labelBlocks(doc, getPuck());
        fitActionBars(doc);
      });
    };
    // A name box's field taking focus can scroll the canvas sideways; undo that.
    const onScroll = () => {
      if (doc.defaultView && doc.defaultView.scrollX !== 0) relabel();
    };
    doc.defaultView?.addEventListener("scroll", onScroll);
    const observer = new MutationObserver(relabel);
    observer.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-roledescription", "aria-describedby", "aria-pressed", "aria-grabbed"] });
    relabel();
    return () => {
      doc.removeEventListener("keydown", onKey, true);
      doc.defaultView?.removeEventListener("scroll", onScroll);
      removeTooltips();
      removeFocusClear();
      observer.disconnect();
      cancelAnimationFrame(frame);
      if (canvasDoc === doc) canvasDoc = null;
    };
  }, [doc, getPuck]);
  return <>{children}</>;
}

const icons: Record<MoveKind, string> = {
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  out: "M9 6l-6 6 6 6M3 12h12M21 4v16",
  into: "M15 6l6 6-6 6M21 12H9M3 4v16",
  prevSlot: "M10 6l-6 6 6 6M4 12h16",
  nextSlot: "M14 6l6 6-6 6M20 12H4",
};
/** F097: the word beside a move icon on a selected section's toolbar. */
const moveWords: Record<MoveKind, string> = { up: "Move up", down: "Move down", out: "Move out", into: "Move into", prevSlot: "Move left", nextSlot: "Move right" };
const actionLabels: Record<MoveKind, string> = {
  up: "Move up (Alt+↑)",
  down: "Move down (Alt+↓)",
  out: "Move out of container (Alt+←)",
  into: "Move into block above (Alt+→)",
  prevSlot: "Move to previous column (Alt+Shift+←)",
  nextSlot: "Move to next column (Alt+Shift+→)",
};

/** overrides.actionBar: Puck's bar plus the keyboard moves as labelled buttons. */
export function KeyboardActionBar({
  label,
  children,
  parentAction,
}: {
  label?: string;
  children: ReactNode;
  parentAction: ReactNode;
}) {
  const getPuck = useGetPuck();
  // Subscribe, so the buttons update after each move.
  const data = usePuckSelector((s) => s.appState.data) as Data;
  const config = usePuckSelector((s) => s.config);
  const id = usePuckSelector((s) => s.selectedItem?.props.id) as string | undefined;
  const moves = id ? availableMoves(data, config, id) : [];
  const isSectionSel = usePuckSelector((s) => s.selectedItem?.type) === "Section";
  const moveGroup = moves.length ? (
    <>
      {moves.map((kind) => (
        <ActionBar.Action key={kind} label={actionLabels[kind]} aria-label={actionLabels[kind]} onClick={() => runMove(getPuck, id!, kind)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d={icons[kind]} />
          </svg>
          {isSectionSel ? <span className="kb-word">{moveWords[kind]}</span> : null}
        </ActionBar.Action>
      ))}
    </>
  ) : null;
  // F089: a selected Section gets one row (Section, Style, Layout, Move, More); other blocks keep the plain bar.
  const isSection = usePuckSelector((s) => s.selectedItem?.type) === "Section";
  const typeBlock = isInlineType(usePuckSelector((s) => s.selectedItem?.type));
  const bar = (
    <ActionBar>
      <ActionBar.Group>
        {parentAction}
        {label ? <ActionBar.Label label={label} /> : null}
      </ActionBar.Group>
      {isSection ? null : moveGroup ? <ActionBar.Group>{moveGroup}</ActionBar.Group> : null}
      {typeBlock && id ? (
        <ActionBar.Group>
          <ActionBar.Action label="Type on the page" aria-label="Type on the page" onClick={() => startInlineEdit(id)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M4 7V5h16v2M12 5v14M9 19h6" />
            </svg>
          </ActionBar.Action>
        </ActionBar.Group>
      ) : null}
      <ActionBar.Group>{children}</ActionBar.Group>
      {isSection ? <SectionToolbar moves={moveGroup} /> : null}
    </ActionBar>
  );
  // F097: on a section, Duplicate and Delete also say their names (CSS reads the button's title).
  return isSection ? <div className="kb-words">{bar}</div> : bar;
}
