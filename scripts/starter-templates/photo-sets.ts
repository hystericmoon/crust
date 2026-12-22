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

const HERO = { width: 1920, height: 1280 };
const TALL = { width: 1280, height: 1600 };

/** Signal's photos (F123, Direction B): dark, warm, hot-colour rooms and stairs; CC0 / public domain from Wikimedia Commons, each in ASSET_LICENSES.md. */
export const signalFramedPhotos: Photo[] = inDir("signal", [
  { file: "moorish-cinema.jpg", alt: "The side wall of an empty cinema auditorium, a tall pierced metal screen lit in amber and green, blue stained-glass windows and rows of red seats beyond", width: 1080, height: 1440 },
  { file: "cinema-curtain.jpg", alt: "An empty cinema, a gold velvet curtain across the stage under a green arch, rows of red seats and a red patterned carpet down the aisle", ...HERO },
  { file: "tiled-stair.jpg", alt: "A metal stair turning a corner, seen from above, between walls of red and orange glazed tiles", width: 1600, height: 1067 },
  { file: "deco-lobby.jpg", alt: "A tall art deco hall seen from below, hanging lanterns and skylights above timber balconies, a palm and a curved desk on a patterned floor", ...HERO },
  { file: "vatican-spiral.jpg", alt: "A spiral stair seen from below, its carved dark rails curling round a glass octagon of sky against amber walls", ...HERO },
]);

/**
 * Corner's photos (F053, redone twice in F123): bread, coffee, cake, flowers and ceramics, no people. The unused
 * files stay in photos/corner/ only if a template still lists them.
 */
export const cornerPhotos: Photo[] = inDir("corner", [
  { file: "bread-display.jpg", alt: "Floury crusted baguettes lying together behind glass, a seeded loaf and a dark seeded roll stacked above them", ...HERO, focus: { x: 50, y: 55 } },
  { file: "bread-display-wide.jpg", alt: "Floury crusted baguettes lying together behind glass, a seeded loaf and a dark seeded roll stacked above them", width: 1920, height: 540 },
  { file: "sourdough-sliced.jpg", alt: "A sourdough loaf cut in half on a dark board, a blistered golden crust around an open, airy crumb", width: 1600, height: 1200 },
  { file: "latte-pour.jpg", alt: "Steamed milk poured in a thin stream into a white cup, forming a white heart on a flat white", width: 1920, height: 1277 },
  { file: "lemon-slice.jpg", alt: "A slice of iced lemon loaf topped with a lemon slice, on a flowered plate with a fork, on a pale wooden table", width: 1920, height: 1446 },
  { file: "sourdough-round.jpg", alt: "A round sourdough loaf with a cross cut into its golden crust, on a wooden board", width: 1152, height: 1440 },
  { file: "blue-moka.jpg", alt: "A pale blue aluminium moka pot with its lid open and a black handle, on a wooden table against a white wall", width: 1500, height: 1500 },
  { file: "stoneware-crock.jpg", alt: "A tall salt-glazed stoneware crock with two small handles, speckled grey and brown", width: 1175, height: 1600 },
  { file: "stoneware-neck.jpg", alt: "The speckled grey glaze, rim and small handles at the neck of a stoneware crock", width: 1175, height: 783 },
  { file: "tool-wall.jpg", alt: "A workshop wall of chisels, saws and hand planes in neat rows", ...HERO },
  { file: "pottery-shelves.jpg", alt: "Shelves and heaps of hand-painted ceramic bowls, cups and tagines in blue, yellow, orange and green, stacked on a tiled floor and up the walls of a pottery shop", width: 1320, height: 880 },
  { file: "flower-garden.jpg", alt: "A garden stall of potted petunias and flowering plants in orange pots, on a wooden table and tiered metal shelves against a grey wall", width: 1420, height: 950 },
  { file: "apple-cake.jpg", alt: "A slice of apple cake with a scoop of vanilla ice cream on a white dish, on a blue gingham cloth", ...HERO },
  { file: "espresso-top.jpg", alt: "A cup of black coffee with a crema of tiny bubbles, seen from above on a black saucer on a white table", ...HERO },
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
  { file: "concrete-colonnade.jpg", alt: "A pale concrete building with a row of curved white fins along its front and a deep dark-ribbed entrance, a walkway and green trees stretching away under a hazy sky", width: 1440, height: 1800, focus: { x: 40, y: 55 } },
  { file: "congress-bowls.jpg", alt: "Two tall slab towers between a white dome and an upturned white bowl, on a long glass-fronted base above a reflecting pool", width: 1920, height: 1080 },
  { file: "congress-bowls-wide.jpg", alt: "Two tall slab towers between a white dome and an upturned white bowl, on a long glass-fronted base above a reflecting pool", width: 1920, height: 640 },
  { file: "library-enclosure.jpg", alt: "A polygonal library room of dark oak shelves and stained-glass windows, a reading desk in the foreground and a red rug on a parquet floor", width: 1728, height: 1152 },
  { file: "timber-kitchen.jpg", alt: "A pine-lined room with a white kitchen along one wall, a wood stove, and glazed doors opening onto trees", width: 1920, height: 1280 },
  { file: "breeze-blocks.jpg", alt: "A veranda with a low screen wall of diamond-patterned concrete blocks, sunlight casting a dotted pattern of shadows across the walls", width: 1912, height: 1275 },
  { file: "brick-library.jpg", alt: "A dark red brick university library with tall narrow windows, seen from below past leafy branches and a pale sky", width: 1728, height: 1152 },
  { file: "tower-shadows.jpg", alt: "A pale stone tower seen straight up from below, its deep-set window bands ruled in shadow against a clear blue sky", width: 1920, height: 1280 },
  { file: "white-village.jpg", alt: "A whitewashed gable wall climbing against a deep blue sky, a row of clay roof tiles along its edge and two small deep-set windows", width: 1920, height: 1280 },
  { file: "stairwell-lamp.jpg", alt: "Looking up a stairwell of curved white landings that narrow toward a point, a round lamp glowing on the dark wall beside it", width: 1620, height: 1080 },
  { file: "brick-corner-sky.jpg", alt: "The corner of a red brick building with a tall glazed stair tower, seen from below against a blue sky streaked with cloud", width: 1536, height: 1920, focus: { x: 55, y: 60 } },
  { file: "campus-roof.jpg", alt: "A board-marked concrete university building stepping out in heavy tiers under a grey pyramid roof, trees at its foot and a glass roof in the foreground", width: 1920, height: 1280 },
  { file: "odense-brick.jpg", alt: "The front of an old red brick manor with small-paned windows, a lamp over an arched door and a stone stair up to it, on a cobbled yard", width: 1536, height: 1024 },
]);

/** Portfolio's pictures (F130): packaging drawn for Crust, original work (drawn/portfolio.js). */
export const portfolioPhotos: Photo[] = inDir("portfolio", [
  { file: "packaging-group.jpg", alt: "A pale green pottery box on a plinth, a tall navy tea tin, two stacked wrapped soaps and a small glazed bowl", width: 1440, height: 1920 },
  { file: "celadon-set.jpg", alt: "Two Celadon Pottery boxes with green ring-patterned lids, a speckled green bowl and a hang tag", width: 1920, height: 1280 },
  { file: "dark-hours-tins.jpg", alt: "Three navy Dark Hours tea tins with gold lids, labelled Midnight, Lantern and Slow, beside a tasting card", width: 1920, height: 1280 },
  { file: "amber-wraps.jpg", alt: "Six Amber Soap Co. bars wrapped in one pattern in six colours, next to an unwrapped amber bar", width: 1920, height: 1280 },
  { file: "celadon-tag.jpg", alt: "Close-up of the Celadon hang tag, listing glaze, clay, firing and care, lying on a ring-patterned box lid", width: 1600, height: 1600 },
  { file: "dark-hours-label.jpg", alt: "Close-up of the Lantern Earl Grey tin: a cream arched label with a crescent moon on a navy starry wrap", width: 1600, height: 1600 },
  { file: "amber-label.jpg", alt: "Close-up of the Oat and honey soap wrap with its arched cream label and rows of half suns", width: 1600, height: 1600 },
  { file: "amber-proof.jpg", alt: "A printed proof of the soap wrap laid flat with cut and fold lines, two wrapped bars and a pencil", width: 1920, height: 1280 },
  { file: "paper-proofs.jpg", alt: "Paper samples for a label test, fanned colour swatches and a pencil on a warm grey table", width: 1920, height: 1080 },
  { file: "desk-flatlay.jpg", alt: "A desk seen from above with a logo sheet, a tea tin, wrapped soaps, a bowl, a pencil and a tasting card", width: 1536, height: 1920 },
  { file: "bakery-bags.jpg", alt: "Two kraft Mill Lane Bakery bags with a brick-red band and a round shop sign leaning on the wall", width: 1920, height: 1280 },
  { file: "three-routes.jpg", alt: "Three sheets showing three different logo ideas for Fern and Ash, side by side with a pencil", width: 1920, height: 1080 },
  { file: "visit-notes.jpg", alt: "An open notebook with pencil sketches of a bowl and a box, measurements and short notes", width: 1920, height: 1080 },
]);

/** Clinic's photos (F125): CC0 from the WordPress Photo Directory via Openverse, listed in ASSET_LICENSES.md. The two "-tall" files are crops of their originals for the tall frame. */
export const clinicPhotos: Photo[] = inDir("clinic", [
  { file: "reception-tall.jpg", alt: "A bright clinic room with a tan leather sofa and a wooden floor, and a glass-walled treatment room behind it", width: 1024, height: 1280 },
  { file: "reception.jpg", alt: "A bright clinic room with a tan leather sofa and a wooden floor, and a glass-walled treatment room behind it", width: 1920, height: 1280 },
  { file: "plants-stand.jpg", alt: "Three potted plants on a black metal stand", width: 1536, height: 1152 },
]);

/** Launch's pictures (F130): screens of the made-up app, drawn for Crust, original work (drawn/launch.js). */
export const launchPhotos: Photo[] = inDir("launch", [
  { file: "one-number.jpg", alt: "The Tidemark phone app showing €1,840 yours to spend this month, after tax, savings and bills", width: 1440, height: 1920 },
  { file: "desk-overview.jpg", alt: "Tidemark on a computer: €1,840 to spend, €2,700 waiting to be paid and €12,050 set aside for tax", width: 1920, height: 1280 },
  { file: "tax-aside.jpg", alt: "A €1,440 payment split into €360 for tax, €144 for savings and €936 that is yours before bills", width: 1920, height: 1280 },
  { file: "bank-sync.jpg", alt: "Two connected accounts marked read-only, and December payments matched to their invoices", width: 1920, height: 1280 },
  { file: "invoices.jpg", alt: "The invoice list with two late invoices, and reminders sent on day 7 and day 14", width: 1920, height: 1280 },
  { file: "year-view.jpg", alt: "The 2026 view: €48,200 in, €12,050 set aside for tax, €4,820 saved, with a bar for each month", width: 1920, height: 1200 },
  { file: "post-overnight.jpg", alt: "Phone notifications at 03:10 saying Fernwood Studio paid €1,800 and invoices are up to date", width: 1920, height: 1080 },
  { file: "post-shared.jpg", alt: "A read-only view of July to September totals, with a link to share with an accountant", width: 1920, height: 1080 },
  { file: "post-currency.jpg", alt: "An invoice for £1,200 showing €1,398 in your totals and the exchange rate used", width: 1920, height: 1080 },
]);

/** Local trades' photos (F126): CC0 from the WordPress Photo Directory via Openverse, listed in ASSET_LICENSES.md. The two "-tall" files are for the tall frame. */
export const tradesPhotos: Photo[] = inDir("trades", [
  { file: "ladder-wall.jpg", alt: "Looking up an aluminium ladder leaning against a white wall, with blue sky above", width: 1920, height: 1276 },
  { file: "pipe-fitting.jpg", alt: "A hand holding a grey plastic elbow pipe fitting, on a quiet path beside a field", width: 1920, height: 1440 },
]);


/** Community's photos (F127): CC0 / public domain from Wikimedia Commons and the WordPress Photo Directory, listed in ASSET_LICENSES.md. No faces. */
export const communityPhotos: Photo[] = inDir("community", [
  { file: "pantry-tall.jpg", alt: "A small wooden larder cupboard with white clapboard sides and a screen-mesh door, its shelves empty, standing among green leaves", width: 1080, height: 1335 },
  { file: "village-market.jpg", alt: "Rows of bowls of green okra and small striped aubergines laid out on a blue tarpaulin on grass", width: 960, height: 640 },
  { file: "seedling-pot.jpg", alt: "A young seedling with long glossy leaves growing in a green pot of dark soil, in warm sunlight", width: 1600, height: 1200 },
]);


/** Writer's photos (F129): CC0 from the WordPress Photo Directory via Openverse, listed in ASSET_LICENSES.md. */
export const writerPhotos: Photo[] = inDir("writer", [
  { file: "books-plant.jpg", alt: "A stack of books on a wooden table with the leaves of a green fan palm behind, soft light through pink curtains", width: 1536, height: 1024 },
  { file: "pen-notebook.jpg", alt: "A copper pen lying on a closed white notebook, in sharp focus with a blurred background", width: 1638, height: 1092 },
  { file: "window-iced-coffee.jpg", alt: "Two tall glasses of iced coffee on a ledge, with a park and a lake out of focus behind them", width: 1920, height: 1280 },
  { file: "window-cappuccino.jpg", alt: "Two cups of cappuccino with leaf-shaped latte art on a window ledge, looking out to a white temple dome and strings of prayer flags", width: 1536, height: 1024 },
  { file: "post-cover-alt.jpg", alt: "A narrow path mown through tall golden wheat towards a few trees and an old shed", width: 1400, height: 933 },
]);

/** Stay's photos (F131): CC0 / public domain from Wikimedia Commons, each in ASSET_LICENSES.md. Museum-house rooms stand in for guest rooms; no faces, no readable text. */
export const stayPhotos: Photo[] = inDir("stay", [
  { file: "hills-tall.jpg", alt: "A rough hillside of tussocky grass and tumbled stone walls under a wide sky of white cloud, a far blue valley beyond", width: 1152, height: 1440 },
  { file: "room-loft.jpg", alt: "An attic bedroom under open roof timbers, a single bed with a patterned cover under a small window, pale boards on the floor", width: 1920, height: 1280 },
  { file: "room-orchard.jpg", alt: "A bedroom with a brass bed and a lace cover, a window seat with cushions under a red-curtained leaded window, a lamp on the wall", width: 1920, height: 1280 },
  { file: "room-brook.jpg", alt: "A plain whitewashed room with an oak-headed bed made up in white linen, a rush-seated chair on each side", width: 1920, height: 1280 },
  { file: "room-long.jpg", alt: "A long panelled bedroom, a white iron bed under a bright window with a washstand and jug, matting on a wooden floor", width: 1920, height: 1280 },
  { file: "breakfast-plate.jpg", alt: "A cooked breakfast on a rimmed plate seen from above: a fried egg, bacon, baked beans, hash brown bites and thick toast", width: 1920, height: 1280 },
  { file: "jam-jars.jpg", alt: "Three glass jars of homemade preserves in dark red, orange and gold, standing on a green cloth", width: 1920, height: 1280 },
  { file: "orchard-path.jpg", alt: "A grass path running between old apple trees in blossom, rising gently through an orchard", width: 1280, height: 853 },
  { file: "moor-trees.jpg", alt: "Tall green trees at the edge of a field under a sky of broken cloud, bracken and grass in front", width: 1760, height: 1173 },
  { file: "moor-wall.jpg", alt: "A length of dry stone wall in long summer grass, one tall upright stone at its end", width: 1600, height: 1067 },
  { file: "hill-track.jpg", alt: "A pale stone track climbing between a steep hedged bank and a low wall, under a blue sky with small clouds", width: 1920, height: 1280 },
  { file: "hill-track-wide.jpg", alt: "A pale stone track climbing between a steep hedged bank and a low wall, under a blue sky with small clouds", width: 1920, height: 690 },
  { file: "windfalls.jpg", alt: "Red apples lying in sunlit grass under a tree, a few brown leaves among them", width: 1500, height: 1125 },
]);

/** Gather's photos (F132): CC0 / public domain from Wikimedia Commons, each in ASSET_LICENSES.md, made black and white with crushed greys (Hallmark "photo: mono"). Cropped where a sign, label or face would otherwise show; no readable text. */
export const gatherPhotos: Photo[] = inDir("gather", [
  { file: "riso.jpg", alt: "Four ink drums from a risograph lying in a row on a wooden floor, their metal ends towards the camera, beside a dark cabinet", width: 883, height: 550 },
  { file: "ink-rollers.jpg", alt: "A set of hand inking rollers on a table, a large one resting in a wooden cradle and four smaller ones with wooden handles", width: 1280, height: 960 },
  { file: "press-tall.jpg", alt: "The wooden bed of an old iron printing press, with the edge of its great wheel at the side, in front of out-of-focus museum panels", width: 1280, height: 853, focus: { x: 62, y: 50 } },
  { file: "stapler-green.jpg", alt: "A bright plastic desk stapler on a pale surface, its metal jaws at the front and a long shadow behind", width: 1920, height: 1440 },
  { file: "paper-stack.jpg", alt: "The edge of a thick block of old paper pages, bound along its back, lying on a white cloth", width: 921, height: 1920 },
  { file: "hall-interior.jpg", alt: "The iron and glass roof of a Victorian market hall: ribbed arches, skylights, round pendant lamps and slender columns", width: 1920, height: 435 },
  { file: "corn-exchange.jpg", alt: "The upper floors of a brick Victorian building with a row of arched windows near the roof and tall windows below, under a cloudy sky", width: 1440, height: 835 },
  { file: "bike-racks.jpg", alt: "A row of empty galvanised steel bicycle racks on gravel, against a wooden fence with ivy", width: 1600, height: 1068 },
  { file: "bike-hoops.jpg", alt: "A line of empty steel hoop bicycle stands on a paved square, with new houses and a green hedge beyond", width: 1600, height: 1068 },
]);

/** Academy's photos (F133): CC0 / public domain from Wikimedia Commons, each in ASSET_LICENSES.md, made black and white like Gather's. No faces, logos or readable text. */
export const academyPhotos: Photo[] = inDir("academy", [
  { file: "bench-tall.jpg", alt: "Three old wooden hand planes laid in a column on a speckled work surface, a chisel beside the middle one", width: 1080, height: 1350 },
  { file: "planes.jpg", alt: "A dozen wooden and metal hand planes of different sizes lying together on a pale workbench", width: 1600, height: 982 },
  { file: "moulding-plane.jpg", alt: "A long wooden moulding plane lying on its side, its iron blade and wedge sticking up above the body", width: 1600, height: 900 },
  { file: "shavings.jpg", alt: "A heap of pale curled wood shavings on the ground beside squared offcuts of timber", width: 1500, height: 1086 },
  { file: "type-case.jpg", alt: "A wall of shallow trays filled with thousands of small pieces of metal type, seen at an angle", width: 1400, height: 988 },
  { file: "press.jpg", alt: "A tall wooden hand printing press with a long iron lever and a flat wooden bed pulled out towards the camera", width: 1110, height: 1700 },
  { file: "wheel.jpg", alt: "A row of electric potter's wheels in a white-walled workshop, stools turned upside down on top of them", width: 1600, height: 1200 },
  { file: "kiln.jpg", alt: "The open chamber of a brick-lined car kiln under an arched roof, with the car rolled out so that its rails show", width: 1240, height: 1440 },
]);

/** Bistro's pictures (F134): public-domain still lifes from the Art Institute of Chicago, each in ASSET_LICENSES.md and credited on the page. Paintings (one chalk drawing), never passed off as photos of the restaurant. */
export const bistroPhotos: Photo[] = inDir("bistro", [
  { file: "laid-table.jpg", alt: "A painting of a laid table against a dark wall: a pie with a slice cut away, lemons, bread, olives, nuts, wine glasses and a pewter jug", width: 1920, height: 872 },
  { file: "laid-table-phone.jpg", alt: "A painting of a laid table against a dark wall: a pie with a slice cut away, a half-peeled lemon, nuts, a round loaf and a pewter jug", width: 1200, height: 800 },
  { file: "kitchen-mushrooms.jpg", alt: "A painting of a wooden table with three white mushrooms, a basket full of chestnuts, black grapes, two small cakes and a plate of almonds", width: 1600, height: 1317 },
  { file: "fish-and-pot.jpg", alt: "A painting of a large fish, a red mullet, oysters, an eel and a lemon on a white cloth beside a copper pot", width: 1600, height: 1267 },
  { file: "fruit-asparagus.jpg", alt: "A painting of a basket of plums, apricots and cherries with a tied bunch of asparagus and pea pods on a table", width: 843, height: 607 },
  { file: "white-tablecloth.jpg", alt: "A painting of a small round table with a white cloth, a loaf of bread, a glass of red wine and a plate, a wooden bucket beside it", width: 1600, height: 1237 },
  { file: "oysters-pewter.jpg", alt: "A painting of opened oysters, pewter jugs, a tall glass and a green wine glass on a rumpled white cloth", width: 1600, height: 1030 },
  { file: "table-corner.jpg", alt: "A painting of the corner of a white-clothed table with a glass carafe, a glass of red wine, a silver pot, lemons in a bowl and pink rhododendrons", width: 1600, height: 1224 },
  { file: "copper-pot.jpg", alt: "A chalk drawing of a lidded copper cooking pot with a ladle and a cloth, a few small root vegetables lying in front", width: 1400, height: 1030 },
]);

/** Counsel's pictures (F135): public domain from the Art Institute of Chicago, listed in ASSET_LICENSES.md; toned to one colour by tone-counsel.py from the grey masters in photos/counsel/grey/. */
export const counselPhotos: Photo[] = inDir("counsel", [
  { file: "harbour-ships.jpg", alt: "Old photograph of tall sailing ships moored close together in a still harbour below a hillside town", width: 1600, height: 740 },
  { file: "boat-yard.jpg", alt: "Old photograph of a boat yard: wooden sheds and an upturned boat beside still water, bare trees behind", width: 1500, height: 1000 },
  { file: "garden-path.jpg", alt: "Old photograph of a narrow garden path running beside a stone house towards tall bare trees", width: 1000, height: 1143 },
  { file: "cloud-sea.jpg", alt: "Old photograph of a wide cloudy sky over a calm sea, light breaking through above a low headland", width: 1920, height: 984 },
  { file: "tapestry-room.jpg", alt: "Old photograph of a quiet room hung with tapestries, with a chair and an open book on a carved chest", width: 1400, height: 936 },
  { file: "river-track.jpg", alt: "Old photograph of a rutted track beside a quiet river, a small white footbridge and winter trees beyond", width: 1600, height: 822 },
  { file: "sails.jpg", alt: "Painting of a calm sea with a few sailing boats under an overcast sky", width: 1400, height: 802 },
  { file: "barges.jpg", alt: "Painting of barges and rowing boats on a broad river, a hazy town with chimneys on the far bank", width: 1400, height: 897 },
  { file: "fishing-boats.jpg", alt: "Painting of fishing boats resting on calm water beside a wooden jetty under heaped clouds", width: 1400, height: 996 },
  { file: "heath-road.jpg", alt: "Painting of a country road past a dark hut and a washing line, under heavy cloud", width: 1400, height: 986 },
  { file: "house-yard.jpg", alt: "Ink drawing of a narrow yard between old timber buildings, with a stair and an archway", width: 1000, height: 1608 },
]);

export const allPhotos: Photo[] = [...harbourFramed, ...signalFramedPhotos, ...signalLogos, ...cornerPhotos, ...showcasePhotos, ...portfolioPhotos, ...clinicPhotos, ...launchPhotos, ...tradesPhotos, ...communityPhotos, ...writerPhotos, ...stayPhotos, ...gatherPhotos, ...academyPhotos, ...bistroPhotos, ...counselPhotos];
