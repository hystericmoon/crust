/**
 * F137: the template's sample words that show on every page: in the top bar,
 * the header and the footer, or in the shared section a footer is built from.
 * One list for "To replace", the Publish checks and Next steps.
 */
import { blockName, findChromePlaceholders, findPlaceholders, type ChromePlaceholder, type LinkedSectionFile, type SiteChrome } from "@crust/blocks";
import { useContext, useMemo } from "react";
import { designScreenHref } from "../app-frame/SiteNav";
import { sectionEditorHref } from "../linked/fields";
import { useLinkedSections } from "../linked/store";
import { StylesPanelContext } from "../styles-panel/context";

export interface EveryPageItem {
  key: string;
  /** "Top bar: hello@corner.example". */
  text: string;
  /** What it is: "Email". */
  detail: string;
  /** For screen readers, after "Change the": "top bar email, hello@corner.example". */
  name: string;
  count: number;
  /** Words in the header or footer settings. */
  words?: ChromePlaceholder;
  /** The shared section to edit instead. */
  section?: string;
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Everything left on every page. `section` finds the shared section a footer is built from. */
export function everyPageItems(chrome: SiteChrome | undefined, section: (id: string) => LinkedSectionFile | undefined): EveryPageItem[] {
  if (!chrome) return [];
  const f = chrome.footer;
  const footer = f.show && f.kind === "blocks" && f.section ? section(f.section) : undefined;
  return [
    ...findChromePlaceholders(chrome).map((words) => ({
      key: words.path,
      text: `${words.where}: ${words.value}`,
      detail: capital(words.what),
      name: `${words.where.toLowerCase()} ${words.what}, ${words.value}`,
      count: 1,
      words,
    })),
    ...(footer ? findPlaceholders(footer.content) : []).map((p) => {
      const what = `${blockName(p.type)}${p.preview ? ` ${p.preview}` : ""}`;
      return { key: `section:${p.id}`, text: `Footer: ${what}`, detail: `${p.fields.map((f) => f.label).join(", ")}, in a shared section`, name: `footer ${what}`, count: p.fields.length, section: footer!.id };
    }),
  ];
}

/** Where the header or footer words are changed: the Design screen, on their field. */
export const wordsHref = (part: ChromePlaceholder["part"], path?: string) => designScreenHref(part === "header" ? "site-header" : part, path);

export function useEveryPage() {
  // Only the page builder has these settings beside it; elsewhere there's nothing to list.
  const site = useContext(StylesPanelContext);
  const linked = useLinkedSections();
  const chrome = site?.chrome;
  const items = useMemo(() => everyPageItems(chrome, linked.get), [chrome, linked]);

  return {
    items,
    count: items.reduce((n, i) => n + i.count, 0),
    /** The header or footer was changed and not saved yet. */
    unsaved: !!site?.chromeDirty,
    /** Opens the Design screen on the words, with the keyboard in their field. */
    change: (item: EveryPageItem) => {
      if (item.section) location.hash = sectionEditorHref(item.section);
      if (!item.words) return;
      const { part, path } = item.words;
      location.hash = wordsHref(part, path);
    },
    /** These words stay. A shared section's are kept in its own editor. */
    keep: (item: EveryPageItem) => {
      if (item.words) site?.keepSampleWords(item.words);
    },
  };
}
