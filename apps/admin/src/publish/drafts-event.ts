/** Says that a draft kept in this browser changed (the browser's own "storage" event only reaches other tabs). */
export const DRAFTS_EVENT = "crust:drafts";
export const draftsChanged = () => void window.dispatchEvent(new Event(DRAFTS_EVENT));
