/** Pages and posts whose last changes are only in this browser: a build on the computer would leave them out. */
import { checkPost } from "@crust/blocks";
import { useEffect, useState } from "react";
import { saveContent, savePost } from "../api-client";
import { localDrafts, saveLocalDraft } from "../pages/store";
import { localPosts, saveLocalPost } from "../posts/store";
import { DRAFTS_EVENT } from "./drafts-event";

export interface UnsavedDraft {
  title: string;
  /** Null when saved, else why not. */
  save: () => Promise<string | null>;
}

export function unsavedDrafts(): UnsavedDraft[] {
  const pages = localDrafts()
    .filter((d) => !d.savedToGitHub)
    .map(({ page }) => ({
      title: page.title || page.path,
      save: async () => {
        const res = await saveContent({ kind: "page", page });
        if (!res.ok) return res.error;
        saveLocalDraft(page, true);
        return null;
      },
    }));
  const posts = localPosts()
    .filter((d) => !d.savedToGitHub)
    .map(({ post }) => ({
      title: post.title || "Untitled post",
      save: async () => {
        const problems = checkPost(post);
        if (problems.length) return problems.join(" ");
        const res = await savePost(post);
        if (!res.ok) return res.error;
        saveLocalPost(post, true);
        return null;
      },
    }));
  return [...pages, ...posts];
}

/** Longer than autosave waits, so ordinary typing never shows the warning. */
const QUIET = 4000;

export function useUnsavedDrafts(): UnsavedDraft[] {
  const [drafts, setDrafts] = useState(unsavedDrafts);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const later = () => {
      clearTimeout(timer);
      // Saved since? Then the warning goes at once.
      if (!unsavedDrafts().length) setDrafts([]);
      else timer = setTimeout(() => setDrafts(unsavedDrafts()), QUIET);
    };
    window.addEventListener(DRAFTS_EVENT, later);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(DRAFTS_EVENT, later);
    };
  }, []);
  return drafts;
}
