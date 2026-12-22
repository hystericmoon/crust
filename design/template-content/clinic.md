# F125 Clinic and wellness: content plan

> First draft, kept for history. The template has changed since: `scripts/starter-templates/clinic.ts` is what is published.

All words and photos are sample content, marked "replace". Photos in `scripts/starter-templates/photos/clinic/`.

## The made-up business
**Alder Row Physiotherapy**, a small physio and movement clinic at 6 Alder Row, Leeds (UK). Four practitioners. Treats back pain, sports injuries and long-term aches; runs a weekly gentle-movement class.
Voice: calm, clear, kind, no medical jargon. Speaks as "we". Short sentences. Says what happens at each step.

Contact: hello@alderrow.example, 0113 555 0170, 6 Alder Row, Leeds LS1 4XX (sample). Hours: Mon to Fri 8:00 to 19:00, Sat 9:00 to 13:00.

## Site chrome
- Header: logo text "Alder Row". Menu: Treatments (/treatments), Team (/team), Book (/book). CTA button "Book a visit" -> /book. Style surface, layout classic, sticky.
- Footer: text "Physiotherapy and movement, 6 Alder Row, Leeds. Open Monday to Saturday." Columns: "Visit" (Treatments, Team, Book); "Contact" (0113 555 0170, hello@alderrow.example). Copyright "© {year} {name}".
- Linked section `book-strip`: Section (primary/dark) > Columns (two-one) > Heading "Not sure what you need?" eyebrow "Free call"; Text "Ring us for ten minutes. We'll tell you if physio can help, and if it can't, who can." + Button "Book a visit" -> /book.

## Pages
Home, Treatments, Team, Book.

### 1. Home (/)
Meta: "Alder Row Physiotherapy in Leeds. Back pain, sports injuries and long-term aches, treated by four physios. Book online or call."
1. **Section** (dark, photo `reception.jpg`, height large, tint medium, bottom). Alt: "The bright reception of a clinic with a wooden desk, a plant and a waiting chair". Needs a true 16:9 hero for best fit: crop focus x50 y55 works; ideal "needs photo: treatment room with an empty couch, daylight".
   - Heading h1 "Less pain. More of what you like doing." eyebrow "Physiotherapy in Leeds".
   - Text "Four physios, one calm clinic. We listen first, then treat, then show you what to do at home."
   - Columns (one-three): Button "Book a visit" -> /book; Button (arrow) "See treatments" -> /treatments.
2. **Section** (background, narrow, xl): Heading "Your first visit lasts 45 minutes. We spend the first fifteen just listening." eyebrow "How it works".
3. **Section** (surface): Heading "What we treat"; **Grid** (3 columns, h3 titles), items with links to /treatments:
   - "Back and neck pain" / "Stiff mornings, sore shoulders, a back that goes after lifting." 
   - "Sports injuries" / "Runners' knees, tennis elbow, a sprain that won't settle."
   - "Long-term aches" / "Pain that's been there for months. We build a plan that holds."
   (No images: needs photo: 4:3 treatment images, one per card, optional. Without photos use Icon blocks instead; Grid has no icon slot.)
4. **Section** (background): **Columns** (equal, middle, xl): left **Image** `window-plant.jpg` alt "A leafy plant in a bright window with soft daylight"; right Heading "Four steps, no surprises" eyebrow "Your visit"; **IconList** steps: "Talk. We hear your story and ask what matters to you." / "Check. We test movement and strength, gently." / "Treat. Hands-on work, exercises or both." / "Plan. A short home plan you can keep up."
5. **Section** (surface): **Stats** (lines): "4" physios on the team; "45" minutes at a first visit; "7 days" for most first appointments; "1" plan you can actually follow.
6. **Section** (background, narrow): **Quote** center: "I'd lived with my back for six years. Three visits in, I'd stopped thinking about it." name "Dan R." (sample) role "Patient, 2026".
7. **Section** (surface): **Accordion** (first open) under Heading "Before you book": "Do I need a referral?" "No. You can book directly with us." / "What should I wear?" "Something you can move in. Shorts or loose trousers are best." / "Do you work with insurers?" "Yes, with most. Tell us your insurer when you book." / "Can I bring someone?" "Of course."
8. linkedSection `book-strip`.

### 2. Treatments (/treatments)
Meta: "Physiotherapy treatments at Alder Row: back and neck, sports injuries, long-term pain and movement classes. Prices and what to expect."
1. **Section** (surface, narrow, xl): Heading h1 "Treatments" eyebrow "What we do"; Text "Most people need between three and six visits. We'll tell you our honest guess at your first one."
2. **Section** (background): **Tabs** (underline, h2): "Back and neck" (text: "We look at how you sit, lift and sleep, then treat the sore area and the cause. Hands-on work, plus a few exercises.\n\nMost people feel a change in two visits.") / "Sports injuries" ("Return-to-play plans for runners, cyclists and team players. We test strength before you go back, not after.") / "Long-term pain" ("Pain that has lasted over three months needs patience. We pace the plan, explain what is happening and keep you moving.") / "Movement class" ("A gentle class, Thursdays 18:30, for up to eight people. Led by a physio.").
3. **Section** (surface): Heading "Prices", **Pricing** (3 plans, highlight 2, badge "Most booked"): "First visit" £65 "45 minutes" ["Full assessment","First treatment","Home plan"] button "Book a first visit" -> /book; "Follow-up" £50 "30 minutes" ["Treatment","Exercise review","Notes sent to you"] "Book a follow-up"; "Movement class" £12 "per class" ["Thursday 18:30","Up to eight people","Mats provided"] "Join a class". (Prices are samples.)
4. **Section** (background, md): **Image** `plants-stand.jpg` caption "The treatment room is on the first floor, with step-free access by lift." Alt: "A wooden plant stand with potted plants against a pale wall". (Caption is sample; adjust.)
5. linkedSection `book-strip`.

### 3. Team (/team)
Meta: "Meet the four physios at Alder Row Physiotherapy: their training, what they treat and what they like."
1. **Section** (background, xl): Heading h1 "Four physios who like talking to people" eyebrow "Team"; Text "We've worked together for years. You'll see the same person each visit unless you ask for someone else."
2. **Section** (surface): **Columns** x2 (two rows, dividers, `rowGap`) each: Heading h3 + Text:
   - "Nadia Hollis, lead physio": "Back pain and long-term conditions. 18 years in practice. Runs the Thursday class."
   - "Callum Ward": "Sports injuries and return to play. Plays five-a-side badly."
   - "Ines Bakker": "Neck, shoulder and desk-job pain. Reads every note twice."
   - "Rohan Sethi": "Newer to the team, great with first-time patients and nervous knees."
   (Names are invented. No portraits: needs photo only if the owner wants faces; none supplied or planned.)
3. **Section** (background, narrow): Heading "What we all agree on"; **IconList** (check): "You know best how your body feels." / "We explain before we treat." / "You leave with a plan, not a mystery." / "We'll say so if you don't need us."
4. **Section** (dark, photo `reception.jpg`, tint strong, medium, bottom): Heading (display) "We'd rather see you three times than ten." 
5. linkedSection `book-strip`.

### 4. Book (/book)
Meta: "Book a physiotherapy visit at Alder Row, Leeds. Opening hours, location and how to reach us."
1. **Section** (background, xl): **Columns** (equal, xl):
   - Left: Heading h1 "Book a visit" eyebrow "Book"; Text "Tell us what's bothering you and when suits you. We'll reply by the end of the next working day with a time."; **IconList**: "6 Alder Row, Leeds LS1 4XX" (map-pin), "0113 555 0170" (phone), "hello@alderrow.example" (mail), "Mon to Fri 8:00 to 19:00, Sat 9:00 to 13:00" (clock).
   - Right: **ContactForm**: "Your name", "Email", message label "What's bothering you?", extras: "Phone" tel (not required); "Best days and times" text (not required). Submit "Request a visit". Success "Thank you. We'll reply by the end of the next working day with a time."
2. **Section** (surface): **Map** (place "Alder Row Physiotherapy", address "6 Alder Row, Leeds LS1 4XX" (sample), zoom street, photo `plants-stand.jpg`). Alt for the pre-map photo as above.
3. **Section** (background, narrow): **Accordion**: "Can I cancel?" "Yes, up to 24 hours before, free." / "Is there parking?" "Two spaces behind the building. Ring and we'll hold one."

## Photos
Used: reception (Home hero, Team banner), window-plant, plants-stand. All from the clinic folder. Needs photo: 16:9 hero (treatment room, yoga mats, towels), one image per treatment (3 to 4), optional team portraits. PENDING.md lists "clinic texture 16:9" (wikimedia File:Tan smooth coat finish seamless wall texture) not yet downloaded.

## Missing blocks
- An opening-hours block (done with IconList and Text; fine).
- A real booking calendar or time-slot picker (ContactForm "request a time" stands in). Proposal for later.
- Grid cards can't carry icons (only images): use Columns + Icon for icon cards if no photos.
