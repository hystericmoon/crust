import { still } from "./worlds.js";

/** Remembered between pages, when the browser allows it. */
export const memory = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window: the page still works */ } },
};

/** "Pause motion" in the footer. Starts still for people who asked for less motion, and on the next page if they paused on this one. */
export function motionButton(world, changed = () => undefined) {
  const button = document.querySelector("#motion");
  const state = { moving: !still.matches && memory.get("crust-still") !== "1" };
  const apply = (on) => {
    state.moving = on;
    document.documentElement.classList.toggle("still", !on);
    button.textContent = on ? "Pause motion" : "Play motion";
    if (on) world.start(); else world.stop();
    changed(on);
  };
  button.addEventListener("click", () => { apply(!state.moving); memory.set("crust-still", state.moving ? "0" : "1"); });
  still.addEventListener("change", () => apply(!still.matches));
  return { state, begin: () => apply(state.moving) };
}
