/**
 * F114: the phone's bottom sheet. Three heights, changed with two buttons (no dragging needed, WCAG 2.5.7):
 * Peek (just the tabs), Half (the page above, the panel below) and Full (the panel fills the screen).
 */
export const SIZES = ["peek", "half", "full"] as const;
export type SheetSize = (typeof SIZES)[number];

export type SheetTab = "edit" | "pages" | "publish";
export const TABS: { id: SheetTab; label: string }[] = [
  { id: "edit", label: "Edit" },
  { id: "pages", label: "Pages" },
  { id: "publish", label: "Publish" },
];

/** One step taller or shorter; the ends stay where they are. */
export function stepSize(size: SheetSize, by: 1 | -1): SheetSize {
  const i = SIZES.indexOf(size) + by;
  return SIZES[Math.min(SIZES.length - 1, Math.max(0, i))]!;
}

/** The size in words, for the buttons' names and the sheet's summary. */
export const sizeName: Record<SheetSize, string> = { peek: "peek", half: "half height", full: "full height" };

/** Choosing a tab from Peek opens the sheet to Half (the panel has nothing to show at Peek); otherwise the size stays. */
export const sizeForTab = (size: SheetSize): SheetSize => (size === "peek" ? "half" : size);
