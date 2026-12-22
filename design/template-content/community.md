# Community template: content plan (F127)

> First draft, kept for history. The template has changed since: `scripts/starter-templates/community.ts` is what is published.

Block names are Crust's own (Section, Heading, Text, Button, Columns, Grid, Stats, IconList, Quote, Accordion, Gallery, ImageOverlay, Image, Table, Map, ContactForm, LinkedSection). Every word and photo below is sample content, marked "to replace".

## The made-up organisation

**Applegate Community Garden**, Millbrook, a small town in the north of England. Charity no. 000000 (sample).
Voice: warm, plain, local. Talks like a neighbour on the next plot, not a funder report. Short sentences, real numbers, first names.

## Pages

Home `/`, Our work `/work`, Get involved `/get-involved`, News `/news` (the blog page; 3 sample posts, below), Contact `/contact`.

Menu: Our work, Get involved, News, Contact. Header button: "Give or join" -> /get-involved. Top bar: "Saturday work party, 10am. Tea provided." -> /get-involved.
Footer (LinkedSection "site-footer"): heading "Applegate Community Garden"; links Our work, Get involved, News, Contact; text "Mill Lane allotments, Millbrook MB4 2QT" and "hello@applegate.example, 01632 960 411"; line "Registered charity no. 000000 (sample)"; copyright "© {year} {name}".

## Home

1. **Section** (photo background, full height, strong tint, bottom). Photo: needs photo: community garden, raised beds and volunteers from behind, no faces, 16:9 (pending: Wikimedia "Mullumbimby Community Garden 18"). Alt: "Raised vegetable beds in a community garden on a sunny morning."
   - Heading h1 (eyebrow "Millbrook, since 2014"): "A garden for everyone on Mill Lane"
   - Text: "Forty-two plots, one orchard and a kitchen open to all. Come and dig, eat or just sit down."
   - Buttons: "Get involved" (primary) -> /get-involved; "See our work" (secondary) -> /work
2. **Section** (surface, narrow). Heading (eyebrow "Who we are"): "We grow food with our neighbours, and give a third of it away." Text: "Applegate started when six households shared one patch behind the church hall. Today 180 people use the garden every month. Nobody pays to join." Link: "Read our story" -> /work
3. **Section** (background). **Stats**, look boxes: "180" people visit each month; "42" plots, 9 kept free for families; "3,600 kg" of vegetables grown last year; "1,200" meals cooked in the kitchen.
4. **Section** (background). Heading "What we do". **Grid** 3 columns:
   - "Grow": "Plots, a shared orchard and a seed swap each March." (photo: needs photo: seedlings in trays, 4:3) alt "Rows of seedlings in trays on a potting bench."
   - "Cook": "A community kitchen every Thursday. Cook, eat, take a box home." (needs photo: shared table with food, no faces) alt "A long table set with bowls of soup and bread."
   - "Learn": "Free workshops on pruning, composting and cooking on a budget." (photo: community/books-plant.jpg) alt "A potted plant beside a stack of books."
   Each card link "Find out more" -> /work
5. **Section** (surface). **Quote**: "I didn't know a soul on my street. Now I know the whole street, and I've got more courgettes than I can carry." Name "Joan Pritchard", role "Plot holder since 2019".
6. **Section** (background). **Columns** (two): left Heading "From the news" + Text "A few lines from the last month." + Button "All news" (arrow) -> /news. Right: **IconList** (icon calendar): "Sat 14 Dec: winter work party", "Thu 19 Dec: carols in the orchard", "Sat 11 Jan: tool sharpening day". (If a Latest posts block is later wanted here, use LatestPosts; not required.)
7. **LinkedSection** "give-strip": Section (primary, photo tint) heading "Can you spare a Saturday morning?" Button "Get involved" -> /get-involved.

## Our work

1. **Section** (background). Heading h1 (eyebrow "Our work"): "Three things we do every week". Text: "Everything here is run by volunteers and paid for by donations and two small grants."
2. **Section**. **Columns** x3 alternating image/text rows (use three Columns blocks, widths equal, valign middle):
   - Image (needs photo: allotment plots in rows, 4:3), alt "Allotment plots with canes and netting." / Heading h2 "The garden" / Text "Forty-two plots, from a single raised bed to a full allotment. Nine are kept free for families who can't pay. Tools are shared. Ask anyone."
   - Heading h2 "The kitchen" / Text "Every Thursday, 5pm. Volunteers cook with whatever is ripe. You pay what you like, or nothing." / Image (needs photo: pans and vegetables on a kitchen counter, no faces), alt "Chopped vegetables and pans on a kitchen counter."
   - Image (needs photo: tools hung on a shed wall, 4:3), alt "Garden tools hanging on a shed wall." / Heading h2 "The workshops" / Text "Pruning in February. Composting in April. Bread in October. All free, all hands-on, all open to beginners."
3. **Section** (surface). Heading "What your money does". **Table** (caption "Where a donation goes"): rows ["£5","Seeds for one family plot"],["£20","A Thursday meal for 12 people"],["£60","A new raised bed, built and filled"],["£150","A year of tool repairs"]. Button "Give a little" -> /get-involved
4. **Section**. **Gallery** 3 columns, lightbox: needs three photos: orchard in blossom; harvest crates; children's (hands only) planting. Alt e.g. "Apple trees in blossom." "Crates of beetroot and carrots on a table." "Hands pressing a seedling into soil."
5. **Section**. Heading "Our year in numbers", **Stats** plain: "11 years", "62 volunteers", "£31,400 raised last year", "100% spent on the garden".
6. LinkedSection "give-strip".

## Get involved

1. **Section**. Heading h1 (eyebrow "Get involved"): "There's a job for every pair of hands". Text: "Pick one. Turn up. Nobody asks for experience."
2. **Section** (background). **Columns** x3 with box surface, each: **Icon**, Heading h3, Text, Button.
   - icon "sprout": "Volunteer" / "Saturdays 10 to 1. Weeding, building, tea making. Bring gloves or borrow ours." / "Join a work party" -> #sign-up
   - icon "heart": "Give" / "One-off or monthly. Every pound goes to seeds, tools and the kitchen." / "Donate" -> /contact
   - icon "home": "Hire the hall" / "The potting shed seats 30. £15 an hour for groups, free for neighbours." / "Ask about hiring" -> /contact
3. **Section** (surface, anchor "sign-up"). **Columns** two: left Heading h2 "Sign up to help" + Text "Tell us a little about yourself. A real person, Mel, replies within three days." + **IconList** "No experience needed", "Under 16s welcome with an adult", "We'll lend you boots". Right: **ContactForm**: name label "Your name"; email label "Email"; extra fields: "Phone" (tel, optional), "Which day suits you?" (text, optional); message label "What would you like to do?"; button "Send"; success "Thank you. Mel will be in touch within three days."
4. **Section**. Heading "Questions" **Accordion**: "Do I have to live in Millbrook?" "No. Anyone can volunteer." / "Can I bring my children?" "Yes, with an adult. There's a sandpit and a mud kitchen." / "Is the garden accessible?" "The main paths are step-free. The orchard is on grass. Tell us what you need and we'll sort it." / "Do you take food donations?" "Seeds, tools and compost, gladly. Cooked food, sorry, no."
5. LinkedSection "give-strip".

## News

Uses the blog page design (BlogTitle "News", BlogIntro "Updates from the garden and the kitchen.", PostList featured, 3 columns, photo, date, summary). Posts (each Section narrow + Text, one Image):
1. `winter-work-party` "Winter work party, Saturday 14 December", 2026-12-02. "We're clearing the north beds and wrapping the fig. Eleven people came last year and we finished by noon. Come for an hour or all morning. There'll be soup." Cover: needs photo: frosty garden beds, 3:2 (pending: Wikimedia "Mullumbimby Community Garden 04"), alt "Frost on garden beds in early morning."
2. `grant-for-new-kitchen` "We got the grant for the new kitchen", 2026-11-10. "The Millbrook Fund has given us £8,000 for a second oven and a proper extractor. Building starts in January. The Thursday meals carry on in the meantime." Cover: community/books-plant.jpg, alt "A potted plant beside a stack of books."
3. `record-harvest` "3,600 kilos: our biggest harvest yet", 2026-10-05. "Beetroot did best. Courgettes did too well. We gave away a third of everything, and the rest went into the kitchen." Cover: needs photo: crates of vegetables, 3:2, alt "Crates of beetroot and carrots."

## Contact

Section: Columns: left h1 "Get in touch" (eyebrow "Contact"), Text "Questions, donations, hall hire or just hello. We reply within three days.", **IconList** "hello@applegate.example" (mail), "01632 960 411" (phone), "Mill Lane allotments, Millbrook MB4 2QT" (map-pin). Right: **ContactForm** (name, email, message "How can we help?", button "Send message", success "Thank you. We'll reply within three days."). Below: **Map** (sample address).

## Gaps

- No donate/payment button or donation-amount block. Sample uses a Button to the contact page. Proposal: Donate link block (external payment link).
- No events/calendar list; faked with IconList.
- No team/volunteer cards beyond Grid.
- Photos: only community/books-plant.jpg exists. Needed: hero, seedlings, kitchen table, plots, tool shed, orchard, harvest crates, frosty beds (all in PENDING.md or unfilled).
