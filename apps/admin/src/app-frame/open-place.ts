/** Puts the keyboard in a field of a panel that is just opening. */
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
