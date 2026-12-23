/**
 * F138: one Undo for everything. Page edits live in Puck's own history (one per open page); styles, header, footer and
 * menu live in the site draft (App). This keeps the order both happened in, so Undo always takes back the last thing.
 *
 * It holds no page content: a page step is only the id of Puck's history entry. A step for the site keeps the site
 * before and after. Page steps go when their page closes; site steps stay, as the site draft does.
 */
import { useSyncExternalStore } from "react";
import { describeSite, type SiteSnapshot } from "./describe";
import type { SiteChrome } from "@crust/blocks";

export interface SiteStep {
  kind: "site";
  key: string;
  label: string;
  before: SiteSnapshot;
  after: SiteSnapshot;
  /** The change was saved on its own at once (the Pages panel's menu, "Keep as is"), so taking it back is saved too. */
  savedNow: boolean;
}
export interface PageStep {
  kind: "page";
  id: string;
  label: string;
}
export type Step = SiteStep | PageStep;
export type Direction = "undo" | "redo";

/** What the message on screen says; `count` goes up each time, so the same words twice are read out again. */
export interface Note {
  /** "did": a big change just made (a version brought back), said with Undo beside it. */
  direction: Direction | "did";
  label: string;
  count: number;
}
export interface TimelineState {
  steps: readonly Step[];
  /** How many steps are applied: Undo takes back steps[at - 1], Redo brings back steps[at]. */
  at: number;
  note: Note | null;
}

/** Changes to the same thing closer together than this are one step (typing, dragging a colour). */
export const BURST = 1000;
/** Changes this close come from one press (a theme pack sets colours and header at once). */
const SAME_PRESS = 30;
const LIMIT = 200;

type Appliers = { page: ((id: string, direction: Direction) => boolean) | null; site: ((step: SiteStep, direction: Direction) => void) | null };

export function createTimeline(now: () => number = () => Date.now()) {
  let state: TimelineState = { steps: [], at: 0, note: null };
  const listeners = new Set<() => void>();
  const appliers: Appliers = { page: null, site: null };
  let last = -Infinity;
  let count = 0;
  /** F140: what the next page step is called, and what to say about it at once. */
  let named: { label: string; said: string } | null = null;
  const set = (next: Partial<TimelineState>) => {
    state = { ...state, ...next };
    listeners.forEach((l) => l());
  };
  /** A new change: what was undone before it can't be redone any more, and the message about it is over. */
  const push = (step: Step) => {
    const steps = [...state.steps.slice(0, state.at), step].slice(-LIMIT);
    set({ steps, at: steps.length, note: null });
  };

  const move = (direction: Direction): boolean => {
    const undo = direction === "undo";
    const step = state.steps[undo ? state.at - 1 : state.at];
    if (!step) return false;
    last = -Infinity;
    if (step.kind === "page") {
      if (!appliers.page?.(step.id, direction)) return false;
    } else {
      if (!appliers.site) return false;
      appliers.site(step, direction);
    }
    set({ at: state.at + (undo ? -1 : 1), note: { direction, label: step.label, count: ++count } });
    return true;
  };

  return {
    get: () => state,
    subscribe: (l: () => void) => {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    /** Who carries out a step; returns a function that lets go again. */
    onPage(run: NonNullable<Appliers["page"]>) {
      appliers.page = run;
      return () => {
        if (appliers.page === run) appliers.page = null;
      };
    },
    onSite(run: NonNullable<Appliers["site"]>) {
      appliers.site = run;
      return () => {
        if (appliers.site === run) appliers.site = null;
      };
    },
    recordPage(id: string, label: string) {
      last = -Infinity;
      push({ kind: "page", id, label: named?.label ?? label });
      if (named) set({ note: { direction: "did", label: named.said, count: ++count } });
      named = null;
    },
    /** The change about to be made to the page has a name of its own, and a message. */
    namePage(label: string, said: string) {
      named = { label, said };
    },
    /** `shown`: the site before the change as the panels showed it, when that differs from the draft (an automatic menu). */
    recordSite(before: SiteSnapshot, after: SiteSnapshot, options: { savedNow?: boolean; label?: string; shown?: SiteSnapshot } = {}) {
      const change = describeSite(options.shown ?? before, after);
      if (!change) return;
      const time = now();
      const since = time - last;
      // A named change (Discard) is a step of its own: what follows never joins it.
      last = options.label ? -Infinity : time;
      const savedNow = options.savedNow ?? false;
      const previous = state.at === state.steps.length ? state.steps[state.at - 1] : undefined;
      if (previous?.kind === "site" && previous.savedNow === savedNow && !options.label && (since <= SAME_PRESS || (since <= BURST && previous.key === change.key))) {
        const whole = describeSite(previous.before, after);
        const steps = state.steps.slice(0, -1);
        // Typed and taken out again: nothing left to undo.
        if (!whole) return set({ steps, at: steps.length, note: null });
        // One press names everything it changed; a burst keeps its name.
        const label = previous.key === change.key ? previous.label : whole.label;
        const key = previous.key === change.key ? previous.key : whole.key;
        return set({ steps: [...steps, { ...previous, key, label, after }], note: null });
      }
      push({ kind: "site", key: change.key, label: options.label ?? change.label, before, after, savedNow });
    },
    undo: () => move("undo"),
    redo: () => move("redo"),
    dismiss: () => {
      if (state.note) set({ note: null });
    },
    /** The page closed (or was replaced by another tab's version): its steps can't be taken back any more. */
    dropPage() {
      named = null;
      if (!state.steps.some((s) => s.kind === "page") && !state.note) return;
      const before = state.steps.slice(0, state.at).filter((s) => s.kind === "site").length;
      set({ steps: state.steps.filter((s) => s.kind === "site"), at: before, note: null });
    },
    /** A page was renamed or deleted, or the site's name changed: the kept headers and footers follow. */
    mapChrome(change: (chrome: SiteChrome) => SiteChrome) {
      set({
        steps: state.steps.map((s) =>
          s.kind === "site" ? { ...s, before: { ...s.before, chrome: change(s.before.chrome) }, after: { ...s.after, chrome: change(s.after.chrome) } } : s,
        ),
      });
    },
    clear() {
      last = -Infinity;
      set({ steps: [], at: 0, note: null });
    },
  };
}

export type Timeline = ReturnType<typeof createTimeline>;
/** The app's own: there is one site, and one page open at a time. */
export const timeline = createTimeline();
export const useTimeline = () => useSyncExternalStore(timeline.subscribe, timeline.get, timeline.get);
