/** F151: where each post's latest version is, in the same words as the Pages screen, and the find box. */
import type { PendingChanges } from "../api-client";
import { matchesQuery } from "../pages/list-view";
import type { PostRow } from "./store";

export interface PostStatus {
  label: string;
  /** Something is left to do before visitors see it. */
  waiting: boolean;
  live: boolean;
}

const changeOf = (row: PostRow, changes: PendingChanges | null) => changes?.posts?.find((p) => p.slug === row.slug)?.change;

export function postStatus(row: PostRow, githubOn: boolean, changes: PendingChanges | null): PostStatus {
  const waiting = (label: string) => ({ label, waiting: true, live: false });
  if (row.localChanges) return waiting(row.inRepo && githubOn ? "Changes not saved" : "Only in this browser");
  if (!githubOn) return { label: "Built into the app", waiting: false, live: false };
  const change = changeOf(row, changes);
  if (change === "new") return waiting("Not live yet");
  if (change === "edited") return waiting("Edits not live yet");
  return changes?.lastPublish ? { label: "Live", waiting: false, live: true } : { label: "Saved", waiting: false, live: false };
}

/** Visitors can read it now, perhaps as it was before the latest edits. */
export const onSite = (row: PostRow, changes: PendingChanges | null) => row.inRepo && changeOf(row, changes) !== "new";

export const matchesPost = (row: PostRow, query: string) => matchesQuery({ title: row.title, path: row.slug, lastEdited: null, localChanges: false, inRepo: true }, query);
