/**
 * Opens a place of the sidebar's "Your site" list from anywhere in the
 * builder (F137), and puts the keyboard in one of its fields.
 */
import type { useGetPuck } from "@puckeditor/core";
import type { SitePlaceId } from "./SiteNav";
import { setStudioFull } from "./studio";

type GetPuck = ReturnType<typeof useGetPuck>;

export const OPEN_PLACE_EVENT = "crust:open-place";
let wanted: SitePlaceId | null = null;

/** The place asked for while "Your site" wasn't on screen; it clears this once it shows. */
export const wantedPlace = () => wanted;
export const clearWantedPlace = () => {
  wanted = null;
};

export function openSitePlace(getPuck: GetPuck, place: SitePlaceId) {
  setStudioFull(false);
  wanted = place;
  window.dispatchEvent(new CustomEvent(OPEN_PLACE_EVENT, { detail: place }));
  getPuck().dispatch({ type: "setUi", ui: { plugin: { current: "your-site" }, leftSideBarVisible: true, itemSelector: null }, recordHistory: false });
}

/** Focuses what `find` returns as soon as it is on screen (Puck opens a panel over a few frames); gives up after ~20. */
export function focusWhenDrawn(find: () => HTMLElement | null | undefined, tries = 20) {
  const el = find();
  if (el) {
    el.focus();
    el.scrollIntoView({ block: "center" });
  } else if (tries > 0) requestAnimationFrame(() => focusWhenDrawn(find, tries - 1));
}

/** The one on screen: Puck may draw a hidden copy of a panel for small screens. */
export const visible = (selector: string): HTMLElement | undefined => [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.getClientRects().length > 0);
