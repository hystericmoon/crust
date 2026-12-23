/**
 * F140: the saves of a page, grouped into sittings (the owner's choice, 2026-12-23): Crust saves whenever the editing
 * pauses, so an hour's work is dozens of saves. A break of 30 minutes starts a new entry.
 */
import type { PageVersion } from "../api-client";

export const BREAK = 30 * 60 * 1000;

export interface Sitting {
  /** The oldest save's id: it stays the same while newer saves join. */
  key: string;
  /** Newest first; the first one is the version the entry stands for. */
  saves: PageVersion[];
}

/** `versions` newest first. */
export function groupSittings(versions: PageVersion[]): Sitting[] {
  const groups: PageVersion[][] = [];
  for (const v of versions) {
    const open = groups.at(-1);
    const newer = open?.at(-1);
    if (open && newer && Date.parse(newer.date) - Date.parse(v.date) < BREAK) open.push(v);
    else groups.push([v]);
  }
  return groups.map((saves) => ({ key: saves.at(-1)!.id, saves }));
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Today, 14:20", "Yesterday, 16:40", "12 December, 11:15" (with the year when it isn't this one). */
export function versionTime(iso: string, now = new Date(), locale?: string): string {
  const date = new Date(iso);
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(date);
  // Rounded: a day with a clock change is 23 or 25 hours long.
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  const year = date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" as const };
  return `${new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", ...year }).format(date)}, ${time}`;
}
