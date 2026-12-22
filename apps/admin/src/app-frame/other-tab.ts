/**
 * The same page (or post) open in two tabs: each tab saves the whole page,
 * so without this the second save would silently undo the first. A tab with
 * nothing unsaved takes over the other tab's version; one with its own
 * unsaved changes stops saving and asks which version to keep.
 */
import { useCallback, useEffect, useRef } from "react";
import type { useSaveStatus } from "../save-status";
import type { useAutosave } from "./autosave";

/** Wait for the other tab to pause, so a burst of saves is one update. */
const SETTLE = 500;

export interface OtherTabOptions<T> {
  /** Where this page's draft is kept in the browser. */
  storageKey: string;
  read: () => { value: T; saved: boolean } | null;
  githubOn: boolean;
  autosave: ReturnType<typeof useAutosave<T>>;
  status: ReturnType<typeof useSaveStatus>;
  /** Show this version in the editor. */
  apply: (value: T) => void;
  noun: "page" | "post";
}

/** Returns `paused`: true while the person still has to choose a version. */
export function useOtherTab<T>(options: OtherTabOptions<T>): { paused: () => boolean; latest: (value: T) => void } {
  const ref = useRef(options);
  ref.current = options;
  const asking = useRef(false);
  const mine = useRef<T | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      const { read, githubOn, autosave, status, apply, noun } = ref.current;
      const other = read();
      // With saving on, only what the other tab really saved counts.
      if (!other || (githubOn && !other.saved) || autosave.isLast(other.value)) return;
      const take = () => {
        asking.current = false;
        mine.current = null;
        autosave.reset(other.value);
        apply(other.value);
      };
      if (!autosave.unsaved() && !asking.current) {
        take();
        status.show(`Updated with the changes you made to this ${noun} in another tab.`);
        return;
      }
      asking.current = true;
      autosave.hold();
      status.show(`This ${noun} was also changed in another tab. Which version do you want to keep?`, true, () => {
        asking.current = false;
        if (mine.current !== null) autosave.retry(mine.current);
      }, { retryLabel: "Keep this one", other: { label: "Use the other tab's", run: () => { take(); status.clear(); } } });
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key !== options.storageKey || !e.newValue) return;
      clearTimeout(timer);
      timer = setTimeout(check, SETTLE);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
    };
  }, [options.storageKey]);

  const paused = useCallback(() => asking.current, []);
  const latest = useCallback((value: T) => {
    mine.current = value;
  }, []);
  return { paused, latest };
}
