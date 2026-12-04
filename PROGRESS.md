# Progress

Read "Current" at the start of a session (`npm run next` gives the next
feature). Keep it short: when a feature is finished, move the previous
entry to docs/archive/progress-history.md. Add to "Log" only what a
later session must know; keep the newest 3 entries here.

## Current

- **2026-12-03: F115 built, waiting for your review: the Crust home page (stage 9 of 9, the last).** New headline "Build on the page. Own every file.", a real screenshot of the new editor under it, and the editor's new look. **To try:** after it is merged, start "Publish home" (Actions, by hand) and open the home page on your phone and Mac. Accessibility: the home page's own check passes at desktop and phone; the picture has a full description.
- **2026-12-03: F114 built, waiting for your review: the phone sheet (stage 8 of 9).** **To try (on your phone, or a narrow window):** open a page in the editor: your page fills the screen with a sheet at the bottom. Type in a field and the page above changes. Use the up and down buttons at the right to make the sheet taller or shorter. Tap Publish (the yellow button): it lists what to fix, each with a Fix button that takes you to the field. Pages lists your pages. Accessibility: tabs work with the arrow keys; Escape folds the sheet; every button and row is 44 px or taller; axe passes at phone size, light and dark.
- **2026-12-03: F113 built, waiting for your review: All sites, templates and first run (stage 7 of 9).** Desktop app only. **To try:** open All sites and move down the list with the arrow keys (or rest the pointer on a site): the right side shows that site; Open opens it. Then Templates in the same menu, and Pages → Start from a template inside a site: rest on a template to see it full size, click it to look through its pages. A new site's welcome screen shows 1 Start from, 2 Your site's name, 3 Start editing, with the chosen start large on the right. Accessibility: arrows move through each list, the choice is marked with a bar as well as colour, axe passes light and dark.
- **2026-12-03: F112 built, waiting for your review: Add a section and Publish (stage 6 of 9).** **To try:** in the editor, click a section, go back to the page (the first step of the path), then press Add section: the gallery opens with "Put it: After …" already chosen; pick a kind on the left (say Hero), a picture, then Add section; Undo removes it in one step. Then press the yellow Publish: the sidebar shows this page's checks. Remove a photo's description to see Fix: it opens the photo's settings with the cursor in the description box; "Back to Publish" takes you back. Accessibility: the kinds and "Put it" are radio lists (arrows move); pass and fail are said in words; Fix names what it fixes; axe passes light and dark.
- **2026-12-03: F111 built, waiting for your review: the Style panel (stage 5 of 9).** Your site → Styles. **To try:** open Colours, change Primary: a dot and Reset appear on Colours, and under each colour you see its contrast (ratio, Pass or Fails). Press "Show every element" to see headings, text, buttons and cards with your styles; "Back to the page" returns. Accessibility: the dot is also said as "changed"; Reset keeps keyboard focus; the specimen is in the axe scan (light and dark).
- **2026-12-03: F110 built, waiting for your review: one list for your whole site (stage 4 of 9).** In the editor, open the Your site tab: ten places in one list. **To try:** open Header and menu, change the layout, press Save; open Shared sections and Page designs; use the path at the top to go back. Accessibility: each place has a named path with the current place marked; the three new panels are in the axe scan (light and dark).
- **2026-12-03: F109 built, waiting for your review: settings with a path (stage 3 of 9).** Pick any part of the page: its settings open in the sidebar with a path at the top (page › section › part). **To try:** click the Section step to switch to the section; click the page name or press Escape to go back. Each tab has a one-line hint. Lists (cards, photos, questions) keep their Move up / Move down buttons. Accessibility: the path is a named navigation with the current step marked; axe passes light and dark.
- **2026-12-03: F108 built, waiting for your review: the page drawn in the sidebar (stage 2 of 9).** Open a page: This page shows every section as a box with its parts inside, columns side by side. **To try:** point at a box (its part is outlined in yellow on the page), point at the page (the box lights up), click a box to edit it. Keyboard: click a box, then use the arrows; Alt+Down moves it down. Change something and a blue dot appears on that section. Accessibility: a real keyboard tree with spoken names; axe passes light and dark.
- **2026-12-03: F107 built, waiting for your review: the new look and one sidebar (Milestone 12, stage 1 of 9).** Open any page in the editor on your Mac: everything is in one sidebar on the left and the site fills the rest. Publish is the yellow button at the top. At the bottom: the width switch, undo/redo and **Full-size preview** (hides the sidebar; press the same button, now floating at the bottom-left, to bring it back). Try light and dark with the sun/moon button. Accessibility: axe passes in light and dark, every new button works by keyboard, tabs and buttons are 44 px tall, colours pass the contrast tests. On a phone the editor is unchanged until stage 8.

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
