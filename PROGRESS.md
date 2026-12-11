# Progress

Read "Current" at the start of a session (`npm run next` gives the next
feature). Keep it short: when a feature is finished, move the previous
entry to docs/archive/progress-history.md. Add to "Log" only what a
later session must know; keep the newest 3 entries here.

## Current

- **2026-12-11: F119 built: Latest posts block.** A new block in Add a section → Content shows your newest posts (title, date and cover photo, 3 by default, up to 6) on any page, with an "All posts" link. It is filled in when the site is published. If the site has no posts yet, the block shows nothing on the live site (no heading over an empty space); in the editor it shows sample posts with a note. **To try:** add Latest posts to the home page, preview, then publish and see your newest posts. Accessibility: one link per post (its title), dates read as dates, headings follow the block's heading; the builder's check passes light and dark.
- **2026-12-10: F118 built: small fixes.** Sign out is now at the bottom of the editor's Your site → Help panel (the editor had no way out on the web). A footer that shows a shared section now counts as a place that section is used, so Shared sections shows "Site footer". **To try:** in the editor open Your site → Help and find Sign out; put a shared section in the footer and see it listed under that section's uses. Accessibility: the builder's check passes light and dark.
- **2026-12-10: F117 built: settings are reached one way everywhere (your option C).** Layout, Styles and Settings in the site menu (computer sidebar, editor rail, phone bottom bar) now open the editor with "Your site" in the sidebar at Header and menu, Styles or Site settings. The separate Site settings screen with its own list of groups is gone. Old links to it still land in the right place. **To try:** in the menu, click Styles, then Settings, then Layout: each opens the same sidebar at a different row. Accessibility: the focus lands on the opened panel's heading; the builder's accessibility check passes light and dark.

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
