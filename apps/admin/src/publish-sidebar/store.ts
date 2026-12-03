/**
 * F112: Publish in the sidebar. Two small module stores, because the top bar, the Publish place and a block's
 * settings are drawn in different trees:
 * - what the Publish place should put the keyboard on when it shows next: its heading, or one check's row;
 * - which check a Fix came from (and its block), so that block's settings offer "Back to Publish".
 */
import { useSyncExternalStore } from "react";

let focusNext: string | null = null;
let origin: { key: string; id: string } | null = null;
let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  for (const l of [...listeners]) l();
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** Ask the Publish place to focus its heading ("heading") or the row of one check (its key) when it is drawn. */
export function wantPublishFocus(target: string) {
  focusNext = target;
  emit();
}

/** Uses the focus request up. */
export function takePublishFocus(): string | null {
  const t = focusNext;
  focusNext = null;
  return t;
}

export function setFixOrigin(next: { key: string; id: string } | null) {
  origin = next;
  emit();
}

export const fixOrigin = () => origin;

/** Re-renders on every request, so a place already on screen can act on it. */
export const usePublishStore = () => useSyncExternalStore(subscribe, () => version, () => version);
