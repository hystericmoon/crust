# Launch template: content plan (F128)

> First draft, kept for history. The template has changed since: `scripts/starter-templates/launch.ts` is what is published.

Blocks used: Section, Heading, Text, Button, Columns, Grid, Icon, IconList, Stats, Tabs, Pricing, Table, Accordion, Quote, LogoRow, Image, Slideshow, Video, ContactForm, LinkedSection; blog designs for the Changelog.

## The made-up product

**Tally**, a budgeting app for freelancers, made by Ines Alvarado and Tom Whitcombe in Lisbon (two people, since 2025). Voice: calm, specific, a bit dry. Says what it does, shows the price, admits what it doesn't do. Short sentences.

## Pages

Home `/`, Features `/features`, Pricing `/pricing`, Changelog `/changelog` (the blog page; 3 sample entries), Contact `/contact`.

Menu: Features, Pricing, Changelog, Contact. Header button: "Get Tally" -> /pricing. Top bar: "Version 2.4 is out: invoices now sync overnight." -> /changelog.
Footer (LinkedSection "site-footer"): heading "Tally"; text "Budgeting for people who invoice."; links Features, Pricing, Changelog, Contact; "hello@tally.example"; "Made in Lisbon by two people."; copyright "© {year} {name}".

## Home

1. **Section** (photo background, full height, strong tint). Photo: launch/horizon-glow.jpg, alt "A glowing horizon above a dark landscape at dusk."
   - Heading h1 (eyebrow "For freelancers"): "Know what you can spend this month"
   - Text: "Tally reads your invoices and bank feed, sets tax aside, and shows one number: what's yours to spend."
   - Buttons: "Start free for 30 days" (primary) -> /pricing; "See features" (secondary) -> /features
2. **Section** (background, wide). Needs photo: app screenshot of the main screen, 16:9, alt "The Tally home screen showing 'Yours to spend: 1,840 euros' above a list of upcoming invoices." (Real product UI preferred over stock; sample uses launch/team-space.jpg until a screenshot exists, alt "Two people at a shared desk reviewing a screen.") **Image**.
3. **Section** (surface). **Columns** x3: Icon + Heading h3 + Text:
   - icon "wallet": "One number" / "Income, tax and bills, boiled down to what's left."
   - icon "refresh-cw": "Bank sync" / "Connects to 2,400 banks in 31 countries. Read-only."
   - icon "lock": "Yours alone" / "Encrypted on your device. We can't read your data, and we don't sell it."
4. **Section** (background). **Stats**: "12,000" freelancers use Tally; "4.8" average rating (3,100 reviews); "11 min" a month to stay on top; "0" ads, ever.
5. **Section** (surface). **Tabs** (pills) "How it works": "Connect" "Link your bank and invoicing tool. It takes about two minutes." / "Set aside" "Tally holds back tax and an emergency pot as money arrives." / "Spend" "Check one screen. If the number is green, spend it."
6. **Section** (background). **Quote**: "I used to dread January. Now I open Tally and my tax is already sitting there." Name "Priya Nair", role "Illustrator, Leeds". 
7. **Section** (background, centre). **LogoRow** heading "Featured in" (mark false): needs sample logos; none exist: use text-only fallback or omit; see Gaps.
8. LinkedSection "download-strip": Section (primary, photo launch/city-lights.jpg, tint strong) heading "Try Tally free for 30 days" text "No card needed." Button "Get Tally" -> /pricing.

## Features

1. **Section**. Heading h1 (eyebrow "Features"): "Everything Tally does, and what it doesn't". Text: "Built for people who send invoices. Not for companies with a finance team."
2. **Section** x3 alternating **Columns** (image/text):
   - Heading h2 "Tax, set aside" / Text "Every payment you receive is split: tax, savings, yours. You choose the percentages. Tally remembers." / Image launch/city-lights.jpg alt "City lights seen from above at night."
   - Image launch/optic-transceiver.jpg alt "A close view of a network cable connector with glowing lights." / Heading h2 "Bank sync" / Text "Read-only access through your bank's own login. We never see your password."
   - Heading h2 "Invoices that chase themselves" / Text "Send an invoice, and Tally nudges late payers on day 7 and day 14. Politely." / Image needs photo or screenshot (invoice list) alt "A list of invoices marked paid, due and late."
3. **Section** (surface). Heading "And the small things" **Grid** 3 columns (no photos): "Multi-currency" "Invoice in euros, pounds or dollars. See it all in one." / "Receipts" "Snap a photo. Tally files it with the right payment." / "Export" "One click to CSV or PDF for your accountant." / "Dark mode" "Easy on the eyes at midnight." / "Offline" "Works on a plane. Syncs when you land." / "Shared view" "Let your partner or accountant look, not edit."
4. **Section**. Heading "What Tally doesn't do" **IconList** (icon "minus"): "Payroll or staff", "Company accounts", "Investing advice", "Crypto".
5. **Section**. Heading "Questions" **Accordion**: "Is my bank login safe?" "Yes. We use your bank's own sign-in, read-only. We can't move money." / "Which countries?" "31 so far, across Europe, the US and Canada." / "Can I leave?" "Any time. Export everything first." / "Is there an Android app?" "Yes, since version 2.0."
6. LinkedSection "download-strip".

## Pricing

1. **Section**. Heading h1 (eyebrow "Pricing"): "One price, no surprises". Text: "All plans start with 30 days free. Cancel in two taps."
2. **Section** (surface). **Pricing** (highlight 2, badge "Most chosen"):
   - "Solo": €6 per month, "For one person with a simple income." features: 1 bank connection / Tax set-aside / 20 invoices a month / Email support. Button "Start Solo" -> /contact
   - "Studio": €12 per month, "For freelancers with several clients." features: 5 bank connections / Unlimited invoices / Chasing reminders / Multi-currency / Priority email. Button "Start Studio" -> /contact
   - "Duo": €18 per month, "Two people, one household." features: Everything in Studio / Two logins / Shared view. Button "Start Duo" -> /contact
   Annual: "Pay yearly and get two months free." (Text, centred)
3. **Section**. **Table** "Compare plans": rows [""," Solo","Studio","Duo"], ["Bank connections","1","5","5"], ["Invoices a month","20","Unlimited","Unlimited"], ["Reminders","No","Yes","Yes"], ["Logins","1","1","2"]. look stripes.
4. **Section** (surface). **Accordion**: "Do I need a card to start?" "No." / "What happens after 30 days?" "You pick a plan or your account pauses. Nothing is deleted." / "Student or non-profit discount?" "Half price. Write to us." / "VAT?" "Prices include VAT where it applies."
5. LinkedSection "download-strip".

## Changelog

Blog page design (BlogTitle "Changelog", BlogIntro "What changed in Tally, newest first.", PostList look list/featured, date, summary). Posts:
1. `v2-4-overnight-sync` "2.4: invoices sync overnight", 2026-12-03. Text: "Tally now pulls invoice updates while you sleep. Open the app and everything is current." then **IconList** (icon "check") "New: overnight sync", "Better: tax estimate for Portugal and Spain", "Fixed: late-payer reminders sent twice". Cover launch/server-aisle.jpg, alt "A long aisle of server racks with blue lights."
2. `v2-3-shared-view` "2.3: let your accountant look", 2026-10-14. "Share a read-only view with one link. You can switch it off any time." Cover launch/team-space.jpg, alt "Two people at a shared desk reviewing a screen."
3. `v2-2-multi-currency` "2.2: euros, pounds and dollars", 2026-08-19. "Invoice in any of three currencies. Tally converts at the day's rate and tells you which rate it used." Cover: needs photo (cables, pending Wikimedia "EthernetSwitch2"), alt "Blue network cables plugged into a switch."

## Contact

Section: Columns: left h1 "Talk to a person" (eyebrow "Contact"), Text "Two of us read every message. Replies within one working day.", IconList "hello@tally.example" (mail), "Rua do Alecrim 12, Lisbon" (map-pin). Right **ContactForm** (name, email, extra field "Which plan are you looking at?" text optional, message "What can we help with?", button "Send", success "Thank you. We'll reply within one working day.").

## Gaps

- No screenshot/device-frame block; use Image (needs real product screenshots, not stock).
- No store badges (App Store/Google Play) or download button type; use Button.
- No changelog/release-notes block with version tags; faked via posts + IconList.
- No LogoRow assets for "featured in" (made-up names would look like real brands); omit unless logos exist.
- No monthly/yearly toggle on Pricing; yearly is stated in text.
- Photos: launch/ has city-lights, horizon-glow, optic-transceiver, server-aisle, team-space; still need app screenshots and one cables photo (pending).
