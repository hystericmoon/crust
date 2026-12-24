import { still } from "./worlds.js";

/** Remembered between pages, when the browser allows it. */
export const memory = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window: the page still works */ } },
};

/** The Pause button. Starts still for people who asked for less motion, and on the next page if they paused on this one. */
export function motionButton(world, changed = () => undefined) {
  const pause = document.querySelector("#pause");
  const state = { moving: !still.matches && memory.get("crust-still") !== "1" };
  const apply = (on) => {
    state.moving = on;
    document.documentElement.classList.toggle("still", !on);
    pause.lastElementChild.textContent = on ? "Pause motion" : "Play motion";
    if (on) world.start(); else world.stop();
    changed(on);
  };
  pause.addEventListener("click", () => { apply(!state.moving); memory.set("crust-still", state.moving ? "0" : "1"); });
  still.addEventListener("change", () => apply(!still.matches));
  return { state, begin: () => apply(state.moving) };
}
