# F126 Local trades: content plan

> First draft, kept for history. The template has changed since: `scripts/starter-templates/trades.ts` is what is published.

All words and photos are sample content, marked "replace". Photos in `scripts/starter-templates/photos/trades/`.

## The made-up business
**Lowtide Plumbing and Electrics**, a two-van family firm in Falmouth, Cornwall (UK). Plumbing, heating and electrical work for homes. Covers Falmouth, Penryn, Truro and the Roseland.
Voice: straight, friendly, practical. "We". Gives times and prices. Short sentences. No fluff.

Contact: quotes@lowtide.example, 01326 555 0119 (mobile 07700 900 311), Unit 4, Harbour Road Yard, Falmouth TR11 4XX (sample). Hours: Mon to Fri 7:30 to 17:30. Emergencies 24 hours.

## Site chrome
- Header: logo text "Lowtide". Menu: Services (/services), Areas (/areas), Get a quote (/quote). CTA "Call 01326 555 0119" -> tel:01326555119. Style background, sticky.
- Footer: text "Plumbing, heating and electrics in Falmouth and across south Cornwall. Gas Safe and NICEIC registered (sample: replace with your own numbers)." Columns: "Pages" (Services, Areas, Get a quote); "Call us" (01326 555 0119, quotes@lowtide.example). Copyright "© {year} {name}".
- Linked section `quote-strip`: Section (dark) > Columns (two-one) > Heading "Got a job in mind?" eyebrow "Free quote"; Text "Tell us what's wrong. We reply within one working day, usually sooner." + Button "Get a quote" -> /quote.

## Pages
Home, Services, Areas, Get a quote.

### 1. Home (/)
Meta: "Lowtide Plumbing and Electrics: local plumbers and electricians in Falmouth, Penryn and Truro. Free quotes, fixed prices, tidy work."
1. **Section** (dark, photo `local-street.jpg`, height large, tint strong, center). Alt: "A narrow Cornish street of terraced houses on a bright day". Placeholder for a 16:9 hero: PENDING.md lists a trades hero (File:Werkstatt eines Schiffszimmerers) not yet downloaded; local-street crops to 16:9 fine.
   - Heading h1 "Plumbers and electricians you can ring today" eyebrow "Falmouth and south Cornwall".
   - Text "Leaks, boilers, rewires, sockets. Free quote, fixed price, and we clear up after ourselves."
   - Columns (one-three): Button "Get a free quote" -> /quote; Button (secondary) "Call 01326 555 0119" -> tel:01326555119.
2. **Section** (background): **Stats** (plain/lines): "24 h" emergency call-outs; "15" years in Falmouth; "2" vans, so we're never far; "5 star" average from 200+ jobs (sample).
3. **Section** (surface): Heading "What we do"; **Columns** x3 (dividers): Icon + Heading h3 + Text + link to /services:
   - icon "droplet" "Plumbing": "Leaks, taps, bathrooms and blocked drains, fixed properly."
   - icon "flame" "Heating": "Boiler repair, servicing and new radiators. Gas Safe registered."
   - icon "zap" "Electrics": "Sockets, lights, fuse boards and full rewires, tested and certified."
4. **Section** (background): **Columns** (equal, middle, xl): left **Image** `pipe-fitting.jpg` alt "A copper pipe joint being fitted with a spanner"; right Heading "Fixed prices, no nasty surprises" eyebrow "How we work"; **IconList** steps: "Ring or fill in the form. We call back within the day." / "We visit and give a written price. It's free." / "We do the work on the day we agreed, and clear up." / "You get a certificate and a guarantee."
5. **Section** (surface): **Quote** center: "Pipe burst at 7 on a Sunday. Dave was here by 8:15 and left the kitchen cleaner than it was." name "Helen P." role "Penryn" (sample).
6. **Section** (background): **Accordion**: "Do you charge for quotes?" "No. Never." / "Do you do emergencies?" "Yes, 24 hours. Ring, don't email." / "Are you insured?" "Yes, up to £5 million. Ask and we'll send the certificate." / "Do you do small jobs?" "Yes. A dripping tap is fine."
7. linkedSection `quote-strip`.

### 2. Services (/services)
Meta: "Plumbing, heating and electrical services from Lowtide in Falmouth: what we do, typical prices and how long jobs take."
1. **Section** (surface, narrow, xl): Heading h1 "Plumbing, heating and electrics" eyebrow "Services"; Text "One call for all three. Prices below are a guide. You get an exact one in writing before we start."
2. **Section** (background): **Columns** (equal, xl) x2 rows or **Grid** (3 columns, h3) items with images:
   - "Plumbing" / "Leaks, taps, toilets, showers, drains." / `pipe-fitting.jpg`
   - "Electrics" / "Sockets, lights, fuse boards, rewires." / `conduit-wiring.jpg`
   - "Heating" / "Boilers and radiators." / needs photo: boiler or radiator, 4:3 (PENDING: none)
   Alt: conduit-wiring "Grey electrical conduit and cables running along a wall".
3. **Section** (surface): **Pricing** (3, highlight 2, badge "Most asked for"): "Call-out" £60 "includes first 30 min" ["Diagnose the fault","Fix small jobs on the spot"] button "Book a call-out" -> /quote; "Boiler service" £85 "per visit" ["Safety check","Certificate","Reminder next year"] "Book a service"; "Socket or light" £70 "per fitting" ["Supply and fit","Tested","Certificate"] "Ask for a quote". (Sample prices.)
4. **Section** (background): **Table** caption "Typical jobs and times": rows [Job, Usually takes, From] / [Fix a leaking tap, 1 hour, £70] / [New bathroom, 5 to 8 days, £4,500] / [Consumer unit swap, 1 day, £550] / [Full rewire, 4 to 6 days, £3,800].
5. **Section** (surface): Heading "Every job comes with" + **IconList** (check): "A written price before we start" / "A 12-month guarantee on our work" / "Certificates for gas and electrics" / "Dust sheets and a tidy-up".
6. linkedSection `quote-strip`.

### 3. Areas (/areas)
Meta: "Where Lowtide works: Falmouth, Penryn, Truro, the Roseland and nearby villages. Check your postcode."
1. **Section** (background, xl): Heading h1 "Where we work" eyebrow "Areas"; Text "Two vans, based in Falmouth. We reach most of south Cornwall within the hour."
2. **Section** (surface): **Columns** (three) each Heading h3 + **IconList** (map-pin):
   - "Falmouth and Penryn": Falmouth, Penryn, Mylor, Flushing, Budock.
   - "Truro and around": Truro, Perranwell, Devoran, Chacewater.
   - "The Roseland": St Mawes, Portscatho, Veryan, Tregony.
3. **Section** (background): **Map** (place "Lowtide, Falmouth", address "Unit 4, Harbour Road Yard, Falmouth TR11 4XX", zoom area, photo `local-street.jpg`).
4. **Section** (surface, narrow): Heading "Not on the list?"; Text "Ring us. If it's within 25 miles we'll almost always say yes. Past that, we'll tell you who to call."; Button "Call 01326 555 0119" -> tel:01326555119.
5. linkedSection `quote-strip`.

### 4. Get a quote (/quote)
Meta: "Ask Lowtide for a free quote on plumbing, heating or electrical work in south Cornwall. We reply within one working day."
1. **Section** (background, xl): **Columns** (equal, xl):
   - Left: Heading h1 "Get a free quote" eyebrow "Tell us the job"; Text "A few lines and your postcode are plenty. If it's an emergency, ring instead: 01326 555 0119."; **IconList**: "Unit 4, Harbour Road Yard, Falmouth" (map-pin), "01326 555 0119" (phone), "quotes@lowtide.example" (mail), "Mon to Fri 7:30 to 17:30, emergencies 24 hours" (clock).
   - Right: **ContactForm**: "Your name", "Email", message "What needs doing?", extras: "Phone" tel (required yes); "Postcode" text (required yes); "Best time to call" text (no). Submit "Ask for a quote". Success "Thanks. We'll call you back within one working day."
2. **Section** (surface): **Image** `conduit-wiring.jpg` caption "Every job is tested and certified before we leave."

## Photos
Used: local-street (Home hero, Areas map), pipe-fitting, conduit-wiring. Needs photo: boiler or radiators (heating), optional van or tools, optional hero 16:9 (PENDING: Werkstatt eines Schiffszimmerers). The plan lists cleaning, gardening and moving trades too; the sample business is plumbing/electrics only because photos for the others are missing (PENDING.md).

## Missing blocks
- No click-to-call button variant: use Button with an href `tel:` (check `safeUrl` allows `tel:`; if not, propose).
- No "emergency" banner or sticky call bar: use a Section at top of Home or the header CTA.
- No postcode checker for Areas; Map and IconList are the stand-in.
