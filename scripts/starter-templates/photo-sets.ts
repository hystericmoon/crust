/**
 * The photos in the photo-led starter templates. All CC0, credited in
 * photos/CREDITS.md. The descriptions are real; every use is still marked
 * Replace me.
 */
export interface Photo {
  /** Under photos/; the template file only keeps the base name, so names are unique across templates. */
  path: string;
  file: string;
  alt: string;
  width: number;
  height: number;
  /** F084: the point blocks that crop the photo keep in view (0–100). */
  focus?: { x: number; y: number };
}

/**
 * Harbour's photos (F052): CC0, credited in photos/CREDITS.md. The
 * descriptions are real; every use is still marked Replace me.
 */
/** The F052 architecture set at the top of photos/: Showcase still uses it until F123 gives Showcase its own. */
const rootArchitecture: Photo[] = ([
  { file: "terraces.jpg", alt: "White concrete terraces and an open stair under a blue sky, one small figure on the walkway", width: 1920, height: 1280 },
  { file: "balconies.jpg", alt: "White apartment tower with curving balconies, seen from below", width: 1280, height: 1600 },
  { file: "angles.jpg", alt: "White angled ceiling beams receding into daylight", width: 1920, height: 1200 },
  { file: "wood-spiral.jpg", alt: "Wooden spiral staircase seen from above", width: 1920, height: 1200 },
  { file: "white-stair.jpg", alt: "A thin stair climbing a tall white ribbed wall", width: 1280, height: 1600 },
  { file: "pool-house.jpg", alt: "Terrace of a modern house with an infinity pool above a wooded valley", width: 1920, height: 1200 },
  { file: "window-tree.jpg", alt: "Young tree in front of a white wall with a tall window", width: 1920, height: 1200 },
  { file: "grid.jpg", alt: "White grid facade against a blue sky", width: 1920, height: 1200 },
  { file: "home-office.jpg", alt: "Bright white studio with a desk, a lamp, a plant and a leather chair", width: 1920, height: 1279 },
  { file: "shadows.jpg", alt: "Shadow of a window frame and plants on a linen curtain", width: 1600, height: 1033 },
] as Omit<Photo, "path">[]).map((p) => ({ ...p, path: p.file }));

const inDir = (dir: string, list: Omit<Photo, "path">[]): Photo[] => list.map((p) => ({ ...p, path: `${dir}/${p.file}` }));

/** Harbour's photos (F123, Direction B): CC0 / public domain from Wikimedia Commons, each in ASSET_LICENSES.md. */
const harbourFramed: Photo[] = inDir("harbour", [
  { file: "balconies-orebro.jpg", alt: "White apartment balconies stepping up a facade, each planted with flowers and shrubs", width: 1440, height: 1920 },
  { file: "midcentury-house.jpg", alt: "A low stone and timber house in a clearing of tall pines, a striped lawn in front", width: 1920, height: 1280 },
  { file: "library-interior.jpg", alt: "A library with a long wall of tall windows looking onto pines, low shelves running beside it", width: 1920, height: 1280 },
  { file: "dining-window.jpg", alt: "A dark arched window frame looking out over a green park towards an old town", width: 1920, height: 1280 },
  { file: "curved-apartments.jpg", alt: "A curved apartment building with a glass stair tower at its corner, under a pale sky", width: 1920, height: 1280 },
]);
/** Old photos Harbour still uses in slots whose new photo hasn't downloaded yet (photos/PENDING.md). */
const HARBOUR_STILL_OLD = ["terraces.jpg", "white-stair.jpg", "shadows.jpg", "home-office.jpg", "grid.jpg", "wood-spiral.jpg", "window-tree.jpg"];
export const harbourPhotos: Photo[] = [...harbourFramed, ...rootArchitecture.filter((p) => HARBOUR_STILL_OLD.includes(p.file))];

const WIDE = { width: 1920, height: 1200 };
const HERO = { width: 1920, height: 1280 };
const TALL = { width: 1280, height: 1600 };

/** Signal's photos (F053): night, stage light and hard architecture. */
export const signalPhotos: Photo[] = inDir("signal", [
  { file: "stage-crowd.jpg", alt: "A crowd with raised hands in front of a stage lit in amber, beams of light above", ...HERO },
  { file: "copper-stair.jpg", alt: "A man in silhouette on a curving copper-coloured staircase beside tall windows", ...WIDE },
  { file: "stair-lights.jpg", alt: "A dark concrete stairwell rising towards bars of white light", ...WIDE },
  { file: "guitarist.jpg", alt: "A guitarist in silhouette leaping on a smoky stage in warm light", ...WIDE },
  { file: "red-stage.jpg", alt: "Hands raised in a crowd against a red stage glow", ...WIDE },
  { file: "concrete-tower.jpg", alt: "A concrete tower seen straight up from below, in black and white", ...TALL },
  { file: "atrium.jpg", alt: "A long vaulted atrium of steel and glass with one person walking through it", ...TALL },
  { file: "studio-lounge.jpg", alt: "A person at a window bar in a studio lounge with a red floor and leather chairs", ...WIDE },
  { file: "dark-desk.jpg", alt: "A computer on a desk in a dark room, a window behind it", ...WIDE },
  { file: "spiral-amber.jpg", alt: "A spiral staircase seen from above in amber light", ...WIDE },
]);

/**
 * F123: the Signal photos the Framed template uses. Dropped by eye: stage-crowd.jpg (readable on-screen
 * lyrics), guitarist.jpg (a performer is the subject), studio-lounge.jpg (a person and a shop sign),
 * dark-desk.jpg (a visible brand mark). The files stay in signalPhotos because Showcase still draws on them.
 */
const SIGNAL_DROPPED = ["stage-crowd.jpg", "guitarist.jpg", "studio-lounge.jpg", "dark-desk.jpg"];
export const signalFramedPhotos: Photo[] = signalPhotos.filter((p) => !SIGNAL_DROPPED.includes(p.file));

/**
 * Corner's photos (F053, redone in F123): bread, coffee, cake and hands at work. Dropped by eye from the F123
 * picks: bakery-shelves.jpg (readable price labels and a baker at the counter) and cake-coffee-table.jpg (a
 * person's legs and bag in the frame). The unused files stay in photos/corner/. Resized and focused for the
 * tall opening frame (loaves.jpg).
 */
export const cornerPhotos: Photo[] = inDir("corner", [
  { file: "loaves.jpg", alt: "Dark-crusted sourdough loaves beside a vase of yellow flowers, a seeded round loaf in the middle", ...HERO, focus: { x: 58, y: 55 } },
  { file: "sourdough-sliced.jpg", alt: "A sourdough loaf cut in half on a dark board, a blistered golden crust around an open, airy crumb", width: 1600, height: 1200 },
  { file: "latte-pour.jpg", alt: "Steamed milk poured in a thin stream into a white cup, forming a white heart on a flat white", width: 1920, height: 1277 },
  { file: "lemon-slice.jpg", alt: "A slice of iced lemon loaf topped with a lemon slice, on a flowered plate with a fork, on a pale wooden table", width: 1920, height: 1446 },
  { file: "bread-hands.jpg", alt: "Two hands holding a round loaf of bread in a linen cloth", width: 1280, height: 960 },
  { file: "moka-breakfast.jpg", alt: "A moka pot, croissants and a bag of coffee on a wooden table, seen from above", ...HERO },
  { file: "pottery-wheel.jpg", alt: "Hands shaping wet clay on a turning pottery wheel, seen from above", ...HERO },
  { file: "tool-wall.jpg", alt: "A workshop wall of chisels, saws and hand planes in neat rows", ...HERO },
  { file: "carnations.jpg", alt: "Pink and orange carnations wrapped in brown paper on white linen", ...TALL },
  { file: "ceramic-bottles.jpg", alt: "Rows of glazed ceramic bottles in sage green and pale blue", ...HERO },
  { file: "flower-shop.jpg", alt: "A small flower shop front with buckets of flowers and wooden crates on the pavement", ...HERO },
  { file: "lemon-loaf.jpg", alt: "An iced lemon and lavender loaf on a cooling rack, with lemons beside it", ...HERO },
  { file: "moka-pour.jpg", alt: "Coffee pouring from a moka pot into a blue-striped cup", ...HERO },
]);

/** Signal's client logos (F084): made-up names drawn for Crust, the same files as the layout library's samples. */
export const signalLogos: Photo[] = inDir("signal", [
  { file: "logo-northfield.png", alt: "Northfield", width: 405, height: 79 },
  { file: "logo-lumen.png", alt: "Lumen & Co", width: 684, height: 82 },
  { file: "logo-atlas.png", alt: "Atlas", width: 220, height: 84 },
  { file: "logo-kestrel.png", alt: "Kestrel", width: 270, height: 78 },
  { file: "logo-orbit.png", alt: "Orbit", width: 315, height: 82 },
]);

/**
 * Showcase's photos (F105): the quiet architecture the other starters already ship (CC0, credited),
 * chosen for the Matte look. Same files, so no new photos enter the repository.
 */
const SHOWCASE_FILES = [
  "terraces.jpg", "pool-house.jpg", "angles.jpg", "wood-spiral.jpg", "grid.jpg", "window-tree.jpg", "white-stair.jpg", "balconies.jpg", "shadows.jpg", "home-office.jpg",
  "copper-stair.jpg", "stair-lights.jpg", "spiral-amber.jpg", "concrete-tower.jpg", "atrium.jpg",
];
export const showcasePhotos: Photo[] = SHOWCASE_FILES.map((f) => {
  const p = [...rootArchitecture, ...signalPhotos].find((x) => x.file === f);
  if (!p) throw new Error(`No photo called ${f}`);
  return p;
});

export const allPhotos: Photo[] = [...rootArchitecture, ...harbourFramed, ...signalPhotos, ...signalLogos, ...cornerPhotos];
