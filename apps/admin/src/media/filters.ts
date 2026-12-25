/** F152: the Photos screen's tabs. "No description" works as a to-do list. */
import type { MediaItem } from "@crust/blocks";
import type { MediaState } from "./store";
import { isLogoShaped } from "./PhotoGrid";

export type Show = "all" | "missing" | "unused" | "logos";

/** The dashboard's way into the to-do list. */
export const photosToDescribe = "#/media?show=no-description";
export const showFrom = (hash: string): Show => (hash.startsWith(photosToDescribe) ? "missing" : "all");

/** Called a logo in its file name, or a strip with a see-through ground: a wide JPG is a panorama. */
export const isLogo = (p: Pick<MediaItem, "file" | "width" | "height">) =>
  /(^|[^a-z])logos?([^a-z]|$)/i.test(p.file) || (isLogoShaped(p) && p.file.toLowerCase().endsWith(".png"));

const tests: Record<Show, (p: MediaItem, usage: MediaState["usage"]) => boolean> = {
  all: () => true,
  missing: (p) => !p.alt,
  unused: (p, usage) => !usage[p.file]?.length,
  logos: isLogo,
};
const labels: Record<Show, string> = { all: "All", missing: "No description", unused: "Not used", logos: "Logos" };

export const inTab = (show: Show, items: MediaItem[], usage: MediaState["usage"]) => items.filter((p) => tests[show](p, usage));

/** All, and each tab that has something in it. */
export const tabsFor = (items: MediaItem[], usage: MediaState["usage"]) =>
  (Object.keys(labels) as Show[])
    .map((id) => ({ id, count: inTab(id, items, usage).length }))
    .filter((t) => t.id === "all" || t.count)
    .map((t) => ({ id: t.id, label: `${labels[t.id]} ${t.count}` }));
