/** How many changes the Publish button says are waiting (F024). */
import { useEffect, useState } from "react";
import { getChanges } from "../api-client";
import { localDrafts } from "../pages/store";
import { describeChanges, withoutDraftPages } from "./changes";
import { DRAFTS_EVENT } from "./drafts-event";

const unsavedPaths = () =>
  localDrafts()
    .filter((d) => !d.savedToGitHub)
    .map((d) => d.page.path);

/** Changes waiting to go live, browser drafts included; null while unknown or before the first publish. */
export function usePendingCount(githubOn: boolean | null, refreshKey?: string): number | null {
  const [count, setCount] = useState<number | null>(null);
  // Which pages wait in this browser: a draft made or saved on this screen counts at once, as in the Publish panel.
  const [drafts, setDrafts] = useState(() => unsavedPaths().join());
  useEffect(() => {
    const again = () => setDrafts(unsavedPaths().join());
    again();
    window.addEventListener(DRAFTS_EVENT, again);
    return () => window.removeEventListener(DRAFTS_EVENT, again);
  }, []);
  useEffect(() => {
    if (!githubOn) return;
    let live = true;
    void getChanges().then((res) => {
      if (!live || !res.ok || !res.lastPublish) return;
      const paths = unsavedPaths();
      setCount(describeChanges(withoutDraftPages(res, paths), new Map()).items.length + paths.length);
    });
    return () => {
      live = false;
    };
  }, [githubOn, refreshKey, drafts]);
  return count;
}
