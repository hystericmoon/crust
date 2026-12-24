/**
 * F142: the left menu is wide or folded to icons because the person chose so,
 * never because of the screen they are on. The choice is kept in this browser.
 * Until they choose, a small window starts folded (every screen alike), so the
 * page editor keeps room for the site.
 */
import { useSyncExternalStore } from "react";

const KEY = "crust:menu";
const EVENT = "crust:menu";
/** From this width the menu starts wide: 224 menu + 380 editor sidebar still leave the site more than half the window. */
const ROOMY = "(min-width: 1280px)";

/** The choice for private windows, where nothing can be stored: it lasts until the page reloads. */
let unsaved: "wide" | "folded" | null = null;

function choice(): "wide" | "folded" | null {
  try {
    const kept = localStorage.getItem(KEY);
    if (kept === "wide" || kept === "folded") return kept;
  } catch {
    // Falls through to the choice of this visit.
  }
  return unsaved;
}

export function isMenuFolded(): boolean {
  const chosen = choice();
  return chosen ? chosen === "folded" : !window.matchMedia(ROOMY).matches;
}

export function setMenuFolded(folded: boolean): void {
  const next = folded ? "folded" : "wide";
  unsaved = null;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    unsaved = next;
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  const roomy = window.matchMedia(ROOMY);
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  roomy.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
    roomy.removeEventListener("change", onChange);
  };
}

export function useMenuFolded(): boolean {
  return useSyncExternalStore(subscribe, isMenuFolded, () => false);
}
