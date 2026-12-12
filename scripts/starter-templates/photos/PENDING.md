# Photo picks waiting for a download (2026-12-10)

Chosen and previewed (CC0 / public domain, no faces or logos), but the
download was refused (429) because Openverse's daily limit was used up and
upload.wikimedia.org kept rate-limiting. Retry with `scripts/photos/source.py get`;
delete each line once it's saved.

| Template | Slot | Source | ID |
| --- | --- | --- | --- |
| launch | feature 3, cables 4:3 | wikimedia | File:EthernetSwitch2.jpg |
| writer | post cover 4, 3:2 | wikimedia | File:Coffee Cup on Modern Table.jpg |
| community | hero 16:9 | wikimedia | File:Mullumbimby Community Garden 18.jpg |
| community | news cover 3:2 | wikimedia | File:Mullumbimby Community Garden 04.jpg |
| community | programme 4:3 | wikimedia | File:Mullumbimby Community Garden 09.jpg |
| community | programme, sports field 4:3 | wikimedia | File:Football pitch, Meadowbank Recreation Ground, Dorking (search this title) |
| community | programme, books 4:3 | wikimedia | File:Demark Public Library, September 2026 07 (search this title) |
| trades | hero 16:9 | wikimedia | File:Werkstatt eines Schiffszimmerers (search this title) |
| trades | service, electrical 4:3 | wikimedia | File:Exposed Wall Wiring and Breaker Box (search this title) |
| clinic | texture 16:9 | wikimedia | File:Tan smooth coat finish seamless wall texture (search this title) |

Still unfilled (nothing good found yet): clinic hero 16:9 and one treatment
image (massage table, yoga mats, towels); trades cleaning, gardening and
moving images; community get-involved image.

Retry 2026-12-10: upload.wikimedia.org still returned 429 on every download
(4 tries each); Openverse search then gave 429/504. Only the writer alt cover
was saved. The clinic texture title needs the exact file name (search by title found no match).

## F123, Harbour: new photos to replace the Unsplash-origin set (2026-12-12)

Picks previewed by eye (CC0 on Wikimedia Commons, no faces, logos or readable
text), but every download from upload.wikimedia.org was refused (429, "robot
policy") for 13 minutes of retries. Harbour keeps its current photos in these
slots until they are saved. Retry with `scripts/photos/source.py get wikimedia
"<File title>" <out> --template harbour --slot "<slot>" --ratio <r> --max 1920`,
then swap the file names in `harbour.ts` / `photo-sets.ts` and delete the old
files once Showcase no longer uses them.

| Template | Slot | Source | ID |
| --- | --- | --- | --- |
| harbour | home opening, tall 3:4 (balconies.jpg) | wikimedia | File:Apartment balconies, Kanalvägen and Floragatan, Örebro.jpg |
| harbour | Valley House, 3:2 (pool-house.jpg) | wikimedia | File:Midcentury Modern Danbury CT.jpg |
| harbour | The Long Room, 3:2 (angles.jpg) | wikimedia | File:Laukaa Main Library interior 1.jpg |
| harbour | Spiral House, 3:2 (wood-spiral.jpg) | wikimedia | File:Spiral Staircase, Keck Center (U.S. National Academies) (Portrait View).jpg |
| harbour | Orchard Studio, 3:2 (window-tree.jpg) | wikimedia | File:Dining Room Window, Kilkenny Castle, Cill Chainnigh, Éire (46594913201).jpg |
| harbour | Quay Offices, 3:2 (grid.jpg) | wikimedia | File:Building in Paulista Avenue 09.jpg |
| harbour | Quay Apartments, 3:2 (terraces.jpg) | wikimedia | File:Curved modern apartment building with glass stairwell tower.jpg |
| harbour | how we work, portrait 4:5 (white-stair.jpg) | wikimedia | File:Babcock Theatre Building, Stairs and Glass, Billings MT, 2026.jpg |
| harbour | journal, 3:2 (shadows.jpg) | wikimedia | File:Corner staircase of the Cage, Lyme Park.jpg |
| harbour | about opening, portrait 4:5 (home-office.jpg) | wikimedia | File:Brighton City Airport building staircase windows 2026-01-20.jpg |
| harbour | about band, 3:2 | wikimedia | File:Frederick House, Frederick Place, North Laine, Brighton (October 2010).JPG |
| harbour | contact, 3:2 | wikimedia | File:18 Bialik St - round balconies from right.jpg |
| harbour | home image reveal, 16:9 | wikimedia | File:Glass-covered gallery, left wing of the Royal Castle, Laeken, 2026.jpg |

## Signal (F123): photos wanted to replace the six reused ones (2026-12-12)

Signal reuses six of its existing photos (no downloads were made). Dropped by eye: stage-crowd.jpg
(readable lyrics on a screen), guitarist.jpg (a performer is the subject), studio-lounge.jpg (a
person and a shop sign), dark-desk.jpg (a visible brand mark). Wanted, CC0 or public domain, no
faces, logos or text, to give every section its own photo:

| Slot | Wanted |
| --- | --- |
| home opening, tall 3:4 | empty stage or venue interior with one hot colour, no people |
| Lumen & Co, work page card | lighting installation or lit showroom, 3:2 |
| Field Notes app, work page card | tidy desk with paper notebooks and no brand marks, 3:2 |
| Spiral Hotel, work page card | hotel lobby or stair detail in warm light, 3:2 |
| contact page, 3:2 | the Arches Yard railway arch from outside, brick and iron |
| about band, 3:2 | printed posters on a studio wall, no readable text |
