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
/** The F052 architecture set at the top of photos/. Since F123 no template ships it (Showcase has its own set), but the files are still in the repository. */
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
  { file: "spiral-stair.jpg", alt: "A spiral stair of grey treads and glass balustrades, seen from above as it winds down to a point of light", width: 1920, height: 1280 },
  { file: "grid-facade.jpg", alt: "A tall office front in a strict grid of narrow glass panes and dark steel bands", width: 1920, height: 1280 },
  { file: "stairs-glass.jpg", alt: "A straight stair with a deep red runner climbing between white walls to a pair of glazed doors under a stained-glass fanlight", width: 1536, height: 1920 },
  { file: "corner-staircase.jpg", alt: "A worn stone stair corner with a curving iron handrail and a tall window looking out over a park", width: 1920, height: 1280 },
  { file: "stair-windows.jpg", alt: "A stair landing with a tall art deco window of black steel bars, cream walls and wooden handrails on both sides", width: 1157, height: 1446 },
  { file: "frederick-house.jpg", alt: "A four-storey block of dark brick flats with tall chimneys and deep recessed balconies, on a quiet street corner", width: 1920, height: 1280 },
  { file: "round-balconies.jpg", alt: "Rounded concrete balconies stacked on a curving 1930s apartment front, half hidden by palms", width: 1920, height: 1280 },
  { file: "glass-gallery.jpg", alt: "A long gallery with a glass roof, a red and white chequered marble floor and gilded wall lamps between stone pillars", width: 1920, height: 1080 },
]);
/** Old photos Harbour still uses in slots whose new photo hasn't downloaded yet (photos/PENDING.md). */
export const harbourPhotos: Photo[] = harbourFramed;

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
 * dark-desk.jpg (a visible brand mark). The files stay in photos/signal/ and in signalPhotos.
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

/** Showcase's photos (F123, Direction B): CC0 / public domain from Wikimedia Commons, each in ASSET_LICENSES.md. */
export const showcasePhotos: Photo[] = inDir("showcase", [
  { file: "concrete-light-shaft.jpg", alt: "Raw concrete walls folding around a narrow shaft, a blade of daylight running down between them", width: 1536, height: 1920, focus: { x: 55, y: 50 } },
  { file: "congress-bowls.jpg", alt: "Two tall slab towers between a white dome and an upturned white bowl, on a long glass-fronted base above a reflecting pool", width: 1920, height: 1080 },
  { file: "library-enclosure.jpg", alt: "A polygonal library room of dark oak shelves and stained-glass windows, a reading desk in the foreground and a red rug on a parquet floor", width: 1728, height: 1152 },
  { file: "timber-kitchen.jpg", alt: "A pine-lined room with a white kitchen along one wall, a wood stove, and glazed doors opening onto trees", width: 1920, height: 1280 },
  { file: "breeze-blocks.jpg", alt: "A veranda with a low screen wall of diamond-patterned concrete blocks, sunlight casting a dotted pattern of shadows across the walls", width: 1912, height: 1275 },
  { file: "brick-library.jpg", alt: "A dark red brick university library with tall narrow windows, seen from below past leafy branches and a pale sky", width: 1728, height: 1152 },
  { file: "concrete-wall.jpg", alt: "A board-marked concrete wall rising to a sharp corner against a clear blue sky", width: 1920, height: 1280 },
  { file: "white-wall-tree.jpg", alt: "A young tree in leaf in front of a plain white wall with one tall white-framed window", width: 1920, height: 1280 },
  { file: "stairwell-lamp.jpg", alt: "Looking up a stairwell of curved white landings that narrow toward a point, a round lamp glowing on the dark wall beside it", width: 1620, height: 1080 },
  { file: "brick-windows.jpg", alt: "A dark red brick wall with a row of tall narrow windows, leaves hanging in from the top of the frame", width: 1228, height: 1536 },
  { file: "brick-corner-sky.jpg", alt: "The corner of a red brick building with a tall glazed stair tower, seen from below against a blue sky streaked with cloud", width: 1536, height: 1920, focus: { x: 55, y: 60 } },
  { file: "patterned-corner.jpg", alt: "The corner of a building clad in a mosaic of grey and cream tiles with round windows, against a pale sky", width: 1920, height: 1280 },
  { file: "odense-brick.jpg", alt: "The front of an old red brick manor with small-paned windows, a lamp over an arched door and a stone stair up to it, on a cobbled yard", width: 1536, height: 1024 },
]);

export const allPhotos: Photo[] = [...rootArchitecture, ...harbourFramed, ...signalPhotos, ...signalLogos, ...cornerPhotos, ...showcasePhotos];
