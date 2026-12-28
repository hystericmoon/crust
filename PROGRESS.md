# Progress

Read "Current" at the start of a session (`npm run next` gives the next
feature). Keep it short: when a feature is finished, move the previous
entry to docs/archive/progress-history.md.

## Current

- **2026-12-28, the home site no longer freezes on devices without a graphics card.** They see a still of the same background; everyone else sees it move as before.
  **To try:** open https://crust.hahostudio.id on your phone and pick a few templates; run PageSpeed again. **Next:** F155.
- **2026-12-28, the three public sites use their own addresses** (crust, crust-store and crust-dl at hahostudio.id), with sharing tags, a sharing picture for the store and
  security headers on all three. Published with his yes and checked live. **To try:** paste a store link in a chat and look at the picture. **Next:** F155.
- **2026-12-25, F152: Photos are a grid beside the chosen photo.** **To try:** open Photos, press a few, look at the tabs. Add two or three photos at once, write what the
  first one shows and press "Save and next"; then the same once on a phone. **Next:** F155, the home page in lime and black, then F153.
- **2026-12-25, his two asks:** "Pause motion" moved from the header to the footer, on every page of the home site; the store is published again as cRust. **Next:** his save and publish for F139.
- **2026-12-24, new home page and its inner pages are live** (PR #196, #197) at https://crust.hahostudio.id (`home/page`, `scripts/home-pages.mjs`). **To try:** open Templates, pick one, then Download. **Next:** his notes. The name is cRust in the whole product; ask him before a new desktop version.
- **2026-12-24, his eight-step list run by Claude first.** All eight pass on a copy of the site (`scripts/e2e/checklist.ts`); two fixes: dark logos in a photo's details in
  dark mode, and a deleted page came back when it was still open on another device. **To try:** the same list on the live editor, ending with one save and publish signed in with Google.
- **2026-12-24, end-to-end test of the whole admin.** Nine test runs in a real browser: web on a computer and a phone, light and dark, keyboard only, the desktop
  app's screens, client mode, trouble cases and one real publish. All pass after eleven fixes (DECISIONS "End-to-end test"). **To try:** the list he got in chat.
  **Next:** F139 (one save and publish from him), then the two client mode settings, one step at a time.
- **2026-12-22, his answers:** Gather passed, the store is published, app 0.1.3 is out.
- **2026-12-22, builder audit from a blank site:** 22 findings, all fixed except one design choice. **To try:** delete a section, Undo, reload: it stays. On a phone, open Styles.
- **2026-12-22, template reviews:** fourteen of fifteen passed. Gather is recoloured in Mint and teal. **To try:** the builder's Templates, "Gather". Guided start: option C chosen.
- **2026-12-22, F130: template audit finished.** All fifteen audited; 77 findings, 73 fixed (open: A-02, D-16, BC-12, BC-13). His review page for
  all fifteen: https://claude.ai/artifact/4LAPH3eKfWSBt81QnPRdAn. Every feature in `features.json` is now built.

## Waiting on the owner

Reviews, questions and expiring tokens: HANDOVER.md "Waiting on the owner". Accounts and purchases: BLOCKED.md.

## Known gaps

- Two devices editing the same page at once: the last save wins, with no warning (two tabs in one browser are handled; a deleted page isn't brought back).
- Saving only works from crust-admin.pages.dev; preview links sign in
  but can't save (different Access app). Intended.

Older entries: docs/archive/progress-history.md.
