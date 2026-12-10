# Progress

Read "Current" at the start of a session (`npm run next` gives the next
feature). Keep it short: when a feature is finished, move the previous
entry to docs/archive/progress-history.md. Add to "Log" only what a
later session must know; keep the newest 3 entries here.

## Current

- **2026-12-03: F115 built, passed by you 2026-12-04: the Crust home page (stage 9 of 9, the last).** New headline "Build on the page. Own every file.", a real screenshot of the new editor under it, and the editor's new look. **To try:** after it is merged, start "Publish home" (Actions, by hand) and open the home page on your phone and Mac. Accessibility: the home page's own check passes at desktop and phone; the picture has a full description.
- **2026-12-03: F114 built, passed by you 2026-12-04: the phone sheet (stage 8 of 9).** **To try (on your phone, or a narrow window):** open a page in the editor: your page fills the screen with a sheet at the bottom. Type in a field and the page above changes. Use the up and down buttons at the right to make the sheet taller or shorter. Tap Publish (the yellow button): it lists what to fix, each with a Fix button that takes you to the field. Pages lists your pages. Accessibility: tabs work with the arrow keys; Escape folds the sheet; every button and row is 44 px or taller; axe passes at phone size, light and dark.
- **2026-12-03: F113 built, passed by you 2026-12-04: All sites, templates and first run (stage 7 of 9).** Desktop app only. **To try:** open All sites and move down the list with the arrow keys (or rest the pointer on a site): the right side shows that site; Open opens it. Then Templates in the same menu, and Pages → Start from a template inside a site: rest on a template to see it full size, click it to look through its pages. A new site's welcome screen shows 1 Start from, 2 Your site's name, 3 Start editing, with the chosen start large on the right. Accessibility: arrows move through each list, the choice is marked with a bar as well as colour, axe passes light and dark.

## Waiting on the owner

- **Review round (2026-12-10):** 7 built features wait for `reviewed: true`: F100, F101 (left menu, all sites; both since
  replaced by Sidebar studio, which he passed) and F102 to F106 (Milestone 11). One page with a picture of each, what to
  try and Pass / Needs fixing: https://claude.ai/artifact/X3puhYhyddNqW68nRD6CHi (`design/review-2026-12-10.html`, built by
  `design/review-2026-12-10/build.cjs`). Answers are in the page's database, collection `reviews` (doc id = feature id:
  `verdict` `pass`/`fix`, `note`); read them with ArtifactData `list`. Claude records a `pass` as `reviewed: true`; a `fix`
  becomes a rework item only when the owner asks (CLAUDE.md). The older page (C3czUd4fpf5Qz6t2WqAkwZ) is finished.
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
