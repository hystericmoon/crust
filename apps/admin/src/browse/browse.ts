/**
 * F151, F152: the list beside one chosen page, post or photo. The choice is remembered while the app is open. On a wide screen both
 * are there; on a narrow one the list or the chosen one, and the browser's Back goes from the one to the other.
 */
import { useEffect, useRef, useState } from "react";

export type Kind = "page" | "post" | "photo";
const chosen = new Map<Kind, string>();
/** What was opened in the editor, from anywhere, is the chosen one when the list comes back. */
export const choose = (kind: Kind, id: string) => void chosen.set(kind, id);
/** For tests. */
export const forgetChosen = () => chosen.clear();

/** Tailwind's `lg`, as in the classes below. */
const wide = () => typeof matchMedia !== "function" || matchMedia("(min-width: 1024px)").matches;
const here = (kind: Kind) => (history.state as { browse?: Kind } | null)?.browse === kind;

/** `ids`: everything in the list, in order; null while loading. */
export function useBrowse(kind: Kind, ids: string[] | null) {
  const [id, setId] = useState(() => chosen.get(kind) ?? null);
  // Coming back from the editor on a phone lands on the page it was opened from.
  const [open, setOpen] = useState(() => here(kind));
  const heading = useRef<HTMLHeadingElement>(null);
  const picked = ids ? (id !== null && ids.includes(id) ? id : (ids[0] ?? null)) : null;

  const row = (which: string | null) =>
    Array.from(document.querySelectorAll<HTMLElement>("[data-pick]")).find((el) => el.dataset.pick === which) ?? null;
  // Focus moves once the part it goes to is on the screen.
  const later = (target: () => HTMLElement | null) => setTimeout(() => target()?.focus(), 0);
  const last = useRef(picked);
  last.current = picked;

  useEffect(() => {
    const back = () => {
      const now = here(kind);
      setOpen(now);
      if (!now && !wide()) later(() => row(last.current));
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [kind]);

  const remember = (next: string) => {
    chosen.set(kind, next);
    setId(next);
  };
  const pick = (next: string) => {
    remember(next);
    if (wide()) return;
    if (!here(kind)) history.pushState({ browse: kind }, "");
    setOpen(true);
    later(() => heading.current);
  };
  const close = () => {
    if (here(kind)) history.back();
    else setOpen(false);
  };
  return { picked, open, heading, pick, remember, close };
}
