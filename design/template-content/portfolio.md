# F124 Personal portfolio: content plan

> First draft, kept for history. The template has changed since: `scripts/starter-templates/portfolio.ts` is what is published.

Every word and photo below is sample content, marked "replace" in the builder (kit `placeholder`). Photos live in `scripts/starter-templates/photos/portfolio/`. Block names are Crust block types. Helper shortcuts (`k.h1`, `k.columns`) map to Heading and Columns.

## The made-up business
**Tavi Marsh Design**, a freelance brand and packaging designer in Bristol (UK). Works alone, takes about ten projects a year, mostly for small makers: potters, bakers, soap and tea sellers.
Voice: plain, warm, a little dry. First person ("I"). Short sentences, no jargon.

Contact: hello@tavimarsh.example, +44 117 555 0138, Studio 3, Wapping Wharf Yard, Bristol BS1 5XX (sample).

## Site chrome
- Header: logo text "Tavi Marsh". Menu: Work (/work), About (/about), Contact (/contact). No CTA. Style background, layout classic, not over hero.
- Footer: text "Brand and packaging design for small makers. Bristol, working worldwide by email." Columns: "Pages" (Work, About, Contact); "Say hello" (hello@tavimarsh.example, Instagram link needs real URL: leave `https://example.com/replace`). Copyright "© {year} {name}".
- Linked section `contact-strip`: Section (dark) > Columns (two-one) > left Heading "Have a project in mind?" eyebrow "Say hello"; right Text "Tell me what you make and who it's for. I reply within two working days." + Button "Start a conversation" -> /contact.

## Pages
Home, Work, About, Contact (matches plan). Optional later: one case study as a Post (not planned here).

### 1. Home (/)
Meta description: "Tavi Marsh designs brands and packaging for small makers. Ten projects a year, from the first sketch to the print run."
1. **Section** (dark, photo `amber-bowl.jpg`, height full, tint medium, valign bottom). Alt: "A warm amber glazed bowl on a plain surface, lit from the side".
   - Heading h1 (display), eyebrow "Brand and packaging design": "I design the things people pick up and keep".
   - Text: "Labels, boxes and brand identities for small makers. One designer, ten projects a year."
   - Columns (one-three): Button "See the work" -> /work; Button (arrow) "Say hello" -> /contact.
2. **Section** (background, narrow, paddingY xl): Heading "Small makers deserve packaging as good as their product. I'll make it, and I'll stay until it's printed." eyebrow "About me"; Text link "More about me" -> /about.
3. **Section** (surface): Columns (two-one): Heading "Recent work" + Text link "All work" -> /work. Then **CardSlider** "Recent work", 3 visible, items:
   - "Celadon Pottery" / "A brand and box set for a two-person pottery. 2026." / `celadon-bowl.jpg` / link "See Celadon Pottery" -> /work. Alt: "A pale green celadon bowl on a plain background".
   - "Dark Hours Tea" / "Tins and labels for a small tea blender. 2025." / `dark-bowl.jpg` / "See Dark Hours Tea". Alt: "A dark glazed bowl with a soft highlight on its rim".
   - "Amber Soap Co." / "Wrap, label and shop sign for a soap maker. 2025." / `amber-bowl.jpg` / "See Amber Soap Co.". 
4. **Section** (background): **Stats** (look lines): "40" projects since 2017; "10" a year, never more; "3" countries my clients ship to; "1" designer, so you always get me.
5. **Section** (surface): Heading "What I can do for you" ; **Columns** x3 (dividers): **Icon** (circle) + Heading h3 + Text + link:
   - icon "tag" "Brand identity": "A name treatment, colours, type and a one-page guide you can actually use."
   - icon "package" "Packaging": "Boxes, labels and wraps, drawn to the printer's specs so nothing surprises you."
   - icon "pen-tool" "Small websites": "A simple shop or portfolio site, built to match the brand. I design it, you edit it."
   (If an icon name is missing, pick the nearest from the icon picker.)
6. **Section** (background, narrow): **Quote** (center): "Tavi asked what I'd say about the pots out loud, then put that on the box. Orders went up the month it launched." name "Priya Venn" (sample) role "Potter, Celadon Pottery".
7. linkedSection `contact-strip`.

### 2. Work (/work)
Meta: "Selected brand and packaging projects by Tavi Marsh, 2023 to 2026."
1. **Section** (background, xl): Heading h1 (display) "Selected work, 2023 to 2026" eyebrow "Work"; Text "Brands and packaging for small makers. Each one started with a visit to the workshop."
2. **Section** (background, sm): **ImageOverlay** (large, h2) `celadon-bowl.jpg`, title "Celadon Pottery", text "A brand and box set for a two-person pottery. The glaze colour became the brand colour. 2026."
3. **Section** (background): **Columns** (two, gap xl), each: **Image** + Heading h3 + Text:
   - `dark-bowl.jpg`, "Dark Hours Tea": "Tins, labels and a tasting card for a tea blender who sells by post. 2025."
   - `amber-bowl.jpg`, "Amber Soap Co.": "A wrap and label system that works for six scents with one print run. 2025."
4. **Section** (surface, narrow): Heading (display, centered) "I start with the maker, not the logo."
5. **Section** (background): Heading "Studio notes"; **Gallery** (3 columns, wide, lightbox): `notebooks-stack.jpg` caption "Sketchbooks from the last three years"; `paper-bamboo.jpg` caption "Paper and bamboo samples for a label test"; `desk-light.jpg` caption "The desk, mid-project". 
6. linkedSection `contact-strip`.

Alt text: notebooks-stack "A stack of closed notebooks with plain covers"; paper-bamboo "Sheets of paper and a bamboo stem on a pale surface"; desk-light "A desk by a window with soft light falling across it".

### 3. About (/about)
Meta: "Tavi Marsh is a freelance brand and packaging designer in Bristol. How I work, what I've done and who I've worked with."
1. **Section** (background, xl): **Columns** (equal, middle, xl): left Heading h1 "One designer, one desk, ten projects a year" eyebrow "About"; Text "I'm Tavi. I've designed for small makers since 2017, first at an agency and now on my own. I answer my own email."; Text link "See the work" -> /work. Right **Image** `studio-plant.jpg` (tall 4:5). Alt: "A leafy plant by a window in a quiet studio".
2. **Section** (surface, narrow, xl): Heading "How I work"; **Text** 2 paragraphs: "Every project starts with a visit to your workshop, or a long call if you're far away. I want to see how you make things and how people buy them." / "Then I send three rough ideas, not twenty. We pick one together and I refine it. You see work every week, and the price doesn't change on the way."
3. **Section** (background): Heading "Step by step"; **IconList** steps (large numbers): "Visit. A day at your workshop, or a call." / "Sketch. Three rough ideas." / "Refine. Weekly rounds, two at most per stage." / "Hand over. Print-ready files and a short guide."
4. **Section** (dark, photo `desk-light.jpg`, tint strong, medium height, bottom): Heading display "Good packaging should still look right after a year in a kitchen." Alt as above.
5. **Section** (background): **Columns** (one-two): left Heading "Where I've worked" + Text "A few of the people I've made things for."; right **Table** caption "Selected clients": rows [Year, Client, What I made] / [2026, Celadon Pottery, Brand and boxes] / [2025, Dark Hours Tea, Tins and labels] / [2025, Amber Soap Co., Wrap and labels] / [2024, Mill Lane Bakery, Bags and shop sign] / [2023, Fern & Ash, Brand identity].
6. linkedSection `contact-strip`.

### 4. Contact (/contact)
Meta: "Write to Tavi Marsh about a brand or packaging project. Replies within two working days."
1. **Section** (background, xl): **Columns** (equal, xl):
   - Left: Heading h1 "Tell me what you make" eyebrow "Contact"; Text "A few lines are enough: what you make, who buys it and when you'd like to start. I reply within two working days."; **IconList**: "Studio 3, Wapping Wharf Yard, Bristol" (map-pin), "+44 117 555 0138" (phone), "hello@tavimarsh.example" (mail), "Monday to Thursday, 9:30 to 17:00" (clock).
   - Right: **ContactForm**: nameLabel "Your name", emailLabel "Email", messageLabel "Tell me about your project", extra fields: "Phone (optional)" kind tel not required; "Roughly when would you like to start?" kind text not required. Submit "Send message". Success "Thank you. Your message is on its way. I'll reply by email within two working days."
2. **Section** (surface): **Image** `paper-bamboo.jpg`, caption "Visitors are welcome by appointment. The studio is a short walk from the harbour." Alt: as above.

## Photos
All seven photos used: amber-bowl (Home hero), celadon-bowl, dark-bowl, studio-plant, desk-light, notebooks-stack, paper-bamboo. Nothing missing. Note: photos are of bowls (ceramics), so the made-up clients are makers; keep that framing.

## Missing blocks
None. Not available and not needed: a filterable project grid (use Gallery/CardSlider), per-project case study pages (use Posts if wanted later).
