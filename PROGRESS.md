# Progress

Read "Current" at the start of a session (`npm run next` gives the next
feature). Keep it short: when a feature is finished, move the previous
entry to docs/archive/progress-history.md. Add to "Log" only what a
later session must know; keep the newest 3 entries here.

## Current

- **2026-12-03: F111 built, waiting for your review: the Style panel (stage 5 of 9).** Your site → Styles. **To try:** open Colours, change Primary: a dot and Reset appear on Colours, and under each colour you see its contrast (ratio, Pass or Fails). Press "Show every element" to see headings, text, buttons and cards with your styles; "Back to the page" returns. Accessibility: the dot is also said as "changed"; Reset keeps keyboard focus; the specimen is in the axe scan (light and dark).
- **2026-12-03: F110 built, waiting for your review: one list for your whole site (stage 4 of 9).** In the editor, open the Your site tab: ten places in one list. **To try:** open Header and menu, change the layout, press Save; open Shared sections and Page designs; use the path at the top to go back. Accessibility: each place has a named path with the current place marked; the three new panels are in the axe scan (light and dark).
- **2026-12-03: F109 built, waiting for your review: settings with a path (stage 3 of 9).** Pick any part of the page: its settings open in the sidebar with a path at the top (page › section › part). **To try:** click the Section step to switch to the section; click the page name or press Escape to go back. Each tab has a one-line hint. Lists (cards, photos, questions) keep their Move up / Move down buttons. Accessibility: the path is a named navigation with the current step marked; axe passes light and dark.
- **2026-12-03: F108 built, waiting for your review: the page drawn in the sidebar (stage 2 of 9).** Open a page: This page shows every section as a box with its parts inside, columns side by side. **To try:** point at a box (its part is outlined in yellow on the page), point at the page (the box lights up), click a box to edit it. Keyboard: click a box, then use the arrows; Alt+Down moves it down. Change something and a blue dot appears on that section. Accessibility: a real keyboard tree with spoken names; axe passes light and dark.
- **2026-12-03: F107 built, waiting for your review: the new look and one sidebar (Milestone 12, stage 1 of 9).** Open any page in the editor on your Mac: everything is in one sidebar on the left and the site fills the rest. Publish is the yellow button at the top. At the bottom: the width switch, undo/redo and **Full-size preview** (hides the sidebar; press the same button, now floating at the bottom-left, to bring it back). Try light and dark with the sun/moon button. Accessibility: axe passes in light and dark, every new button works by keyboard, tabs and buttons are 44 px tall, colours pass the contrast tests. On a phone the editor is unchanged until stage 8.
- **2026-12-03: F106 built, waiting for your review: the showcase site.** A finished demo site made with Crust, **Stillwater** (a made-up walking-holiday company), with 17 Shopify Burst photos as you asked. It uses the Matte look and every Showpieces section. Each photo is credited by name on a Photos page; the photos are downloaded only when the site is published, so they are not in the public code or in any template. It goes live at https://crust-showcase.pages.dev when the "Publish showcase" step runs (by hand, like the home page). **To try:** open the link on your phone and Mac, scroll slowly, then turn on Reduce motion and look again. Accessibility: the same checks as the home page (axe, headings, photo descriptions). Proposal: link it from the Crust home page.

- **2026-12-03: F105 built, waiting for your review: the Showcase template.** Templates now has a fourth starting point, **Showcase**, for a made-up architectural photographer, Northlight. Matte look (Oat), Motion Lively. The home page opens on a full-screen photo with the menu on it, then giant moving words, a photo that opens as you scroll, a sideways gallery of six projects, a pinned photo with the four steps of a shoot, then cards, a quote and the journal. Pages: Home, Work, Studio, Contact, Journal (2 posts). **To try:** start a new site from Showcase, open Preview and scroll slowly; on your phone, also turn on Reduce motion and look again. Photos are free (CC0) architecture shots the other templates already use; every sample word and photo is marked to replace. Accessibility: the full template check passes (contrast, headings, photo descriptions, axe at three widths, speed score). Next: F106 showcase site with Shopify Burst photos.

- **2026-12-03: F104 built, waiting for your review: sideways gallery and pinned story.** Add section → Showpieces has two new sections. **Sideways gallery**: 3 to 12 photos; while you scroll down, the section holds still and the row slides left one photo at a time, then the page carries on. **Pinned story**: one photo fills the screen and stays while 2 to 6 short steps (a title and a sentence or two) rise over it on cards; on wide screens the cards sit left or right. **To try:** turn Motion on (Lively shows it best), add both from Add section, publish or preview, and scroll slowly on your phone; then turn on Reduce motion in your phone's settings and look again: the gallery becomes a photo grid and the story a photo with the steps under it. Drawings: https://claude.ai/artifact/G63KPfRZa9h8YnGn5qurVU . Accessibility: nothing moves on its own (only with your scroll), so no pause buttons; keyboard users move both with Space, Page Down or the arrow keys, and neither adds an extra Tab stop; the story's words sit on solid cards in your site's own colours, so they never depend on the photo for contrast; every photo needs a description (publishing stops without one). Next: F105 flagship template (Opus, you allowed it).

- **2026-12-02: F103 built, waiting for your review: hero and reveal blocks.** Add section has a new group, **Showpieces**, with four ready-made sections: **Full-screen hero** (a photo fills the screen, your header sits on it), **Full-screen video hero** (paste a short silent .mp4; the photo shows first), **Image reveal** (a big photo that opens from a framed card to full size as you scroll) and **Moving words** (one giant line that slides sideways as you scroll). The block list has the same two new blocks under Showpieces. Everything moves only while the visitor scrolls, and only when Settings → Styles → Motion is Subtle or Lively. **To try:** turn Motion on (Lively shows it best), add the four Showpieces to a page, publish or preview, and scroll slowly on your phone; then turn on Reduce motion in your phone's settings (iPhone: Accessibility → Motion) and look again: the same page, still, with the words on two or three lines. Drawings: https://claude.ai/artifact/2ah2Gng9H9nUER92N36NMx . Accessibility: no pause buttons needed because nothing moves by itself; the moving words are read once by screen readers; the reveal's photo keeps its description (publishing stops without one); the hero's title is the page's one H1. Next: F104 sideways gallery and pinned story.

- **2026-11-26 (night): F102 built, waiting for your review: the Matte look.** Settings → Styles now has a 13th look, **Matte**, with three colours: **Oat** (warm grey), **Lichen** (dusty green) and **Slate** (charcoal). Tight medium-weight headlines, pill buttons, muted paper colours. **To try:** pick Matte in Styles, then look at a page with an Image overlay on a photo: the words sit on a dark fade (strong at the bottom, light at the top). Drawings: https://claude.ai/artifact/SbLi5p1HKEUjVGeZNtZQTy . Accessibility: every colour pair is 5:1 or better; the fade only adds darkness, so text on photos keeps AA. Other looks and your existing sites do not change. Next: F103 hero and reveal blocks.
- **2026-11-26 (night): you chose the 2030 look, direction C.** Plan in `docs/milestone-11.md` (Matte look, hero and reveal blocks, sideways gallery and pinned story, a flagship template, a showcase site). Nothing is built yet: say "add them" and I start with the Matte look. Photos for the showcase need your Pexels or Pixabay key, or photo links you pick.
- **2026-11-26 (night): the audit list is finished.** A template that can't be used no longer shows as a card in Templates, and the preview's "fields marked in red" message now reads correctly even when nothing is red. The phone first-run cards stay as they are. Still waiting for your review: F100 and F101 (the left menus).
- **2026-11-26: your three audit picks are built (A310 B, A205 A, A207 A), waiting for your check.** (1) The home page's browser tab now reads "Home | Crust demo", like the other pages. (2) On a phone, Quick edit shows **View this page** after you press Save; it opens the page in Preview. (3) Desktop app: "Open Cloudflare token page" now opens Cloudflare with the name and the permission already chosen; the dialog lists two steps instead of four. **To try:** Quick edit on a phone, change a word, Save, tap View this page; in the app, Publish, Cloudflare, Open token page (check that the permission "Cloudflare Pages · Edit" is already ticked). Accessibility: the link is a real link with a 44 px target; the saved message is announced as before. Still yours: A005, A100, A106 (A205/A207/A310 are done).

## Waiting on the owner

- **Review round:** 7 built features still wait for `reviewed: true` (F055, F062, F063, F071, F075, F078, F080); 20 are passed (the owner's word: follow the impeccable skill). One
  page, in sittings, with what to try and Pass / Needs fixing:
  https://claude.ai/artifact/C3czUd4fpf5Qz6t2WqAkwZ
  (`design/review-2026-11-03.html`). Answers are stored in the page's
  database, collection `reviews` (doc id = feature id: `verdict`
  `pass`/`fix`, `note`); read them with ArtifactData `list`. Claude records the
  owner's `pass` as `reviewed: true`; a `fix` becomes a rework item only
  when the owner asks (CLAUDE.md).
- **Accounts and decisions:** BLOCKED.md.
- **Reminder:** the Cloudflare API token expires on the date the owner set
  (recommended 2027-01-26), and the GitHub token (crust-admin-save) after
  90 days, around 2027-01-27. Both fail with a clear error; make a new one
  and replace the secret.

## Known gaps

- A header menu or footer you've edited isn't updated when a page is
  renamed or deleted (the redirect still takes visitors there; a deleted
  page's link shows "Page not found"). Untouched menus follow the pages.
- Saving only works from crust-admin.pages.dev; preview links sign in
  but can't save (different Access app). Intended.


## Log

- 2026-11-03 (Jakarta) — CI on PR #65 went red after F081: the desktop
  app's link step died with "Bus error" (runner disk full with the new
  AVIF/WebP encoders). ci.yml now removes unused preinstalled toolkits
  (~25 GB) first. F082 built on the same branch.

- 2026-11-03 (Jakarta) — F081 built on `ccr-d50f7e80-weuq18`. The AVIF
  encoder took ~5 s a photo in `cargo run` builds (Rust compiles its
  generic code inside crust-publish); crust-publish is now optimised in
  dev builds too (~0.4 s). Photo copies are cached between publishes.

- 2026-11-02 (evening, Jakarta) — F079 built on `ccr-d50f7e80-weuq18`
  after F078 merged (PR #64). axe on the sample pages caught the slide
  link and Directions link using the card link colour on Dark sections;
  they now use the section's accent colour, like text links.

Older entries: docs/archive/progress-history.md.
