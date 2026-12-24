/** How many changes the Publish button says are waiting (F024). */
import { useEffect, useState } from "react";
import { getChanges } from "../api-client";
import { localDrafts } from "../pages/store";
import { describeChanges, withoutDraftPages } from "./changes";

/** Changes waiting to go live, browser drafts included; null while unknown or before the first publish. */
export function usePendingCount(githubOn: boolean | null, refreshKey?: string): number | null {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    if (!githubOn) return;
    let live = true;
    void getChanges().then((res) => {
      if (!live || !res.ok || !res.lastPublish) return;
      const drafts = localDrafts()
        .filter((d) => !d.savedToGitHub)
        .map((d) => d.page.path);
      setCount(describeChanges(withoutDraftPages(res, drafts), new Map()).items.length + drafts.length);
    });
    return () => {
      live = false;
    };
  }, [githubOn, refreshKey]);
  return count;
}
