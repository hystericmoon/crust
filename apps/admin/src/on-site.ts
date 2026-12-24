/**
 * Pages and posts this browser has seen on the site. Saving one of them never makes it anew: when it was deleted on
 * another device meanwhile, the server says so instead of quietly bringing it back.
 */
const seen = new Set<string>();
const key = (kind: "page" | "post", at: string) => `${kind}:${at}`;

export const seenOnSite = (kind: "page" | "post", at: string) => void seen.add(key(kind, at));
export const forgetOnSite = (kind: "page" | "post", at: string) => void seen.delete(key(kind, at));
export const wasOnSite = (kind: "page" | "post", at: string) => seen.has(key(kind, at));
