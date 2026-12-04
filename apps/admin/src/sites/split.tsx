/**
 * F113 (Milestone 12, stage 7): the desktop app's own screens in the Sidebar studio split. A list on the left, as wide
 * as the editor's sidebar, and the chosen site or template full size on the right. Point at an item (or move to it
 * with the arrow keys) to see it; click it or press Enter to open it, as before.
 */
import { useEffect, useRef, type KeyboardEvent } from "react";
import "./split.css";

const MOVES = new Set(["ArrowDown", "ArrowUp", "Home", "End"]);

/**
 * Arrow keys between the list's items: every item's main button carries data-sx-key. Up and Down move one item,
 * Home and End to the first and last. The buttons stay plain buttons in the Tab order, so Enter and Space work as before.
 */
export function listArrows(e: KeyboardEvent<HTMLElement>) {
  if (!MOVES.has(e.key) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const target = e.target as HTMLElement;
  if (!target.matches?.("[data-sx-key]")) return;
  const all = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-sx-key]"));
  const at = all.indexOf(target);
  if (at < 0 || !all.length) return;
  const next = e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : Math.min(all.length - 1, Math.max(0, at + (e.key === "ArrowDown" ? 1 : -1)));
  e.preventDefault();
  all[next]!.focus();
}

/**
 * Pointing at an item shows it after a short pause, so crossing the list on the way to the preview doesn't flicker
 * through every item on the way.
 */
export function useHoverPick(pick: (id: string) => void, delay = 140) {
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (id: string) => ({
    onPointerEnter: () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => pick(id), delay);
    },
    onPointerLeave: () => window.clearTimeout(timer.current),
  });
}
