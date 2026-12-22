/**
 * For editors that save with a button: leaving with unsaved changes says so
 * once; doing it again leaves. Covers links inside the app and closing or
 * reloading the tab.
 */
import { useEffect, useRef, type RefObject } from "react";

export function useLeaveGuard(dirty: RefObject<boolean>, say: (text: string) => void) {
  const warned = useRef(false);
  const sayRef = useRef(say);
  sayRef.current = say;
  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#/"]') : null;
      if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || !dirty.current || warned.current) return;
      e.preventDefault();
      e.stopPropagation();
      warned.current = true;
      sayRef.current("You have changes that aren't saved. Save them, or press the link again to leave without saving.");
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
  /** After a save: the next unsaved change warns again. */
  return () => {
    warned.current = false;
  };
}
