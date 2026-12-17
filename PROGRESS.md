# Progress

Read "Current" at the start of a session (`npm run next` gives the next
feature). Keep it short: when a feature is finished, move the previous
entry to docs/archive/progress-history.md. Add to "Log" only what a
later session must know; keep the newest 3 entries here.

## Current

- **2026-12-17, F127: new Community template.** A ninth free template, for charities, clubs, schools and places of worship ("Little Orchard", a made-up community garden and food share in Bristol): Home, Our work, Get involved (a join-in form and a map) and a News blog. Same "Framed" style, on the Playground · Sunny look (warm cream, rounded friendly type, violet accent). Three CC0/public-domain photos (a community larder cupboard, bowls of vegetables at a market, a seedling in a pot); no faces. The Donate buttons link to an outside donation page you set, because Crust doesn't take payments. **To try:** All sites -> New site -> Community; look at Home and Get involved on your Mac and phone.
- Next: F129 Writer (ready in a helper's worktree, branch `worktree-agent-ab927e8de8445c780`, commit a9e0715), then the F130 audit.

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
