# Progress

Read "Current" at the start of a session (`npm run next` gives the next
feature). Keep it short: when a feature is finished, move the previous
entry to docs/archive/progress-history.md. Add to "Log" only what a
later session must know; keep the newest 3 entries here.

## Current

- **2026-12-12: F123 built: the four starter templates in "Framed".** Harbour (architects), Signal (events studio), Corner (bakery) and Showcase/Northlight (architectural photographers) are rebuilt in the Direction B you chose: a type-led opening with one tall photo and three facts, projects as one large card and two small, calm light pages, one dark closing band and one full-width "moment". Every photo is new, free to use (CC0 or public domain, from Wikimedia Commons), with no faces, logos or readable text; the Unsplash-origin photos are gone. The Image section can now crop a photo to a shape (tall, portrait, square, wide) and keep a chosen point in view. Fonts changed for two pairs: Bistro headings are Fraunces (bold), Newsroom's body is Inter Tight. **To try:** start a new site from each template (All sites → New site), look at the home page on your Mac and your phone, and change an Image section's Shape. Preview: https://claude.ai/artifact/3PqrEfx487DtetTo8A57pN
- Next: F124.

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
