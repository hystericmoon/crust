/**
 * Counsel's colour (F135). The site colours are the variations of the
 * "almanac" look (packages/blocks/src/style-library.ts); this file says which
 * one the template uses and the three values (dark, mid, light) its pictures
 * are toned with. "sky" is a working colour while the choice is open.
 * To switch: change `counselColour`, run tone-counsel.py with that colour's
 * three values, then `npm run build:starters`.
 */
export type CounselColour = "sky" | "midnight" | "lilac" | "butter";

export const counselColour: CounselColour = "sky";

export const counselTones: Record<CounselColour, [dark: string, mid: string, light: string]> = {
  sky: ["#0B1E3F", "#5A7AAE", "#F3F8FE"],
  midnight: ["#0A1330", "#6B7BAE", "#F3EFF2"],
  lilac: ["#2A1038", "#82649E", "#F6F1FC"],
  butter: ["#14213D", "#8C8366", "#FFF3C4"],
};
