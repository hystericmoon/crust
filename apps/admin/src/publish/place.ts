/**
 * F147: Publish in one place. The top right button opens one panel, drawn once for the whole app (PublishDialog), so a
 * publish keeps being followed when you go to another screen. This is what the button, the panel, the page editor and
 * a block's settings share:
 * - whether the panel is open, and what the keyboard lands on: its heading, or one check's row;
 * - what the page open in the editor adds to it (its checks go in `slot`);
 * - which check a Fix came from (and its block), so that block's settings offer "Back to Publish".
 */
import { useSyncExternalStore } from "react";
import type { OpenPage } from "../client/SentToYou";

export interface PublishPlace {
  open: boolean;
  /** A publish is on its way: the button says so on every screen. */
  busy: boolean;
  /** "heading", or a check's key. */
  focus: string | null;
  /** Where the page editor draws this page's checks. */
  slot: HTMLElement | null;
  /** The page open in the editor, so what a client sent goes on it there too. */
  page: OpenPage | null;
  /** Design or Settings hold changes nobody saved yet: they would stay out. */
  unsavedSite: boolean;
  fixOrigin: { key: string; id: string } | null;
}

/** The page's own settings, as the place a Fix leads to (a block has its id). */
export const PAGE_SETTINGS = "page-settings";

const start: PublishPlace = { open: false, busy: false, focus: null, slot: null, page: null, unsavedSite: false, fixOrigin: null };
let place = start;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function setPublishPlace(patch: Partial<PublishPlace>) {
  const next = { ...place, ...patch };
  if ((Object.keys(next) as (keyof PublishPlace)[]).every((k) => next[k] === place[k])) return;
  place = next;
  for (const l of [...listeners]) l();
}

export const publishPlace = () => place;
export const usePublishPlace = () => useSyncExternalStore(subscribe, publishPlace, publishPlace);

/** Opens Publish on whatever screen you're on, with the keyboard on `focus`. */
export const openPublish = (focus = "heading") => setPublishPlace({ open: true, focus, fixOrigin: null });
export const closePublish = () => setPublishPlace({ open: false, focus: null });
