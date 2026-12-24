/**
 * F108: "This page" draws the page as nested boxes: sections, columns side by side, elements inside.
 * - Hover or focus a box and its block is outlined on the canvas; hover a block on the canvas and its box lights up.
 * - Click (or Enter/Space) selects the block; its settings open in the sidebar (F099).
 * - Keyboard: a WAI-ARIA tree. Up/Down walk, Right opens or goes in, Left folds or goes out, Home/End,
 *   Alt+Up/Down moves the block (the same moves as the canvas toolbar, so nothing is drag-only; WCAG 2.5.7),
 *   Delete removes the box the keyboard is on (Puck's own Delete would remove whichever block was last selected).
 * - A dot marks the sections changed since the page was opened.
 */
import { createUsePuck, useGetPuck, type Data } from "@puckeditor/core";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { announce, select } from "../keyboard/KeyboardEditing";
import { findById, planMove } from "../keyboard/moves";
import { clearReturn, takeReturn } from "./return";
import "./page-drawing.css";
import { changedSections, drawPage, parentOf, spokenExtra, walkOrder, type DrawNode } from "./tree";

const usePuck = createUsePuck();

const FIND = "data-crust-find";

/** Whether the box `key` is `node` or somewhere inside it. */
const within = (node: DrawNode, key: string): boolean => node.key === key || node.children.some((c) => within(c, key));

function canvasDoc(): Document | null {
  return document.querySelector<HTMLIFrameElement>("iframe#preview-frame")?.contentDocument ?? null;
}

/** Outlines one block on the canvas (or none). Scrolls it into view when asked (keyboard focus). */
export function findOnCanvas(id: string | null, scroll = false) {
  const doc = canvasDoc();
  if (!doc) return;
  doc.querySelectorAll(`[${FIND}]`).forEach((el) => el.removeAttribute(FIND));
  if (!id) return;
  const el = doc.querySelector<HTMLElement>(`[data-puck-component="${CSS.escape(id)}"]`);
  if (!el) return;
  el.setAttribute(FIND, "");
  if (scroll) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

/** The block under the pointer on the canvas, as a block id. */
function useCanvasHover(): string | null {
  const [hovered, setHovered] = useState<string | null>(null);
  useEffect(() => {
    let doc: Document | null = null;
    const onOver = (e: Event) => {
      const t = e.target as Element | null;
      const el = t && typeof t.closest === "function" ? t.closest("[data-puck-component]") : null;
      setHovered(el?.getAttribute("data-puck-component") ?? null);
    };
    const onLeave = () => setHovered(null);
    const attach = () => {
      const next = canvasDoc();
      if (next === doc) return;
      doc?.removeEventListener("mouseover", onOver, true);
      doc?.documentElement?.removeEventListener("mouseleave", onLeave);
      doc = next;
      // Capture: the canvas stops hover events from bubbling.
      doc?.addEventListener("mouseover", onOver, true);
      doc?.documentElement?.addEventListener("mouseleave", onLeave);
    };
    attach();
    // The canvas can be drawn after this panel, or swapped when the page changes.
    const timer = window.setInterval(attach, 1000);
    return () => {
      window.clearInterval(timer);
      doc?.removeEventListener("mouseover", onOver, true);
      doc?.documentElement?.removeEventListener("mouseleave", onLeave);
    };
  }, []);
  return hovered;
}

export function PageDrawing() {
  const data = usePuck((s) => s.appState.data) as Data;
  const config = usePuck((s) => s.config);
  // Puck's first history entry is the page as it was opened: the baseline for the change dots.
  const opened = usePuck((s) => s.history.histories[0]?.state?.data) as Data | undefined;
  const selectedId = usePuck((s) => (s.selectedItem?.props?.id as string | undefined) ?? null);
  const getPuck = useGetPuck();
  const nodes = useMemo(() => drawPage(data, config), [data, config]);
  const changed = useMemo(() => changedSections(opened, data), [opened, data]);
  const [folded, setFolded] = useState<Set<string>>(() => new Set());
  const order = useMemo(() => walkOrder(nodes, folded), [nodes, folded]);
  const [active, setActive] = useState<string | null>(() => takeReturn());
  const focusNext = useRef(takeReturn() !== null);
  const tree = useRef<HTMLDivElement>(null);
  const hovered = useCanvasHover();

  const current = order.some((n) => n.key === active) ? active : (order[0]?.key ?? null);

  useEffect(() => {
    clearReturn();
    if (!focusNext.current || !current) return;
    focusNext.current = false;
    tree.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(current)}"]`)?.focus();
  });
  // Leave nothing outlined on the canvas when the drawing closes.
  useEffect(() => () => findOnCanvas(null), []);

  const goTo = useCallback((key: string | undefined) => {
    if (!key) return;
    focusNext.current = true;
    setActive(key);
  }, []);

  const toggle = (key: string, open?: boolean) =>
    setFolded((prev) => {
      const next = new Set(prev);
      const fold = open === undefined ? !next.has(key) : !open;
      if (fold) next.add(key);
      else next.delete(key);
      return next;
    });

  const pick = (node: DrawNode) => {
    findOnCanvas(null);
    select(getPuck, node.blockId);
  };

  const move = (node: DrawNode, kind: "up" | "down") => {
    if (node.kind === "column") return;
    const puck = getPuck();
    const plan = planMove(puck.appState.data as Data, puck.config, node.blockId, kind);
    if (!plan) {
      announce(`${node.label} can't move ${kind} from here.`);
      return;
    }
    puck.dispatch(plan.action);
    announce(plan.announcement);
    goTo(node.key);
  };

  const remove = (node: DrawNode) => {
    const puck = getPuck();
    const at = node.kind === "column" ? null : findById(puck.appState.data as Data, node.blockId);
    if (!at) {
      announce(`${node.label} can't be deleted on its own.`);
      return;
    }
    // The keyboard goes to the box after it, or before it when it was the last.
    const i = order.findIndex((n) => n.key === node.key);
    const next = order.slice(i + 1).find((n) => !within(node, n.key)) ?? order[i - 1];
    findOnCanvas(null);
    select(getPuck, null);
    puck.dispatch({ type: "remove", index: at.index, zone: at.zone });
    announce(`${node.label} deleted. Undo brings it back.`);
    if (next) goTo(next.key);
    else requestAnimationFrame(() => document.querySelector<HTMLElement>(".af-add-section")?.focus());
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // The box the key was pressed on, not the last one drawn as current: Delete must never take another one.
    const pressed = (e.target as HTMLElement).closest<HTMLElement>("[data-key]")?.dataset.key ?? current;
    const i = order.findIndex((n) => n.key === pressed);
    const node = order[i];
    if (!node) return;
    const open = node.children.length > 0 && !folded.has(node.key);
    let handled = true;
    if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) move(node, e.key === "ArrowUp" ? "up" : "down");
    else if (e.altKey) handled = false;
    else if (e.key === "ArrowDown") goTo(order[i + 1]?.key);
    else if (e.key === "ArrowUp") goTo(order[i - 1]?.key);
    else if (e.key === "Home") goTo(order[0]?.key);
    else if (e.key === "End") goTo(order[order.length - 1]?.key);
    else if (e.key === "ArrowRight") {
      if (node.children.length && !open) toggle(node.key, true);
      else if (open) goTo(node.children[0]?.key);
    } else if (e.key === "ArrowLeft") {
      if (open) toggle(node.key, false);
      else goTo(parentOf(nodes, node.key)?.key);
    } else if (e.key === "Enter" || e.key === " ") pick(node);
    else if (e.key === "Delete") remove(node);
    else if (e.key !== "Backspace") handled = false;
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  if (!nodes.length) {
    return <p className="af-panel-note pd-empty">No sections yet. Add one above, or start from a template.</p>;
  }

  const draw = (list: DrawNode[]): ReactNode =>
    list.map((node, index) => {
      const open = node.children.length > 0 && !folded.has(node.key);
      const isChanged = node.kind === "section" && changed.has(node.blockId);
      const selected = node.kind !== "column" && node.blockId === selectedId;
      // The visible box is a plain wrapper; the row is the tree item, and owns its children's group (aria-owns), so its
      // name is just its own words (WCAG 2.5.3) while the boxes still nest on screen.
      const group = `pd-g-${node.key}`;
      return (
        <div
          key={node.key}
          className={`pd-item pd-${node.kind}${hovered === node.blockId && node.kind !== "column" ? " is-found" : ""}${selected ? " is-selected" : ""}`}
        >
          <div
            data-key={node.key}
            role="treeitem"
            aria-level={node.level}
            aria-setsize={list.length}
            aria-posinset={index + 1}
            aria-selected={selected}
            aria-expanded={node.children.length ? open : undefined}
            aria-owns={open ? group : undefined}
            tabIndex={node.key === current ? 0 : -1}
            className="pd-row"
            onFocus={() => {
              setActive(node.key);
              if (node.kind !== "column") findOnCanvas(node.blockId, true);
            }}
            onBlur={() => findOnCanvas(null)}
            onClick={() => {
              setActive(node.key);
              if (node.kind !== "column") pick(node);
            }}
            onMouseEnter={() => node.kind !== "column" && findOnCanvas(node.blockId)}
            onMouseLeave={() => findOnCanvas(null)}
          >
            {node.children.length ? (
              <span
                className="pd-fold"
                aria-hidden="true"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(node.key);
                }}
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={open ? "M6 9l6 6 6-6" : "M9 6l6 6-6 6"} />
                </svg>
              </span>
            ) : (
              <span className="pd-fold pd-fold-none" aria-hidden="true" />
            )}
            <span className="pd-label">{node.label}</span>
            {node.hint ? <>{" "}<span className="pd-hint">{node.hint}</span></> : null}
            {/* Said, not shown: the column count and the change dot, after the visible words. */}
            {spokenExtra(node, isChanged) ? <span className="af-sr">{spokenExtra(node, isChanged)}</span> : null}
            {isChanged ? <span className="pd-dot" aria-hidden="true" title="Changed since you opened this page" /> : null}
          </div>
          {open ? (
            <div id={group} role="group" className={node.cols ? "pd-group pd-cols" : "pd-group"} style={node.cols ? ({ "--pd-cols": node.cols } as React.CSSProperties) : undefined}>
              {draw(node.children)}
            </div>
          ) : null}
        </div>
      );
    });

  return (
    <div className="pd">
      <div ref={tree} role="tree" aria-label="The page, top to bottom" className="pd-tree" onKeyDown={onKeyDown}>
        {draw(nodes)}
      </div>
      <p className="pd-keys">Arrows walk the page, Enter opens settings, Alt+Up or Down moves, Delete removes.</p>
    </div>
  );
}
