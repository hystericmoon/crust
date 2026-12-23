/**
 * F140: one page's versions while its history is open: the list (newest first, older ones on request) and the page at
 * each version, read once and kept. A few are read at a time, so opening a long history doesn't ask for everything.
 */
import type { Page } from "@crust/blocks";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { getHistory, getPageVersion, type HistoryCursor, type PageVersion } from "../api-client";

export type Loaded = { state: "loading" } | { state: "ready"; page: Page } | { state: "missing"; error: string };
export interface HistoryState {
  state: "loading" | "ready" | "off" | "error";
  error: string;
  versions: PageVersion[];
  live: string | null;
  next: HistoryCursor | null;
}

const AT_ONCE = 4;
const start: HistoryState = { state: "loading", error: "", versions: [], live: null, next: null };

/** The new list in front of the older saves already shown. */
export function joinVersions(fresh: PageVersion[], known: PageVersion[]): PageVersion[] | null {
  const meets = fresh.findIndex((v) => v.id === known[0]?.id);
  return meets < 0 ? null : [...fresh.slice(0, meets), ...known];
}

export function usePageHistory(path: string, savedKey: unknown) {
  const [list, setList] = useState<HistoryState>(start);
  const [busy, setBusy] = useState(false);
  const pages = useRef(new Map<string, Loaded>());
  const queue = useRef<(() => Promise<void>)[]>([]);
  const running = useRef(0);
  const alive = useRef(true);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      queue.current = [];
    };
  }, []);

  const load = useCallback(async () => {
    const res = await getHistory(path);
    if (!alive.current) return;
    if (!res.ok) {
      setList((was) => (was.state === "ready" ? was : { ...start, state: res.notConfigured ? "off" : "error", error: res.error }));
      return;
    }
    setList((was) => {
      const joined = joinVersions(res.versions, was.versions);
      return { state: "ready", error: "", live: res.live, versions: joined ?? res.versions, next: joined ? was.next : res.next };
    });
  }, [path]);
  // Again after each save, so the newest version is in the list.
  useEffect(() => void load(), [load, savedKey]);

  const more = useCallback(async (): Promise<number> => {
    if (!list.next || busy) return 0;
    setBusy(true);
    const res = await getHistory(path, list.next);
    if (!alive.current) return 0;
    setBusy(false);
    if (!res.ok) {
      setList((was) => ({ ...was, error: res.error }));
      return 0;
    }
    setList((was) => ({ ...was, error: "", versions: [...was.versions, ...res.versions], next: res.next }));
    return res.versions.length;
  }, [path, list.next, busy]);

  const pump = useCallback(() => {
    while (running.current < AT_ONCE && queue.current.length) {
      running.current++;
      void queue.current.shift()!().finally(() => {
        running.current--;
        if (alive.current) pump();
      });
    }
  }, []);

  /** The page at a version, or null while nothing asked for it. `first`: before what is waiting. */
  const want = useCallback(
    (id: string, at: string, first = false) => {
      const known = pages.current.get(id);
      if (known && known.state !== "loading") return;
      const read = async () => {
        if (pages.current.get(id)?.state !== "loading") return;
        const res = await getPageVersion(path, id, at);
        if (!alive.current) return;
        pages.current.set(id, res.ok ? { state: "ready", page: res.page } : { state: "missing", error: res.error });
        redraw();
      };
      if (known && !first) return;
      pages.current.set(id, { state: "loading" });
      if (first) queue.current.unshift(read);
      else queue.current.push(read);
      pump();
    },
    [path, pump],
  );
  const retry = useCallback(
    (id: string, at: string) => {
      pages.current.delete(id);
      want(id, at, true);
      redraw();
    },
    [want],
  );
  const pageAt = (id: string): Loaded | undefined => pages.current.get(id);

  return useMemo(() => ({ list, busy, reload: load, more, want, retry, pageAt }), [list, busy, load, more, want, retry]);
}
export type PageHistory = ReturnType<typeof usePageHistory>;
