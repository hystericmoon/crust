/**
 * Counsel's colour (F135). The site colours are the variations of the
 * "almanac" look (packages/blocks/src/style-library.ts); this file says which
 * one the template uses and the three values (dark, mid, light) its pictures
 * are toned with. The owner chose "sky" as the default
 * and "midnight" as the alternative (2026-12-22). To change the default: change `counselColour`, run tone-counsel.py with that colour's
 * three values, then `npm run build:starters`.
 */
export type CounselColour = "sky" | "midnight";

export const counselColour: CounselColour = "sky";

export const counselTones: Record<CounselColour, [dark: string, mid: string, light: string]> = {
  sky: ["#0B1E3F", "#5A7AAE", "#F3F8FE"],
  midnight: ["#0A1330", "#6B7BAE", "#F3EFF2"],
};
