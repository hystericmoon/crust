import { still } from "./worlds.js";

/** Remembered between pages, when the browser allows it. */
export const memory = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window: the page still works */ } },
};

/** Moves by itself, except for people whose device asks for less motion. */
export function followMotion(world, changed = () => undefined) {
  const state = { moving: !still.matches };
  const apply = (on) => {
    state.moving = on;
    document.documentElement.classList.toggle("still", !on);
    if (on) world.start(); else world.stop();
    changed(on);
  };
  still.addEventListener("change", () => apply(!still.matches));
  return { state, begin: () => apply(state.moving) };
}
