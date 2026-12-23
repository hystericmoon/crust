/** F140: which version is picked, the page at it, and how it differs from the page now (shared by the builder and the phone). */
import { config, type Page } from "@crust/blocks";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PageVersion } from "../api-client";
import { blocksOf } from "../undo/describe";
import { toPuckData } from "../pages/store";
import { differences, type Difference } from "./differences";
import { groupSittings, versionTime } from "./sittings";
import type { PageHistory } from "./store";

const NONE: Difference[] = [];
const count = (n: number) => `${n} ${n === 1 ? "difference" : "differences"} from now`;

export function useCompare(history: PageHistory, now: Page) {
  const [picked, setPicked] = useState<PageVersion | null>(null);
  // Opens on the sitting before this one, so there is something to compare at once.
  const chosen = useRef(false);
  const { list } = history;
  useEffect(() => {
    if (chosen.current || list.state !== "ready") return;
    chosen.current = true;
    setPicked(groupSittings(list.versions)[1]?.saves[0] ?? null);
  }, [list]);
  useEffect(() => {
    if (picked) history.want(picked.id, picked.at, true);
  }, [history, picked]);

  const loaded = picked ? history.pageAt(picked.id) : undefined;
  const then = loaded?.state === "ready" ? loaded.page : null;
  const nowKey = JSON.stringify(now);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const found = useMemo(() => (then ? differences(then, now) : NONE), [then, nowKey]);
  /** A block Crust doesn't have (any more) can't be opened in the editor. */
  const unknown = useMemo(() => !!then && [...blocksOf(toPuckData(then)).values()].some((p) => !(p.item.type in config.components)), [then]);
  const [target, setTarget] = useState<{ then: string | null; now: string | null; count: number }>({ then: null, now: null, count: 0 });
  const time = picked ? versionTime(picked.date) : "";
  const said =
    list.state !== "ready" || list.versions.length < 2
      ? ""
      : !picked
        ? "This is the page as it is now. Pick an earlier version to compare."
        : loaded?.state === "missing"
          ? "This version couldn’t be loaded."
          : !then
            ? "Loading this version…"
            : found.length
              ? count(found.length)
              : "The same as now";
  return {
    picked,
    pick: (v: PageVersion | null) => {
      chosen.current = true;
      setTarget({ then: null, now: null, count: 0 });
      setPicked(v);
    },
    then,
    time,
    failed: loaded?.state === "missing" ? loaded.error : "",
    retry: () => picked && history.retry(picked.id, picked.at),
    differences: found,
    said,
    unknown,
    canBringBack: !!then && found.length > 0 && !unknown,
    target,
    show: (d: Difference) => setTarget((t) => ({ then: d.then, now: d.now, count: t.count + 1 })),
  };
}
