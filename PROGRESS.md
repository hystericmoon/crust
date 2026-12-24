# Progress

Read "Current" at the start of a session (`npm run next` gives the next
feature). Keep it short: when a feature is finished, move the previous
entry to docs/archive/progress-history.md.

## Current

- **2026-12-24, F143: Settings gets its own page** (step 2 of 8 of the admin redesign, `docs/admin-redesign.md`). Name, what the site is about, language,
  the Google preview, web address, people, templates and the previous site stand on one page; the settings dialog is gone. **To try:** press Settings,
  change "What it's about" and watch the Google preview, then Save. Look at it on the phone too (More, Settings). **Next:** step 3, Design part one
  (F144), after he has tried this one. He passed the menu (F142). F139 still needs one save and publish from him.
- **2026-12-22, his answers:** Gather passed, the store is published, app 0.1.3 is out.
- **2026-12-22, builder audit from a blank site:** 22 findings, all fixed except one design choice. **To try:** delete a section, Undo, reload: it stays. On a phone, open Styles.
- **2026-12-22, template reviews:** fourteen of fifteen passed. Gather is recoloured in Mint and teal. **To try:** the builder's Templates, "Gather". Guided start: option C chosen.
- **2026-12-22, F130: template audit finished.** All fifteen audited; 77 findings, 73 fixed (open: A-02, D-16, BC-12, BC-13). His review page for
  all fifteen: https://claude.ai/artifact/4LAPH3eKfWSBt81QnPRdAn. Every feature in `features.json` is now built.

## Waiting on the owner

Reviews, questions and expiring tokens: HANDOVER.md "Waiting on the owner". Accounts and purchases: BLOCKED.md.

## Known gaps

- Two devices editing the same page at once: the last save wins, with no warning (two tabs in one browser are handled).
- Saving only works from crust-admin.pages.dev; preview links sign in
  but can't save (different Access app). Intended.

Older entries: docs/archive/progress-history.md.
