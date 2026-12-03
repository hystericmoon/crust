/**
 * F107 (Sidebar studio): "Full-size preview" hides the builder's sidebar so the site fills the window. The choice is
 * kept in this browser and mirrored on <html data-studio-full> so app-frame.css can fold the sidebar away.
 */
import { useEffect, useSyncExternalStore } from "react";

const KEY = "crust:studio-full";
const EVENT = "crust:studio-full";

export function isStudioFull(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setStudioFull(on: boolean): void {
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // Private windows: the choice lasts until the page reloads.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The sidebar's state, with the <html> attribute kept in step while a builder is open. */
export function useStudioFull(): [boolean, (on: boolean) => void] {
  const full = useSyncExternalStore(subscribe, isStudioFull, () => false);
  useEffect(() => {
    const root = document.documentElement;
    if (full) root.setAttribute("data-studio-full", "");
    else root.removeAttribute("data-studio-full");
    return () => root.removeAttribute("data-studio-full");
  }, [full]);
  return [full, setStudioFull];
}
