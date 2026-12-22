/** Says that a page moved, went away or came back, so the menu and lists elsewhere on the screen follow. */
export const PAGES_EVENT = "crust:pages";
export type PagesChange = { kind: "moved"; from: string; to: string } | { kind: "deleted"; path: string } | { kind: "restored" };
export const pagesChanged = (detail: PagesChange) => void window.dispatchEvent(new CustomEvent<PagesChange>(PAGES_EVENT, { detail }));
