/** F138: the site draft (styles, header, footer, menu) as the one Undo sees it: every change is recorded and can be put back. */
import type { SiteChrome, SiteTokens } from "@crust/blocks";
import { useEffect, useRef } from "react";
import { patchChrome, type SiteSnapshot } from "./describe";
import { timeline } from "./timeline";

interface Options {
  tokens: SiteTokens;
  chrome: SiteChrome;
  /** The header and footer as the panels show them (an automatic menu lists today's pages). */
  shownChrome: SiteChrome;
  setTokens: (tokens: SiteTokens) => void;
  setChrome: (change: (chrome: SiteChrome) => SiteChrome) => void;
  /** A header or footer change that is saved on its own, at once. */
  saveChrome: (change: (chrome: SiteChrome) => SiteChrome) => void;
}

export function useSiteUndo(options: Options) {
  const ref = useRef(options);
  ref.current = options;
  // The draft as of the last change, so two changes in one press both count from the right place.
  const draft = useRef<SiteSnapshot>({ tokens: options.tokens, chrome: options.chrome });
  draft.current = { tokens: options.tokens, chrome: options.chrome };

  useEffect(
    () =>
      timeline.onSite((step, direction) => {
        const [from, to] = direction === "undo" ? [step.after, step.before] : [step.before, step.after];
        const { setTokens, setChrome, saveChrome } = ref.current;
        const back = (c: SiteChrome) => patchChrome(c, from.chrome, to.chrome);
        if (from.tokens !== to.tokens) setTokens(to.tokens);
        if (from.chrome !== to.chrome) (step.savedNow ? saveChrome : setChrome)(back);
        draft.current = { tokens: to.tokens, chrome: back(draft.current.chrome) };
      }),
    [],
  );
  // The site draft is gone with the app (tests mount it more than once).
  useEffect(() => () => timeline.clear(), []);

  const record = (next: Partial<SiteSnapshot>, more: { savedNow?: boolean; label?: string } = {}) => {
    const before = draft.current;
    const after = { ...before, ...next };
    const { chrome, shownChrome } = ref.current;
    draft.current = after;
    timeline.recordSite(before, after, { ...more, shown: before.chrome === chrome ? { ...before, chrome: shownChrome } : undefined });
  };
  return {
    setTokens: (tokens: SiteTokens) => {
      record({ tokens });
      ref.current.setTokens(tokens);
    },
    setChrome: (chrome: SiteChrome) => {
      record({ chrome });
      ref.current.setChrome(() => chrome);
    },
    /** Notes a change made elsewhere (a menu saved from the Pages panel, Discard). */
    record,
  };
}
