# Handover history

Notes moved out of HANDOVER.md on 2026-11-03 so a new session reads less
(owner's go-ahead, option B of https://claude.ai/artifact/XYA5nqaqQCfjb9oM6VuMq9).
Nothing here is needed to start a feature; look things up when a feature
touches an older area ("How it fits" notes per feature, newest first).

## Archived 2026-12-25 (F152 done)

- **From F151, use these for Photos:** `apps/admin/src/browse/` has the list beside one chosen thing: `useBrowse` (what is chosen, one at a time below 1024px, Back),
  `parts.tsx` (`Beside`, `Row`, `Detail`, `Tag`, `Problem`, `Said`, menu items) and `testing.ts` (choose a row, open its menu). Also new in boardui: input, textarea,
  search field, segmented control. Delete questions: `ConfirmDelete` in `pages/PageActions.tsx`. `pages-panel.css` is only there for Photos (`.pp-sample`, `.pp-tag`): delete it with F152.
  In e2e scripts, `pick` and `more` in `steps.ts`. An edit button's name must start with the words on it ("Edit page: Home"), or check:builder fails.

## Archived 2026-12-25 (owner dropped the ISI side work: do not bring it up again unless he does)

### Side work: ISI (not Crust)

Repo `hystericmoon/isi`, live at isi-indonesia.vercel.app. Editing at /keystatic is switched on; next, he signs in and saves
a small Team bio edit, and Claude checks that the commit reached main and Vercel rebuilt. After that, the contact-form email
(docs/contact-form.md there: Resend, Turnstile, Wix DNS, Vercel env).

## Archived 2026-12-25 (F151 finished; both asks below are answered: prototype approved, logo A4 picked)

- **Built for F150:** `#/` is the dashboard, Pages is `#/pages`, tests and e2e scripts follow (`dashboard/dashboard.test.tsx` is new). BoardUI parts are in
  `apps/admin/src/boardui` (README there); `BoardScreen` puts their stylesheet on the page only while such a screen is open, so it never reaches the canvas.
  Menu, top bar and every old screen are in black and lime through `--app-*` (app-theme.css: `--app-pri` main button, `--app-sun` lime for where you are,
  `--app-acc` olive for links and focus on white). Inter comes from @fontsource-variable/inter (fonts.ts; licence in public/). Frame icons are Remix, the
  current menu item filled; the Quarters mark is in the menu's head. Phone: figures two by two, changes as a list. Looked at in light, dark and phone.
- **New look and dashboard (his words, 2026-12-25):** after signing in, show a dashboard with a summary of the website first, and use BoardUI's own components (buttons, every
  component). Working prototype: https://claude.ai/artifact/NMu6LHGojRbCu1nm5BaLUi (source `design/dashboard-boardui-2026-12-25`). BoardUI's free repo is MIT; it brings
  Tailwind 4, React Aria, Remix icons. Its greys and button blue miss WCAG AA; `app.css.txt` has the token fix (axe clean, light and dark). All six menu screens are in it (he asked for Photos, Design and Settings too). Pages and Posts use the list beside a
  large preview (option B of https://claude.ai/artifact/54xGDTrR2zo5HcwkEfvxLB). **Waiting for his go on the prototype**, then add the items and build: shell and dashboard first, then the rest.
- **Brand identity (he asked, 2026-12-25):** three logo directions, https://claude.ai/artifact/FPvQ7QGcj1mhfCSaxTHDa8 (source `design/brand-directions-2026-12-25`):
  A the crimp (Claude's pick), B the layers, C the blocks. **Waiting for A, B or C.** Then the full kit and the change everywhere. The admin's accent comes from it. No trademark search done.

## Archived 2026-12-24 (F146 finished)

   - **Admin redesign:** he chose A, "clear rooms", and approved the eight steps (2026-12-24): F142 to F149, plan in `docs/admin-redesign.md`,
     drawn on https://claude.ai/artifact/QacXLBECMEUHf8jd9hA33e. F142 to F145 passed; F146 (the editor is for one page) is built. **He tries each
     step before the next starts**; then F147, Publish in one place. Code: `apps/admin/src/design/` (`DesignScreen.tsx`, `reused.tsx` the
     special pages and shared sections, `drawings.ts` what the preview draws), addresses in `app-frame/SiteNav.tsx`. DECISIONS "F145".
     F146: Back and which screens stand alone are in `app-frame/came-from.tsx`, Help in `app-frame/EditorHelp.tsx`. DECISIONS "F146".
     For F147: the editor has a Publish tab (`rail.tsx`), and Pages has its own Publish panel.

## Archived 2026-12-24 (F145 finished)

   - **Admin redesign:** he chose A, "clear rooms", and approved the eight steps (2026-12-24): F142 to F149, plan in `docs/admin-redesign.md`,
     drawn on https://claude.ai/artifact/QacXLBECMEUHf8jd9hA33e. F142 (menu) and F143 (Settings) passed; F144 (Design, part one) is built, with
     Esc on the phone menu (A-02). **He tries each step before the next starts**; then F145, Design part two. Code: `apps/admin/src/design/`
     (`DesignScreen.tsx`, `Preview.tsx`; test helper `harness.test-helper.tsx`), `settings/StyleControls.tsx`; addresses in
     `app-frame/SiteNav.tsx` (`designScreenHref`, `legacySettingsHash`). DECISIONS "F144".
     For F145: a theme pack lost its page preview in F143; decide where theme packs live.

## Archived 2026-12-24 (F144 finished)

   - **Admin redesign:** he chose A, "clear rooms", and approved the eight steps (2026-12-24): F142 to F149, plan in `docs/admin-redesign.md`,
     drawn on https://claude.ai/artifact/QacXLBECMEUHf8jd9hA33e. F142 (the menu) passed; F143 (Settings) is built. **He tries each step
     before the next starts**; then F144, Design part one. Code: `settings/SettingsScreen.tsx`, `settings-screen.css`; old addresses in
     `app-frame/SiteNav.tsx` (`legacySettingsHash`). Both steps are live (PR #186).
     Two open choices are drawn for him before F144: how the Design list is grouped, and Esc on the phone menu (A-02):
     https://claude.ai/artifact/Wv1jJsijACYe7C6BwsH8Mw. DECISIONS "F143".

## Archived 2026-12-23 (F141 finished)

### Now: F139 if unblocked, otherwise F141 (owner, 2026-12-22)

1. **F139** Google sign-in waits for his setup (BLOCKED.md). If still blocked, go on with **F141** client mode
   (https://claude.ai/artifact/ANAvt2ADVfaW6eJRuogAc1): options drawn 2026-12-23,
   https://claude.ai/artifact/UQvNid8UwrD9uzxfKD66ZW (`design/f141-client-mode-2026-12-23.html`), recommended A1. **Wait for his pick.**
2. **Waiting for his review:** F136 guided start, F137 sample words, F138 one Undo, F140 version history (DECISIONS by id; code in
   `apps/admin/src/first-run/`, `page-first/`, `undo/`, `history/` and `server/history.ts`).
3. **Desktop app:** 0.1.3 is out. F136, F137, F138 and F140 come with the next version: ask him before releasing it.
- **The live store:** ask him before publishing again.
- **F130 audit, still open:** A-02, D-16, BC-12, BC-13 (DECISIONS "F130 second pass" and "F130, Bistro and Counsel").

## Archived 2026-12-23 (F138 finished)

### Now: F140 (or F139 if unblocked), then F141 (owner, 2026-12-22)

1. **F139** Google sign-in waits for his setup (BLOCKED.md). If still blocked, build **F140** version history, then **F141** client mode:
   https://claude.ai/artifact/ANAvt2ADVfaW6eJRuogAc1. F140's options are drawn and wait for his pick: https://claude.ai/artifact/8hUyLB34cTLuxz9z8fT6Un
   (`design/f140-version-history-2026-12-23.html`; recommended "A1": list with then and now side by side, one entry per sitting). F141 needs its own snapshot first.
2. **Waiting for his review:** F136 guided start, F137 sample words, F138 one Undo (DECISIONS by id; code in `apps/admin/src/first-run/`, `page-first/`, `undo/`).

## Archived 2026-12-23 (F137 finished, app 0.1.3 out)

### Now: F138, then F139 to F141 (owner, 2026-12-22)

He passed Gather and said yes to all (DECISIONS "Owner's answers: publish, release, three features").

1. **Desktop app 0.1.3 (approved):** first look at https://crust-downloads.pages.dev. **If it shows 0.1.3, it is out:** tell him, and delete this item.
   If not, run 51171582886 (5th try, a Mac was found at 23:29 UTC) failed: start "Desktop installers" from `main` with platforms `all`,
   downloads `true`, commit = the full id of `229a638`. It now builds on an Intel Mac (not tried yet). That commit is what he approved;
   `main` also holds F136 and F137, which he has not approved for release. A later version needs a new yes.
2. **F136 Guided start** is built, waiting for his review (DECISIONS "F136 guided start"; `apps/admin/src/first-run/`, `page-first/`). It ships with the app version after 0.1.3: ask him before releasing.
3. **F137** sample words (1A) is built, waiting for his review (DECISIONS "F137"). Next is **F138** one Undo (2A): https://claude.ai/artifact/XbbzAiXRsqKyso1Ef8cfYE.
4. **F139** Google sign-in (waits for his setup, BLOCKED.md), **F140** version history, **F141** client mode: https://claude.ai/artifact/ANAvt2ADVfaW6eJRuogAc1.
   F140 and F141 need a design snapshot first. If F139 is still blocked, build F140.

## Archived 2026-12-22 (F133 checkpoint, finished)

### Checkpoint: F133 Academy (2026-12-21, owner paused to clear)

Done: model check (Opus), no review answers yet, colour snapshot
`design/academy-colour-2026-12-21.html` (https://claude.ai/artifact/7kDMPS2roes3iBeWJpNp8A).
**Owner chose C** (recommendation was A): Werkstatt look's default variation is
**Blackboard** (bg #110F0D, text #E3DDD3, primary yellow #F4C929, primary text
#14110E; pick surface/muted that pass AA), then **Putty** (bg #D2C9B9, ink #14110E,
ink buttons with #F6F1E9 labels; paper-2 #C6BBA8, paper-3 #E2DCCF, muted #4B433E) and
**Blue field** (bg #2351DE, text #EEE7D9, primary putty with ink label). Template
base = Blackboard; at most two bands a page in Putty / Blue field (e.g. Apply band).
Nothing built yet: the Sonnet helper was stopped while searching photos (no files changed).

Left (one Sonnet helper; brief it like F132, `git show --stat 2fff656` lists every file to mirror):
- [ ] Fonts Jost (headings) + Karla (body), OFL, added like League Gothic; font pair `werkstatt`.
- [ ] Look `werkstatt` in `style-library.ts` (+ test): square buttons, radius 0, 700 headings, underline links, flat cards.
- [ ] `scripts/starter-templates/academy.ts`: "Kiln Lane School of Making" (woodwork, letterpress, ceramics; ten-week courses, weekend tasters, one-year bench programme; class of 8, e.g. £480). Pages: Home, Courses, Tutors, Dates, Fees and funding, Apply (form), Visit; 5 News posts. Hallmark anatomy "join".
- [ ] 8–10 CC0/PD black-and-white workshop photos (`source.py`), no faces/logos/text, avoid hands; ASSET_LICENSES.md.
- [ ] Register (starter.ts, photo-sets.ts, tests, store/list.json, store.test.ts), `build:starters`, `store:pictures`; sloplint; DECISIONS "F133" (owner chose C; per-card primary colours → Proposals).
- [ ] done_check + verify, then crust-finish. PR #168 carries the `hold` label: remove it at finish.

## Archived 2026-12-22 (documents tidied at the owner's request)

The sections as they stood; what still matters was rewritten shorter in HANDOVER.md.

### Resumed 2026-12-11: applying the saved patches one PR at a time

- F118–F129 and the button-gap fix merged (PRs #152–#165). Old helper worktrees under `.claude/worktrees/` can be removed.
- **Five Hallmark templates (owner, 2026-12-17):** "Create another 5 templates. A full multi-page template, but create it with https://github.com/nutlope/hallmark. I want a really complex template." Hallmark is in `.claude/skills/hallmark/` (MIT, SOURCE.md); F131–F135 are in features.json (owner asked; DECISIONS). One per PR, **one Sonnet helper at a time**, Opus reviews. Each: 6–8 pages, 4–6 posts, rich sections, one Hallmark theme mapped to a Style library look, sloplint on the rendered pages (engine-CSS findings are waived in DECISIONS "F131"); project rules win (CC0/public-domain photos only, WCAG 2.2 AA, existing Crust sections only, new ones → Proposals). Register a template like Stay did: `starter.ts`, `photo-sets.ts`, `starter-template.test.ts`, `store/list.json`, `store.test.ts`, then `build:starters` and `store:pictures`.
- **F132 Gather done (2026-12-18):** "Folio Fair" small-press fair, 7 pages + 5 posts, new look Paste-up · Kraft (owner chose A: kraft + black buttons; yellow lives in Black wall) and new font League Gothic. Opus review fixes: header/footer button focus ring now uses `--cr-sec-ink` in `styles.css` (was the button label colour, white on white, in every template); ticket button labels. Screenshot tip: scroll-driven photo fades leave photos blank in full-page screenshots; shoot with `reducedMotion: 'reduce'`. To rebuild one demo with new CSS: `npx tsx scripts/store/demos-build.ts <empty dir>` (store:pictures alone does not).
- **Next: F133 Academy** (see DECISIONS "Five Hallmark templates" for its theme), then F134 Bistro, F135 Counsel, then **F130 audit of all fifteen** with the Design plugin (skills accessibility-review, design-critique, ux-copy; also `crust-audit`). Audit notes so far: Latest posts "All posts" link colour and the block sits inset from the page edge (Writer's Home); Writer's primary button has no fill; Latest posts sits inset on Gather's Home too.
- F124 applied from its patch (conflicts merged, logo photos removed, opening moved onto `k.framedHero`, About photo portrait). Owner to answer: is the Japanese print with poem text (paper-bamboo.jpg) OK?
- Saved in `docs/archive/pending-patches/`: `WIP-F128.patch` (F125's was applied) (unfinished helper work; apply with `git apply --binary` on main, then finish).
- **Photos:** Wikimedia downloads work again with `source.py` (it asks for a standard 1920px thumbnail; other widths got 429). Rule: CC0/public domain only, no Unsplash-origin, no faces, logos, readable text. Still Unsplash-origin, outside F123: the layout library samples (`apps/admin/public/layout-photos/sample-*.jpg`, `packages/blocks/src/layout-photos.ts`) and the dev sample site in `content/media/`: propose a cleanup item to the owner. Corner's latte-pour.jpg shows a hand holding the cup (no face): ask the owner if hands are OK.
- Owner: **one helper at a time**; Opus plans/reviews, Sonnet builds (2026-12-11). Weekly usage limit was hit once on 2026-12-10.
- A resumed container can lose system packages: if `scripts/init.sh` fails on `gdk-3.0`, install the apt list from `.github/workflows/ci.yml` (line 36).
- Lessons: run `npm run build` before `check:builder` (it tests the built app; a stale build passed F117 locally but CI failed). A `node_modules` symlink to main breaks tsx JSX in worktrees: use a directory of per-entry symlinks. The pre-push verify times out tests if helpers are building at the same time.

### Now: Milestone 12, Sidebar studio (owner, 2026-12-03)

F107 to F115 (`docs/milestone-12.md`) are **built, tested and merged to main** (PRs for F107 to F115, 2026-12-03/04), one PR each; **he passed all nine
on 2026-12-04** (`reviewed: true`). He chose Sidebar studio and asked for it "from end to end without asking me". Nothing is open or half done.
- Stages: F107 new look + one sidebar, F108 page drawn in the sidebar, F109 settings with a path, F110 one list for the whole site,
  F111 Style panel, F112 Add a section + Publish tab, F113 All sites/templates/first run split, F114 phone sheet, F115 Crust home page.
- Code: `apps/admin/src/app-frame/` (rail, sidebar), `page-drawing/`, `publish-sidebar/`, `phone-sheet/`, `sites/`; DECISIONS has one entry per feature.
- **F114 review fix:** CI's axe check failed on the phone sheet's Publish tab (scrollable region with nothing focusable); the panel now has
  `tabIndex={0}` (PhoneSheet.tsx) and a test.
- **F115 is content only:** the new home page goes live only when he (or Claude, with his OK) starts Actions -> **Publish home**.
- Review done: "Pass all nine stages" (2026-12-04). Summary page for him: https://claude.ai/artifact/NTbHiz4szmnQaA1B4gYue2 (stages 1 to 9, screenshots).
- **Review page for F100 to F106 (2026-12-10):** https://claude.ai/artifact/X3puhYhyddNqW68nRD6CHi, a screenshot per feature, Pass / Needs fixing
  (source `design/review-2026-12-10.html`, rebuilt by `node design/review-2026-12-10/build.cjs <shots-dir>`). No push alert for answers: he says
  "done", then read collection `reviews` and record each pass (crust-start step 6). The preview admin needs a Cloudflare Access login.
- Earlier milestone 11 (F102 to F106, a 2030 look, showcase site https://crust-showcase.pages.dev) is fully built; its notes moved to
  docs/archive/handover-history.md. Both F106 proposals (showcase link on the home page, Showcase in the store) are built as F116 (2026-12-10); the store and home go live with Publish store / Publish home.

### Where Crust runs (owner, 2026-12-09)

Crust stays in cloud sessions (he considered a local Mac or Windows session and chose to stay on the cloud).
ISI side work (not Crust): repo `hystericmoon/isi`, content editor + contact form merged 2026-12-09, live at
isi-indonesia.vercel.app. Switch-on status (2026-12-09):
- Part A, staff editing: GitHub App `isi-content` (Client ID `Iv23li8vDtohyuybjtpU`, not secret) installed; 5 Vercel env vars set.
  The first Client ID value was wrong (a secret pasted in its slot); fixed, KEYSTATIC_SECRET and client secret renewed, redeployed.
  Verified: /api/keystatic/github/login redirects to GitHub with the right client_id and callback.
  **Next:** he signs in at /keystatic and saves a small Team bio edit; Claude checks the commit reached `hystericmoon/isi` main and Vercel rebuilt.
- Part B, contact-form email (Resend + Turnstile + Wix DNS + Vercel env, docs/contact-form.md): not started; do after part A.

### Waiting on the owner

- **2026-12-09 check of the review page:** no verdicts yet for F100 to F106; `settings-lists` = C (recorded in DECISIONS
  "Settings lists, owner chose C", as a proposal). Check again next session.
- **Review of F100 to F106 (2026-12-04, option 1 he chose):** page https://claude.ai/artifact/X3puhYhyddNqW68nRD6CHi . Answers: ArtifactData `list`, collection
  `reviews` (doc id = feature id: `verdict` pass/fix, `note`) and collection `decisions`, doc `settings-lists` (`choice` A, B or C: leave Settings with two lists,
  one deeper left menu, or use the editor's "Your site" list; C is Claude's recommendation and would be a proposal in DECISIONS, never added to
  features.json by Claude). Record each `pass` as `reviewed: true`; list each `fix` for him. F101 is effectively replaced by F113.
- **F100/F101 review** (left menu inside a site; all-sites screen). Open question: Settings still shows its own group list beside
  the menu (two lists on that screen). Final screens: https://claude.ai/artifact/WAudsU5VLCm13PzYRmXt9V . Code: `app-frame/SiteNav.tsx`,
  `SiteShell.tsx`, `media/MediaScreen.tsx`, `sites/AllSitesViews.tsx`, `sites/SitesScreen.tsx`; DECISIONS "F100", "F101".
- **Cloudflare token link** (audit A207): ask him to check it on his Mac.
- **F061 (app updates itself)**: does his installed 0.1.1 show "update ready" (0.1.2 is on the downloads page)? If yes, add
  "Updates itself" back to the home page (`home/content`), run Actions -> Publish home, record F061 as tried in DECISIONS. If no, find out why.
- **F058**: he tries Publish to Cloudflare Pages from the app with a TEST project `crust-app-test` (never `crust-site`, the live site)
  and a wrong token. **F059**: does he have an FTP/SFTP host? If not, note "no host to test with" and skip. Do not buy anything.
  Record results in DECISIONS.md (F058/F059/F061) and remove "never tried" from the notes.
- Home page (https://crust-home.pages.dev, built with Crust in `home/content`, published by hand with Actions -> Publish home):
  he has not said what he thinks of it.
- He said 2026-11-25: drop the 0.1.1 bugs item (do not ask again). The audit list is closed (no open findings).

### Working tips

- `npm run check:builder` scans the last built admin: run `npm run build` first or it checks stale code (this hid a failure on F101).
- Sandbox worktree: `node_modules` as a symlink makes vitest refuse `styles.css?raw`; use an untracked `vitest.nofs.config.ts`
  (mergeConfig of vitest.config with `server.fs.strict=false`) and never commit it. Four tests (local-publish x3, home-site) fail in
  the sandbox with "React is not defined" but pass in CI.
- Bring the session branch up to date with `git merge origin/main` (force-push is denied, so do not reset).
- The pre-push hook (`scripts/hooks/pre-push.sh`) did not fire for pushes in the session that created it; check it fires.
- CI once failed `ftp::tests::ftps_connects_with_a_trusted_certificate` with no Rust change; if it fails again, root-cause the local
  FTPS test server rather than re-running.
- The Cloudflare token `crust-github-preview` expires 2027-01-26. A session cannot start more than 10 artifact URL watches.
- Tokens: `apps/admin/src/app-theme/app-theme.css` (use `--app-*` for every colour; a guard test fails on raw colours). Words: use
  "saved", "kept in this browser", "publish", "your site"; never "GitHub" in screen text (a test fails on it).
- React Bits code can't be used (MIT + Commons Clause): aesthetic only (DECISIONS 2026-11-06).

### Model plan

Owner, 2026-11-10: Sonnet and Haiku only ("Keep everything using sonnet and haiku"). Exceptions: F103 on Opus (owner, 2026-12-02); F104, F105, F106 on Opus (owner, 2026-12-03).

| Feature | Model |
|---|---|
| F102 Matte look | sonnet |
| F103 Hero and reveal blocks | sonnet (Opus allowed) |
| F104 Sideways gallery and pinned story | opus (owner allowed) |
| F105 Flagship template | opus (owner allowed) |
| F106 Showcase site | opus (owner allowed) |
| F107 New look and app frame | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F108 Page drawn in the sidebar | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F109 Settings in the sidebar | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F110 Site menu | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F111 Style panel | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F112 Add a section and Publish | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F113 All sites, templates, first run | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F114 Phone sheet | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F115 Crust home page | opus (owner: "your own decisions", 2026-12-03; Sonnet helpers) |
| F122 to F130 | opus plans and reviews, one Sonnet helper at a time builds (owner, 2026-12-11) |
| F131 to F135 | opus plans and reviews, one Sonnet helper at a time builds (owner, 2026-12-11; templates asked for 2026-12-17) |

## Archived 2026-12-02 (HANDOVER trim, owner asked: finished items only)

### From the 2026-11-11 checkpoint (finished items)

## Checkpoint (2026-11-11, updated at the owner's request to clear): real-world tries and the home page

Done today (all on main, nothing open): automatic merge and publish (`automerge.yml`); contact form (F037 closed); site menu in the editor no
longer slides under the rail (PR #88); template preview now fills the screen (PR #90); release fixed in three steps (early key check,
the key passed into Tauri's config, installers on a GitHub release because Pages refuses files over 25 MiB; DECISIONS 2026-11-11).
- **Release 0.1.1 is live**: https://crust-downloads.pages.dev (feed there, files on GitHub release v0.1.1). **The owner installed it on his
  Mac and it opens.** He found "a couple of bugs" and will send them later (he could not share when he said it): ask him first thing.
- **Home page is live** (owner chose option B): https://crust-home.pages.dev, built with Crust (`home/content`), published by hand with
  Actions -> Publish home (`publish-home.yml`). He has not yet said what he thinks of it. It leaves out "Updates itself" until 0.1.2 proves it.
00000. **Two-level left menu: step 1 (F100) and step 2 (F101, all-sites screen: Sites cards, Templates browse, Settings) are both built (2026-11-25), waiting for the owner's review.** F101 code: `app-frame/SiteNav.tsx` (`AllSitesNav`), `sites/AllSitesViews.tsx`, `sites/SitesScreen.tsx` (cards); DECISIONS "F101". Nothing is left to build in this item. Original notes for F100: F100/F101 are in features.json. Read DECISIONS "F100: a left menu inside each site" (where each item goes; Media is a new `#/media` screen; Site settings groups are addressable). Code: `app-frame/SiteNav.tsx`, `SiteShell.tsx`, `media/MediaScreen.tsx`; the old dropdown is gone. F101: `#/sites` (desktop) gets level 1 (Sites, Templates, Settings; sites as cards); drill into a site shows level 2 with "← All sites" back; focus to the new heading; web opens straight into level 2. Final screens (private): https://claude.ai/artifact/WAudsU5VLCm13PzYRmXt9V . Show him a browser preview after each step. Open question for him: Settings still shows its own group list beside the menu (two lists on that screen).
0000. **Audit fix queue: ALL DONE (2026-11-26; A100/A106 fixed on own judgment, A005 left as is, DECISIONS "Audit A100, A106, A005"; no open findings).** Older note: done except six items. Merged: A303, A209, A105, A110, A103, A006. **PR #118 merged** (16 fixes in one PR, owner allowed batching: A003, A004, A007, A008, A104, A109, A111, A112, A113, A203, A206, A208, A306, A307, A308, A309). The patch files are gone. **Left, all the owner's calls, do not build:** A005 (audit says leave), A100/A106 (wait for his Mac check). A310, A205, A207 were built 2026-11-26 (his picks, DECISIONS "Audit picks"); ask him to check the Cloudflare link on his Mac. Branch restarted from main (2026-11-25). Next session: ask him about the six. Tips: in a sandbox worktree, `node_modules` as a symlink makes vitest refuse `styles.css?raw`; use an untracked `vitest.nofs.config.ts` (mergeConfig of vitest.config with `server.fs.strict=false`) and never commit it. Four tests (local-publish x3, home-site) fail in the sandbox with "React is not defined" but pass in CI.
000. **UI/UX audit: Gate 2 done (2026-11-25).** Owner chose the recommended option on all five decisions; fixed in PRs #103 to #107 (merged; decision 4 built as a variant, DECISIONS 2026-11-25). 40 findings stay open in `docs/audit/findings.json` (none S1). **Owner, 2026-11-25: "after we clear, start on the open findings": work through them S2 first (A102, A103, A106, A108, A202 follow-ups, A203, A206, A207, A209 etc.; list with `status: open`), then S3, one PR per fix, one at a time (CI about 25 min each; wait for each merge before the next). Do not take A100/A106 until he confirms on his Mac; skip any that need a product call and list them for him.** Ask him whether A100 (broken "sample-site" template card) and A106 ("fields marked in red" with no red field) show on his Mac. Report https://claude.ai/artifact/3z5gZQ86svBbzgMBoriYF3. He said 2026-11-25: drop the 0.1.1 bugs item (do not ask again). Older notes: He asked for a full deep audit (Haiku for mechanical work, Sonnet for judging, Opus max 3 calls, **no humans in any test**). Method and rules: skill `crust-audit`; plan `docs/audit/PLAN.md`; 104 screens `docs/audit/inventory.md`; pilot (areas 1 and 3) findings `docs/audit/findings.json` (8, none S1); capture script `scripts/audit/capture.mjs` (v2, verified; v1 was discarded after a spot-check). Report: https://claude.ai/artifact/GeZQkwzeLFETvfLVQc3cLb ; plan page https://claude.ai/artifact/QkWLECje1aAKrrYsh7K3ay. **Ask him:** scale to the other 10 areas (recommended, plus the naive-agent run and four-lens walkthrough on first-run-to-published), fix the pilot findings first, or stop. Fixes need his pick (Gate 2); audit never edits features.json. Opus used 0 of 3. The Design and Axe plugin card was never enabled by him; the Design plugin's public checklists were borrowed into crust-audit. Spot-check any Haiku numbers before using them.
00. **Milestone 10 (an easier editor) is built and PASSED by the owner (F095 to F099, 2026-11-24)**; Puck's default Blocks/Outline/Fields rail icons are hidden (PR #99). Audit findings A001 ("Move down" label shown twice on the section toolbar) and A002 (a button named "root" in top-level section settings) come from F097/F099; fix only on his pick.
0. (done) F095 passed.
1. Ask the owner for the bugs he saw in 0.1.1 (app, home page or downloads page). Fix what he reports, one PR per fix (automatic merge).
Start of next session: PR #123 (audit picks A310/A205/A207) may still be open: check it, fix CI if red. Then bring the session branch up to date with main using `git merge origin/main` (force-push is denied in settings, so do not reset).

### Model plan, older notes

Every feature in features.json is built (F001 to F093); there is no next feature to start. The owner asked on
2026-11-10 for Sonnet and Haiku only ("Keep everything using sonnet and haiku"). Milestone 9 plan: docs/milestone-9.md.

Every row of the plan confirmed on 2026-11-03 (F063–F068) is built.

### From "Next" (2026-11-10/11 notes)


**No unbuilt features are left** (`npm run next` says so) and nothing waits for the owner's review. 2026-11-11: F094 passed
and **PR #82 is merged** (main has everything). The branch was restarted from main; one PR per feature from now on.
**Free first (owner, 2026-11-11):** no budget for a domain, app signing or payments, so those rows are parked in BLOCKED.md
(DECISIONS "Free first"). Contact form email (F037) works since 2026-11-11 (owner got the test email; Worker crust-contact, page /contact, published by the automatic publish). The app update key (F061) was entered by the owner on 2026-11-11 from run #2 of Make update key (two secrets + CRUST_UPDATE_PUBKEY;
not yet proven by a real release, because he wasn't sure earlier values came from the same run, so all three were re-entered). Open for him: trying
F058, F059 and F061 once for real. Scope is the owner's: new ideas go to DECISIONS.md "Proposals", never into features.json. Use Sonnet (his rule).

Where things are (Milestone 9): tokens `apps/admin/src/app-theme/app-theme.css` (use `--app-*` for every colour; a guard test
fails on raw colours); `app-frame/` (top bar, `EditorBar`, `railPlugins`, `useAutosave`); `page-first/` (F087);
`layouts/AddSectionPanel` (F088); `inline-text/` (F090); `pages-panel/` (F091); `styles-panel/` (F092);
F093: `keyboard/puck-chrome.ts` (landmarks), `keyboard/drag-status.ts`, `keyboard/focus-clear.ts`,
`settings/heading.tsx`, test `app-words.test.tsx`, `scripts/check-builder-a11y.mjs` (now scans the page preview, Styles
panel and Site settings sheet). Details per feature in DECISIONS.md (search the id). Words: use "saved", "kept in this
browser", "publish", "your site"; never "GitHub" in screen text (the F093 test fails on it).

React Bits code can't be used (MIT + Commons Clause): aesthetic only (DECISIONS 2026-11-06).

Notes from 2026-11-10 (night run, all built with Sonnet on the owner's word "keep everything using sonnet and haiku"):
- F090 fix after F093 (commit 1c6c5c1): a real mouse click never opened typing (Puck sets `pointer-events: none`
  inside blocks); now a capture-phase listener (`useClickToType`). check:builder uses a real click.
- CI once failed `ftp::tests::ftps_connects_with_a_trusted_certificate` (crates/crust-desktop, "InvalidContentType")
  on abf9e15, a push with no Rust change; it passed locally and on every later push. If it fails again, root-cause the
  local FTPS test server rather than re-running.

## F091 (archived 2026-11-10)

**F091 built (2026-11-10)**: `apps/admin/src/pages-panel/` (`PagesPanel` is both the
editor's Pages panel and the home screen's list; `model.ts` menu rules;
`usePagesData` the screen's data); "In the menu" = header.menu; DECISIONS "F091".
(was next: **F092 Styles panel and Site settings sheet** (Sonnet), design snapshot first.

## Per-feature notes (F053–F065)

F086 (from HANDOVER, 2026-11-06). **F086 built (2026-11-06)**: `apps/admin/src/app-frame/` holds the one top
bar (`AppTopBar`, site menu, `setAppFrame` store for site name and the
pending count), the builder's bar (`EditorBar`, Puck `header` override:
page switcher, widths, undo/redo, settings-panel toggle, Preview), the
left icon bar (`railPlugins`: Puck plugins; Pages…Help are link panels
for now) and autosave (`useAutosave`, 3 s browser / 1 s desktop, skips
unchanged content, flushes on leave and Ctrl/Cmd+S). Site settings still
has Save/Discard (until F092). DECISIONS "F086".
Next: **F087 Page first** (Opus), design snapshot first: open a site on
its home page at fit width, block list into the Add panel, right panel
only when something is selected ("Next steps" otherwise), page title and
search settings into the page's settings.
PR #81 (review fixes, Mac app fix, redesign research, F085, F086) is still open for
the owner to merge; after the merge, restart the branch from main.

F085 (from HANDOVER, 2026-11-06). Last updated: 2026-11-06 ~17:30 (Jakarta), F085 built; branch `ccr-d50f7e80-weuq18`. **PR #81
open** (review fixes, Mac launch test, Mac app fix); CI green; the owner
merges. **The Mac app opens on the owner's Mac** (Apple chip, macOS 27.2)
with the installer from desktop-release run 42159771953 (artifact
`crust-mac`, expires 2026-12-06): it was unsigned as a bundle and hung at
start-up; now ad-hoc signed, with a Documents fallback (DECISIONS
2026-11-06). **Owner's words (2026-11-06):** "the ui ux for the app itself
is not very nice and friendly. we need to see how squarespace, wix,
webflow made theirs. compare with us. use the best claude skills to
redesign ours." That is the next piece of work (see Next).
**F085 built (2026-11-06)**: Violet night in dark and light, tokens in
`apps/admin/src/app-theme/app-theme.css` (use `--app-*` for every new
colour; the guard test fails on raw colours), switch in every header.
Next: **F086 One app frame and top bar** (Opus), design snapshot first;
build on the F085 tokens and the direction-A drawings in
`design/app-redesign-v1.html`. F086 removes "Save draft" (autosave:
desktop to disk, browser grouped every few seconds) — see the F086 entry
in features.json.

F067 (from HANDOVER, 2026-11-03). Last updated: 2026-11-03 ~21:45 (Jakarta), branch
`ccr-d50f7e80-weuq18` (PR #69, merged 2026-11-03). Last feature:
**F067 Delivery and updates built, passes** (DECISIONS "F067"). How it
fits: `packages/delivery/src/worker.ts` (`handle` routes `POST /webhook`,
`GET /d/<token>` page and `/d/<token>/file`; `standardSigned` (Polar,
Standard Webhooks) / `lemonSigned`; `readEvent`; KV `keys`: `template:`,
`file:`, `order:`, `link:`; `deliveryEmail`, `downloadPage`); Publish
store step `scripts/store/delivery-kv.ts upload` (`scripts/store/delivery.ts`
`deliveryPairs`, `batches`, `namespaceId`, `upload`); deploy workflow
`.github/workflows/delivery-worker.yml` (PROVIDER/MODE from
`store/list.json` checkout). Owner steps: docs/setup-delivery.md
(BLOCKED.md). Polar field names are from its docs, not tried against a
real sandbox yet. Tests: `packages/delivery/src/delivery.test.ts`,
`scripts/store/delivery.test.ts`. The FTPS test port fix shipped in the
same PR (`passive_range()` in crates/crust-desktop/src/ftp/tests.rs).
**Next: F068 Licence, terms and refunds** (Opus).

F066 (from HANDOVER, 2026-11-03). Last updated: 2026-11-03 ~17:30 (Jakarta), branch
`ccr-d50f7e80-weuq18` (restarted from main after PR #68 merged, 2026-11-03
~18:20 Jakarta). Latest round, at the owner's request ("do a, b and d" on
https://claude.ai/artifact/D2h2rdzR4iQU6dQv7TyWqV): session routines are
project skills in `.claude/skills/`, docs/spec.md no longer loads at
start, `scripts/verify.sh` gives short check output, checkpoint and
`/clear` at ~200k, unused skill packs hidden for this project
(DECISIONS "Token saving"). Earlier: PR #66 merged, start-up files
slimmed, review round page built. Last feature: **F066 Checkout built,
passes, test mode** (merged in PR #66; DECISIONS "F066"). Snapshot https://claude.ai/artifact/6QAvaWHcuU26fgCfCrZVdw (A
built: Polar; test note under the button). How it fits:
`scripts/store/checkout.ts` (`PROVIDERS` polar/lemonsqueezy with link
shapes per mode and how the template id is added, `readCheckout`,
`buyLinkProblem`, `checkoutUrl`, `testNote`, `checkoutLine`,
`checkoutGate`, `THANKS_PATH`), `store/list.json` `checkout` (Polar,
test), model.ts `readStoreList` checks links, `templatePage` `afterBuy`,
`thanksPage` (only with a priced template), `storePages(templates,
checkout)`, load.ts returns `checkout`; gate script
`scripts/store/checkout-check.ts`, run by Publish store before rendering
with input `real_payments` → `CRUST_REAL_PAYMENTS`. Tests:
`scripts/store/checkout.test.ts`. Polar link shapes are from its docs, not
tried against a real sandbox yet (no account): the first real link may
need a small fix in `PROVIDERS.polar.matches`. Needs `reviewed: true`.
**Next: F067 Delivery and updates** (Opus): Worker checks the provider's
signed "order paid" message (Polar uses Standard Webhooks signatures;
template id in `reference_id` metadata), emails a personal download page
(Resend), serves the file from Workers KV. Needs the owner's Polar account
for real tests; build and test against fakes first.

Earlier (~13:15). **F065 Template versions built,
passes** (branch `ccr-d50f7e80-weuq18`, PR #66; DECISIONS "F065"). How it
fits: `Template.id`/`release` (`packages/blocks/src/template.ts`, reader
refuses id without release), `Site.template {id, version}` written by
`applyChanges` (`apps/admin/server/template.ts`, checked in `checkSite`),
catalogue `version`/`changes` (`catalogue.ts`, `templateUpdate`), store
`changes` in `store/list.json` and checks in `readStoreTemplates`, quiet
`UpdateNote` in TemplatesScreen (App passes `site.template`). Tests:
`apps/admin/src/templates/template-versions.test.tsx`. No review needed.

Earlier (~12:30). **F064 Live demos built,
passes** (branch `ccr-d50f7e80-weuq18`, PR #66; DECISIONS "F064"). Snapshot
https://claude.ai/artifact/4mSvQJVQaiwFYcDoKFNsN2 (A built). How it fits:
`scripts/store/demos.ts` (pure: `moveAddresses`, `demoBar`, `demoPage`,
`demoFiles`), `demos-build.ts` (unpack → render → crust-publish →
Pagefind → copy to `dist/store/demos/<id>/`), run by `publish:store` and
the Publish store workflow; `templatePage` in model.ts has the "Try the
live demo" button. Needs `reviewed: true`. **Next: F065 Template
versions** (Sonnet).

Earlier (~11:45). **F063 Store site built,
passes** (branch `ccr-d50f7e80-weuq18`, stacked on F084 in PR #66;
done_check exit 0; DECISIONS "F063"). Snapshot
https://claude.ai/artifact/41A2H2RjXGJZTs3ubzRZQE (A for all three). How
it fits: `store/list.json` (format `crust-store`: id, file, kind, price,
show, and `buy` + `licence` for priced ones) → `scripts/store/model.ts`
(`readStoreList`, `readStoreTemplates`, `templateFacts`,
`includedLines`, `storePages`, `storeSite`, `storeCatalogue`,
`picturesNeeded`, `PICTURE_SIZES`; blocks via the starter kit with marks
taken off) → `npm run build:store` (`build.ts`, `load.ts`) writes
`store/content/site.json` + `pages/`. Pictures: `npm run store:pictures`
(`pictures.ts`: unpack template → render → crust-publish → Playwright,
27 JPEGs + media.json in `store/content/media/`). `npm run
publish:store` → `dist/store` + Pagefind + `catalogue.json`
(`catalogue.ts`). check:a11y and check:perf now include the store.
Workflow `.github/workflows/publish-store.yml` (by hand; project
`crust-store`; stops if the address differs or pages are stale). App:
`STORE_CATALOGUE_ADDRESS` set, `STORE_CATALOGUE_URL` still null **on
purpose** until the first priced template (store test enforces it).
**F064 Live demos** builds on this: publish each listed template under
the store (e.g. `/demos/<id>/`) inside publish:store and the workflow,
add the slim bar, and a "Try the live demo" button on the template page
(model.ts `templatePage`). Owner: press Publish store (BLOCKED.md).
Needs `reviewed: true`. **Next: F064 Live demos** (Sonnet).

Earlier (~10:30): **F084 Rebuild Harbour,
Signal and Corner built, passes** (branch `ccr-d50f7e80-weuq18`, PR #66
after #65 was merged; done_check exit 0; DECISIONS "F084"). Snapshot
https://claude.ai/artifact/KhSZToRB3zEYzpXrCe5eVo (A for all three). How
it fits: `scripts/starter-templates/kit.ts` (block helpers, per-page ids),
`harbour.ts`, `signal.ts`, `corner.ts` (pages, linked sections, posts,
chrome, designs), `parts.ts`, `starter.ts` (`lookTokens`, specs,
`buildStarter`); Signal's logos in `photos/signal/logo-*.png`. Template
reader `pickHeader`/`pickFooter` (template.ts) now keep F076 fields.
`AWAITING_REBUILD` is empty. Screenshots for review: run the check and
serve `dist/template-check/<name>/site`. In the Studio look the "dark"
section style is the light one (text colour as background): use
`background` for dark tints there. Milestone 8 is complete (F070–F084).
Needs `reviewed: true`. **Next: F063 Store site** (Milestone 7, Opus;
models confirmed by the owner 10:50; design snapshot first). A
scheduled message restarts the work at 11:15 (owner's request).

Earlier (~08:30): **F083 Stricter template
check built, passes** (branch `ccr-d50f7e80-weuq18`, stacked in PR #65;
done_check exit 0; DECISIONS "F083"). Model: `template-strict.ts`
(`slotsGroup`, `cropsGroup`, `varietyGroup`, `gradientGroup`,
`MAX_CROP_MISMATCH` 1.3, `MIN_HOME_SECTION_TYPES` 5), filler
`FILLER_EXACT` in template-check.ts, wired in scripts/check-template.ts.
Harbour, Signal and Corner fail the new rules and are excused through
`AWAITING_REBUILD`; **F084 must empty that list** and make them pass.
No owner review needed. **Next: F084 Rebuild Harbour, Signal and
Corner** (Opus; design snapshot first), stacked on this branch or from
main once #65 is merged.

Earlier (~07:30): **F082 Post, blog and 404
designs built, passes** (branch `ccr-d50f7e80-weuq18`, stacked on
F079–F081 in PR #65; done_check exit 0; DECISIONS "F082"). Snapshot
https://claude.ai/artifact/6DUK8yisbSiBT5LuYuhUND (A for all three).
How it fits: model `packages/blocks/src/page-designs.ts` (files
`content/designs/{post,blog,404}.json`, `checkDesign`, `parseDesign`,
nine `designLayouts`, `currentDesign`), blocks
`page-design-blocks.tsx` (`PageDesignContext`, PostTitle, PostDetails,
PostSummary, PostCover, PostHero, PostContent, BlogTitle, BlogIntro,
PostList; config categories `post`/`blog`, hidden in page editors), CSS
"F082" in styles.css. Render: `renderDesignBody` (render.tsx),
`renderDesignedPost`/blog in blog.tsx, `renderNotFound` with
`options.designs`; site.ts reads designs (damaged one stops publish).
Server `apps/admin/server/designs.ts` (`/api/designs`, function +
local-api). Admin `apps/admin/src/designs/` (`store.ts` with browser
copies, `DesignEditor.tsx` with `withDesignEditing`, `DesignLinks.tsx`
cards + Pages row, `context.ts` for the gallery's "Starting designs");
post editor draws the design (`PostFrame` in posts/editing.tsx,
`StaticBlocks` from @crust/render). Templates carry `designs`
(template.ts, server template.ts apply, collect.ts, content-template.ts,
template-check.ts). CI fix in this round: ci.yml "Make room on the
runner" (F081's encoders filled the disk; link died with Bus error).
Needs `reviewed: true`. **Next: F083 Stricter template check**
(done_check in features.json), stacked on this branch or from main once
#65 is merged.

Earlier (~05:00): **F081 Images: WebP, AVIF,
focal point built, passes** (branch `ccr-d50f7e80-weuq18`, stacked on
F079/F080 in PR #65; done_check exit 0; DECISIONS "F081"). Snapshot
https://claude.ai/artifact/Qp4rkNmxNn3AKWKxDTr9hB (A built). How it
fits: crust-publish `media.rs` (`modern_formats`, `modern_file`,
`publish_media_cached` with `--photo-cache`, FNV fingerprint +
`COPIES_VERSION`, threads), `validate.rs` reads `<source srcset>`;
Cargo.toml `[profile.dev.package.crust-publish] opt-level = 2` (AVIF is
~12× slower without it); publish.yml caches `.crust-cache/photos`;
desktop `publish.rs` uses `.crust/photo-cache`, `.avif` MIME in
preview.rs/hosts.rs. Blocks: `media.ts` (`focus` on MediaItem,
`mediaFocus`, `modernFormats`, `modernFile`), `media-img.tsx` (`Img`
renders `<picture class="cr-picture">`, `MediaFocusContext`),
`.cr-picture { display: contents }` + three `>` selectors in
styles.css/motion.ts. Admin: `media/FocusPicker.tsx` (`FocusPicker`,
`MediaFocusProvider` in App.tsx `BuilderCanvas`), MediaPicker "Save
changes", server `/api/media` action `details`; template photos carry
`focus`. check:builder screen "media library, focal point" (fakes
/api/media with page.route). Needs `reviewed: true`. **Next: F082
Post, blog and 404 designs** (design snapshot first; done_check `npm
test -- page-designs && npm run check:a11y`), stacked on this branch
or from main once #65 is merged.

Earlier (~02:30): **F080 Layout library v2
built, passes** (branch `ccr-d50f7e80-weuq18`, stacked on F079: PR #65
is still open and now holds F079 and F080; done_check exit 0;
DECISIONS "F080"). Started at 01:15 by a scheduled message the owner
asked for. Snapshot https://claude.ai/artifact/VpbNu8K34npejqHXQpiYnj
(A built for all three choices). How it fits: sections and pages in
`packages/blocks/src/layouts-v2.ts` (`sectionLayoutsV2`,
`pageLayoutsV2`, `fitLayoutToTokens`), merged in layouts.ts
(`sectionLayouts` = new first, then the first library with `simple:
true`); sample photos `layout-photos.ts` + files in
`apps/admin/public/layout-photos/`; builder copy into Media
`apps/admin/src/layouts/photos.tsx` (`LayoutPhotoWatcher` in App.tsx
`BuilderRoot`, `adoptLayoutPhotos`); mark kept by `isSampleCopy`,
publish stop `uncopiedSampleLabel` (placeholders.ts, used in config.tsx
`withVisibility`); gallery "Simple" group `ItemGrid`/`splitSimple`.
Saved element styles: `apps/admin/src/tabs/element-styles.tsx`
(`SavedStyles`, `_styles` field added in tabs.tsx), stored as
SavedLayout kind `"element"` (server content.ts `checkLayout`). Soft
button fix: section-styles.ts `softFg`/`softBg`. check:layouts renders
`library-v2-<look>`; check:builder has "Section Style tab, saving a
style" and "layout gallery, Hero". Needs `reviewed: true`. **Next:
F081 Images: WebP, AVIF, focal point** (design snapshot first if it has
visible choices; done_check `npm test -- images && cargo test -p
crust-publish && npm run check:perf`), on this branch (stacked) or a new
branch from main once #65 is merged.

Earlier (~23:00): **F079 Slideshow, Card
slider, Tabs, Lightbox, Map built, passes** (branch
`ccr-d50f7e80-weuq18`, restarted from main after F078 merged as PR #64;
done_check exit 0; DECISIONS "F079"). Snapshot
https://claude.ai/artifact/FNRagTiH9MLL4iTdDgHeje (A built for all
four choices). How it fits: blocks in
`packages/blocks/src/interactive.tsx` (Slideshow, CardSlider, Tabs,
`MapBlock` registered as `Map`; `pinFromText`, `mapEmbedUrl`,
`directionsUrl`; scripts `SLIDER_SCRIPT`, `TABS_SCRIPT`,
`LIGHTBOX_SCRIPT`, picked per page by `interactiveTags`, which
render.tsx `videoTag` appends); CSS `interactive-css.ts`
(`INTERACTIVE_CSS`, `needsInteractiveCss`); the Gallery's `lightbox`
switch in more-blocks.tsx; "Show map" reuses `VIDEO_EMBED_SCRIPT` (now
fills a `data-cr-embed-box`). Tabs in the builder are a working React
version (the published page uses the script). Builder:
`apps/admin/src/interactive/` (`MapPinField.tsx` with Nominatim search
in `geocode.ts`, `fields.tsx` `withInteractiveFields`,
`interactiveFieldShown`). Samples in block-samples.ts; check:builder
screens "Map pin field", "Tabs selected", "Slideshow Style tab".
Needs `reviewed: true`. **Next: F080 Layout library v2** (design
snapshot first; done_check `npm test -- layouts && npm run
check:layouts`), on a new branch from main once F079 is merged, or
stacked.

Earlier (~20:30): **F078 Stats, Video,
Table and Pricing, Numbered list built, passes** (branch
`ccr-d50f7e80-weuq18`, from main after F077 merged as PR #63;
done_check exit 0; DECISIONS "F078"). Snapshot
https://claude.ai/artifact/X3bMNKoE6MCU7EqbLJx2mk (A built for all
three choices). How it fits: blocks in
`packages/blocks/src/blocks-v3.tsx` (Stats, Video with
`videoSourceOf`/`VIDEO_EMBED_SCRIPT`/`hasVideoEmbed`, Table with
`tableCells`, Pricing), CSS in `blocks-v3-css.ts` (`BLOCKS_V3_CSS`, only
on pages that use it via `needsBlocksV3Css`), numbered list is the Icon
list's `icon: "numbers"` + `numberStyle` (more-blocks.tsx). Builder:
`apps/admin/src/blocks-v3/` (`TableField.tsx`, `table-edit.ts`,
`fields.tsx` with `withBlocksV3Fields`, `blockFieldShown`,
`videoNotes`); Numbers option in `IconPicker` (`numbers` prop).
render.tsx `videoTag` now also adds the embed script. check:builder
seeds a post `check-blocks` (ids must start with the block type for
`[data-puck-component^=…]`). Needs `reviewed: true`. **Next: F079
Slideshow, Card slider, Tabs, Lightbox, Map** (design snapshot first;
done_check `npm test -- interactive && npm run check:a11y && npm run
check:perf`), on a new branch from main once F078 is merged, or stacked.
Sessions: from now on one session, reset with `/clear` between
features (owner, 2026-11-02); after a clear the owner sends "Read
HANDOVER.md on branch <branch> and continue".

Earlier (~19:00): **F077 Icons, Divider,
Social built, passes** (branch `f077-icons`, from main; done_check
`npm test -- icons && npm run check:a11y` exit 0; DECISIONS "F077").
Direction A of https://claude.ai/artifact/8o1uPhHmTBd9hgkzmx1pU2 (owner
hadn't picked). How it fits: `scripts/sync-icons.mjs` writes
`packages/blocks/src/icons-data.ts` (151 Lucide icons + 16 Tabler social
icons, committed; add icons to `CURATED` and rerun); model in
`icons.tsx` (`searchIcons`, `IconSvg`, `socialLinkOf`, `iconA11y`);
blocks in `icon-blocks.tsx` (Icon, Divider, SocialLinks, `IconMark`);
Card `icon`, Button `icon`/`iconAt` in config.tsx; IconList any icon +
per-line icon in more-blocks.tsx (classic six marks keep their
drawings). Builder: `apps/admin/src/icons/` (`IconPicker.tsx`,
`fields.tsx` `withIconFields`, items.tsx sub-field type `icon`). Publish
check: crust-publish validate.rs `data-cr-needs-name` (icon link without
a name). Samples in block-samples.ts; check:builder screen "Card icon
picker". Screenshots `design/f077-*.png`. Needs `reviewed: true`.
**Next: F078 Stats, Video, Table and Pricing, Numbered list** (design
snapshot first; done_check `npm test -- blocks-v3 && npm run
check:a11y`), on a new branch from main once F077 is merged, or stacked
on `f077-icons`. The owner starts sessions by hand (chain limit): "Read
HANDOVER.md on branch f077-icons and continue".

Earlier today (~17:15): F075 Motion merged (PR #61). F076 notes: model
in `packages/blocks/src/chrome-model.ts` (`headerLayouts`, `layoutOf`,
`TopBar`, `contactHref`, `footerStarter`, menu `children` checks), views
in `chrome.tsx` (`SiteHeaderView`, `MenuList`, `TopBarView`,
`DROPDOWN_SCRIPT`, `hasDropdowns`), CSS in `header-v2-css.ts`
(`HEADER_V2_CSS`, added to published pages only when
`needsHeaderV2Css`; the builder always has it), `heroStyle` in
sections-v2.ts; render.tsx `footerHtml`, `overHero`,
`--cr-header-room`. Admin: `settings/MenuEditor.tsx`,
`ChromeGroups.tsx` (`LayoutPicker`, `TopBarFields`, `FooterKind`).
F070–F076 need `reviewed: true`. F075 (motion): DECISIONS "F075",
`motion.ts`, `motionCss` in `renderDocument`.

Earlier (2026-11-02 13:10, Jakarta): **F070–F074 merged to main** (owner: "Merge em all"; PRs #54–#59, merge commits, in order). Start F075 on a new branch from main. PRs #53 (F062) and #45 (F053)
**merged to main** (owner had said to merge). Then the owner said our
templates aren't premium next to eliras/zorven/labzzy.webflow.io and
chose **B: upgrade the design layer, "all in"**, and asked for a
YOOtheme comparison. Gap page:
https://claude.ai/artifact/ULmnd4JZEKpGvyUHFg1Kpo
(`design/yootheme-gap-v1.html`); first comparison
https://claude.ai/artifact/FMb9QuLomsLCvQC9aZscf3. See DECISIONS
Proposals "Premium design layer".
**Milestone 8 approved** (owner, 2026-11-02: "Let's go A"):
`docs/milestone-8.md`, F070–F084 in features.json; F063 now depends on
F084, so the store waits. Owner allowed OFL fonts, MPL and BlueOak.
**F070 Fonts built, passes** (branch `f070-fonts`, PR stacked on #54;
DECISIONS "F070"). How it fits: `packages/blocks/src/fonts.ts`
(`bundledFonts`, `fontPairs`, `fontFaceCss`, `fontPreloads`), files in
`packages/blocks/fonts/` (`npm run fonts:sync`), crust-publish
`fonts.rs` (`--fonts`), desktop `build_site(.., fonts)`, picker in
`SiteSettings.tsx` (`FontPairs`, `FontField`). **F071 Type and detail styles built, passes** (branch
`f071-type-styles`, stacked on f070-fonts; DECISIONS "F071"): style
options in `style-options.ts` (`displaySize`, `labelsUseMono`), Heading
`size`/`eyebrow`, Button soft/arrow, Card `layout: cover`, UI in
`StyleGroups.tsx` (`DisplayOptions`). **F072 Style library built, passes** (branch `f072-style-library`,
PR #57, stacked on f071-type-styles; DECISIONS "F072"). Snapshot
https://claude.ai/artifact/GaX1QoHvVTp8S3bU1ybxsa (A built). How it
fits: `packages/blocks/src/style-library.ts` (`styleLooks`, 12 looks ×
3 colourways, `applyLook`, `matchingLook`), tests in
`style-library.test.ts`, `StyleLibrary` in `SiteSettings.tsx` (dots are
`.st-cw*` in `settings.css`). Screenshots `design/f072-styles*.png`
(Playwright over apps/admin/dist: open `#/settings`, click
`.st-look:has-text("Atelier")`, screenshot `#presets`).
**F073 Sections v2 built, passes** (branch `f073-sections-v2`, stacked
on `f072-style-library`; DECISIONS "F073"). Snapshot
https://claude.ai/artifact/NK9TwfBQMN6s6LHuEAuWQi (A built). How it
fits: `packages/blocks/src/sections-v2.ts` (widths, `backgroundKindOf`,
`gradientColours`/`gradientReads`, `focusPosition`, `videoAddress`,
`VIDEO_SCRIPT`, `headerOverStyle`, `onlyFirstHeaderOver`), Section
render in `config.tsx`, CSS in `styles.css` ("Sections v2"); renderer
adds `videoTag` and `headerOver` (`render.tsx`, `blog.tsx`); builder
fields in `apps/admin/src/sections/sections-v2-fields.tsx`
(`sectionFieldShown` is used by `tabs.tsx` resolveFields), canvas
header in `chrome-canvas.tsx`. check:layouts has `sections-v2-<look>`
pages (`sectionsV2Samples`); check:builder screens can press buttons
after selecting a block (`then`).
**F074 Rows and columns v2 built, passes** (branch
`f074-rows-columns-v2`, stacked on `f073-sections-v2`; DECISIONS
"F074"). Snapshot https://claude.ai/artifact/9mia2cufYDWGXjSPr3zYbn (A
built). How it fits: `packages/blocks/src/columns-v2.ts` (`rowExtras`,
`columnExtras`, `dividerModes`, `reversedFocusWarning`), Columns render
in `config.tsx`, CSS "Rows and columns v2" in `styles.css`; builder
fields in `apps/admin/src/sections/columns-v2-fields.tsx` (added in
`withSectionEditing`, Widths moved to the top of the Style tab). Sample
pages `columns-v2-<look>` in check:layouts (`columnsV2Samples`).
**Next: F075 Motion** (design snapshot first), on a new branch from
`main` (everything through F074 is merged). The owner starts sessions
by hand now: the old session chain hit its limit, so a fresh session
gets the prompt "Read HANDOVER.md on branch main and continue". Branch `f063-store-site` (PR #54) holds the comparison
pages, the M8 write-up and a midnight test fix; no store code. Start
F070 on a new branch from main once #54 is merged, or stack on it.
This session can't start new sessions (chain limit): if it ends, the
owner starts a fresh one with "Read HANDOVER.md on branch
f063-store-site and continue".


## The old "Where things stand"

## Where things stand

- **Live site** https://crust-site.pages.dev: published 2026-10-31
  (Milestones 1–5). Only the owner decides when to publish. Main now
  also has F053 (Signal and Corner photos), which shows on the live
  site only after the next Publish.
- **Admin** https://crust-admin.pages.dev: main, Milestones 1–6 merged
  (M5: PRs #33–#39; F054 #43, F069 #44; F053 #45; M6: #46–#53,
  2026-11-02).
- **Desktop app** (M6, F055–F062): built and tested in CI, never
  installed by the owner yet. Installers: Actions → "Desktop installers"
  (by hand, ~150 counted minutes, ask first). Updates need the update
  key (BLOCKED.md, docs/setup-updates.md).
- **Needs `reviewed: true` from the owner:** F062 (try
  https://crust-admin.pages.dev/#/templates?examples), plus the older
  ones listed in PROGRESS.md "Waiting on the owner".

- **Waiting on the owner:** see PROGRESS.md "Waiting on the owner"
  (preview links to try, F034–F046 still need `reviewed: true`), and
  BLOCKED.md (F037 contact form email setup, F044 buying a domain).
- **Design snapshots so far:** roadmap
  https://claude.ai/artifact/4eHUDzJ3tDeeaNPBf4T4ii, F042
  https://claude.ai/artifact/1d1Ujx7ENSrGCef6CWfg9Z, F043
  https://claude.ai/artifact/DSXzme9pbKie3guoRpSizj (A built for both), F048
  https://claude.ai/artifact/JQoY8bbRJ9U58jZawRx2kV (A built), F052
  https://claude.ai/artifact/FksfsnM6msMtjBu4v5YHDm (waiting), F053
  https://claude.ai/artifact/B3dfAGM3m15EcN1n83oooB (A built for both), F056
  https://claude.ai/artifact/JdsQXqRu8kTu5KwQQ8qcb9 (A built), F057
  https://claude.ai/artifact/7nKCuGhkAuhTJ5gMEXxfw3 (A built), F058
  https://claude.ai/artifact/DMXMZc8NdDTNRXSFEBBuah (A built). F059: no
  snapshot (screenshots design/f059-*.png). F060
  https://claude.ai/artifact/Lx5SeC9B1GmSN3ztFebA3t (A built). F061: no
  snapshot (screenshots design/f061-*.png). F062
  https://claude.ai/artifact/B53eSPBXNaCJmAL6DNUeQs (A, owner's pick).


## The old "Next" list (M5–M6 notes: desktop app, hosts, FTP, updates)

## Next

The owner approved a lot on 2026-10-31 evening; see DECISIONS.md
"Free Crust, desktop app, M6 and M7 approved". In order:

1. ~~F053 Signal and Corner with real photos~~ **built, passes**
   (PR #45, branch `f053-signal-corner-photos`). Snapshot
   https://claude.ai/artifact/B3dfAGM3m15EcN1n83oooB
   (`design/f053-signal-corner-v1.html`); A built for both. If the owner
   says "B for Signal/Corner", rework on the same branch before merge.
   Photos live in `scripts/starter-templates/photos/{signal,corner}/`,
   layouts in `starter.ts` (`signalHome`, `cornerHome`, …), photo lists
   in `photo-sets.ts`. Commons rate-limits hard from here (429 for
   ~20 min): one request every ~30 s, back off to 5 min, never write a
   file before the download succeeds. Fixes 11 (template check sees
   layout, M) and 12 (Harbour polish, needs new photo hunt) did NOT ride
   along; still in DECISIONS Proposals.
   ~~F055 Desktop app shell~~ **built, passes, CI green** (PR #46,
   branch `f055-desktop-shell`, from main). See DECISIONS "F055". How it
   fits: `crates/crust-desktop` (Rust: four file commands fenced to the
   site folder, photos at /media via `set_assets`, `CRUST_SELF_CHECK=1`
   window self-check run in CI under xvfb); `apps/admin/src/desktop/`
   (opens the folder, routes /api to the server handlers in the window,
   `desktopContent()` replaces the built-in site.json/pages/posts).
   Building the crate needs `apps/admin/dist` (`npm run build` first)
   and the GTK/WebKit libraries (CI installs them; locally the same
   `apt-get install` line as ci.yml). CI's `check` job now takes ~23 of
   its 35 minutes. Installers: Actions → "Desktop installers" (by hand
   only, ~150 counted minutes; ask the owner first).
   ~~F056 Publish on your computer~~ **built, passes** (PR #47, branch
   `f056-publish-on-computer`, stacked on #46). See DECISIONS "F056".
   How it fits: `packages/render/src/site.ts` is the one render step
   (pipeline's cli.ts and the app both call it);
   `apps/admin/src/desktop/local-publish.ts` renders from the site
   folder and calls the app; `crates/crust-desktop/src/publish.rs`
   (finish with crust-publish, Pagefind via crust-publish's `search`
   feature, export) and `preview.rs` (127.0.0.1 server); card:
   `apps/admin/src/publish/DesktopPublishPanel.tsx`. Snapshot
   https://claude.ai/artifact/JdsQXqRu8kTu5KwQQ8qcb9 (A built).
   Building crust-desktop locally: `npm run build`, the ci.yml
   `apt-get` line, then `cargo build -p crust-desktop --features
   tauri/custom-protocol`; screenshot with `xvfb-run` + `import -window
   root` (how design/f056-app-publish-card.png was made).
   ~~F057 Several sites~~ **built, passes** (PR #48, branch
   `f057-several-sites`, stacked on #47). See DECISIONS "F057". How it
   fits: `crates/crust-desktop/src/sites.rs` (`Sites`: the Crust folder,
   the open site, create/rename/duplicate/delete/restore, Recently
   deleted in `Crust/.Recently deleted`, open site remembered in
   `Crust/.sites.json`); the file commands take an optional `site`
   (arg, or `x-crust-site` header for writes); `apps/admin/src/sites/`
   (`sites.ts` API, `SitesScreen.tsx`, route `#/sites`, desktop only;
   Pages header gets "All sites"). Per-site publish settings for F058
   go in the site's `.crust` folder (`.crust/hosts.json` is already
   left out of duplicates). Screenshots: design/f057-sites-screen.png
   (made with Playwright over `apps/admin/dist` and a fake
   `__TAURI_INTERNALS__`, quicker than the real window for a screen).
   **CI time warning:** on #48 the `check` job took 30 of its 35
   minutes (ci.yml `timeout-minutes`). If F058 adds much Rust (HTTP
   client, keychain), expect it to cross 35: either cache `target/`
   better or raise the limit, and log it in DECISIONS (it costs free
   minutes, so mention it to the owner).
   ~~F058 Publish to Cloudflare Pages or Netlify~~ **built, passes**
   (PR #49, branch `f058-publish-to-host`, stacked on #48). See
   DECISIONS "F058". How it fits: `crates/crust-desktop/src/hosts.rs`
   (`Client`: Cloudflare direct upload and Netlify digest deploy, base
   URLs overridable with `CRUST_CLOUDFLARE_API` / `CRUST_NETLIFY_API`;
   `HostService`: connect/replace token/disconnect/publish for a site;
   `Keychain` trait, `SystemKeychain` via keyring, `MemoryKeychain` for
   tests and the self-check); `.crust/hosts.json` holds the connection
   and the keychain entry's name; commands `host_*` in lib.rs (progress
   event "host-progress"). UI: `apps/admin/src/publish/hosts.ts`,
   `HostPublish.tsx`, inside `DesktopPublishPanel`. Tests use a fake
   host server on 127.0.0.1 (`src/hosts/tests.rs`). `scripts/fake-tauri.js`
   runs app-only screens in a plain browser (check:builder uses it; also
   handy for screenshots). CI `check` limit raised to 45 minutes; on #49
   it took 21 minutes (with a fresh Rust cache). Never tried against a real host (no account here):
   if the owner's first real publish fails, expect a small API detail.
   ~~F059 Publish by FTP or SFTP~~ **built, passes** (PR #50, branch
   `f059-ftp-sftp`, stacked on #49). See DECISIONS "F059". How it fits:
   `crates/crust-desktop/src/ftp.rs` (settings, `.crust/ftp-sent.json`
   memory, `plan`, `run`), `ftp/ftp_remote.rs` (suppaftp, FTP/FTPS),
   `ftp/sftp_remote.rs` (russh + russh-sftp; server key remembered in
   `FtpSettings.host_key`); `hosts.rs` has `HostKind::Ftp`,
   `Connection.ftp`, `connect_ftp`, `resend_all`; commands
   `host_connect_ftp`, `host_resend_all`. UI: `FtpDialog`,
   `PasswordDialog` in `HostPublish.tsx`. Tests start real FTP/FTPS
   (libunftp) and SFTP (russh server) servers in `ftp/tests.rs`.
   `scripts/fake-tauri.js` takes host "ftp" / "ftp-plain". Screenshots
   design/f059-*.png (made with Playwright + fake-tauri). CI `check`
   took 28 of its 45 minutes on #50 (FTP/SFTP crates added ~5 min).
   ~~F060 First run~~ **built, passes** (PR #51, branch
   `f060-first-run`, stacked on #50). See DECISIONS "F060". How it
   fits: `apps/admin/src/first-run/` (`first-run.ts`: `isFirstRun`,
   `makeFirstSite`, `landInBuilder`; `FirstRun.tsx` the screen;
   `arrival.ts` the one-time "open To replace" flag read by
   `placeholders/Checklist.tsx`); `desktop.ts` `launchDesktop` decides
   welcome screen or site, `main.tsx` renders one or the other. The
   fake app for tests moved to `sites/fake-app.ts`. `fake-tauri.js` takes
   `firstRun: true`. The window self-check (`self_check.js`) goes
   through the welcome screen first (Blank), so CI covers it; CI gives
   it its own Crust folder (`$RUNNER_TEMP/crust-home/crust-site`),
   because other folders beside the site count as sites.
   **CI time warning:** on #51 the `check` job took 41 of its 45
   minutes (a cold Rust cache after the FTPS fix; #50 took ~5 with a
   warm one). If F061 adds Rust (tauri-plugin-updater), expect it to
   cross 45: improve the `target/` cache or raise the limit, log it in
   DECISIONS and mention it to the owner (free minutes).
   **F059 CI fix (on #50):** FTPS connections that break off are tried
   up to three times (libunftp switches to TLS late); see DECISIONS
   F059, last bullet.
   ~~F061 Updates built in~~ **built, passes** (PR #52, branch
   `f061-updates`, stacked on #51). See DECISIONS "F061". How it fits:
   `crates/crust-desktop/src/updates.rs` (`Updates`: check/download/
   install_ready over tauri-plugin-updater; feed address and public key
   built in at release, `CRUST_UPDATE_URL`/`CRUST_UPDATE_PUBKEY` at start
   only in debug builds; installs on `RunEvent::Exit`), tests in
   `src/updates/tests.rs` (fake downloads site on 127.0.0.1, keys made
   with the `minisign` crate, plus one file signed by the real `tauri
   signer`). Window: `apps/admin/src/updates/` (`updates.ts`: API,
   `Updater` state, once-a-day timing; `UpdateNotice.tsx`: banner on the
   Pages and Sites screens, Crust card on Sites). Release:
   `scripts/updates-site.ts` (feed + download page), what's new in
   `crates/crust-desktop/whats-new.json` (bump with the version in
   tauri.conf.json), Desktop installers workflow "Put on the downloads
   site", new "Make update key" workflow, owner guide
   `docs/setup-updates.md`. `fake-tauri.js` takes `update: "available"`.
   The window self-check asks `update_status`/`update_check` (CI has no
   key, so "off"). Tests turn on tauri's `test` feature, so `cargo test`
   rebuilds the tauri crate once more than `cargo build` (~1 min of CI).
   ~~F062 Premium templates in the gallery~~ **built, passes** (PR #53,
   branch `f062-premium-templates`, stacked on #52). Owner picked A of
   https://claude.ai/artifact/B53eSPBXNaCJmAL6DNUeQs. See DECISIONS
   "F062". How it fits: `apps/admin/src/templates/catalogue.ts`
   (`readCatalogue`, `loadCatalogue`, `catalogueSource`;
   `STORE_CATALOGUE_URL` is null until the store exists: **F063 must set
   it** to the store's catalogue address); `TemplatesScreen.tsx`
   (`PremiumGroup`, `PremiumDetail`, `openInBrowser`); Rust command
   `open_link` (https only) in lib.rs. Catalogue format in docs/spec.md:
   **F063's store writes exactly this file.** Example catalogue in
   `apps/admin/public/sample-catalogue/` (regenerate with `npm run build
   && node scripts/sample-catalogue.mjs`), shown at
   `#/templates?examples`. check:builder covers three premium screens.
   **Next: F063 Store site** (Milestone 7, docs/milestone-7.md; design
   snapshot first; done_check `npm test -- store && npm run check:a11y
   && npm run check:perf`). It writes the catalogue file F062 reads. Open proposals worth
   raising: "App wording", "Browser copies in the app" (found with
   F060: unsaved colours/drafts are shared between sites in the app),
   `.htaccess` redirects for FTP hosts.
   Owner-facing notes still open: Pagefind brings minicbor
   (BlueOak-1.0.0) and Tauri brought MPL-2.0 packages (DECISIONS
   "F056"), owner told, no answer yet. F058/F059 never tried against a
   real host account. F061 never tried with a real release (needs the
   update key and a ~150-minute installers run; owner's call).
2. ~~Write Milestones 6 and 7~~ done 2026-10-31 (F054–F068; F054 depends
   on F048 so M6 can start while F053 waits for the owner).
   **F054 Content store done and merged** (PR #43). After F053:
   **F055 Desktop app shell** (Tauri 2; the app
   gives LocalStore a Folder backed by Tauri file commands; see
   `apps/admin/server/local-store.ts` and DECISIONS "F054").
3. ~~Review the 48 `needs_review` features~~ done 2026-10-31: all have
   `reviewed: true` + `review_note`; 12 fixes in DECISIONS.md
   Proposals "From the review"; page for the owner
   https://claude.ai/artifact/53YM8oVKV9XrECZJSNHo1J
   (`design/review-2026-10-31.html`). Owner chose A (2026-11-01, "go
   with all your recommendations"): **F069 Review fixes built and
   merged** (PR #44), done_check exit 0. Fixes 11–12
   ride with the next template work. Leftover: the "+" between sections
   overlaps the Section toolbar slightly (DECISIONS F069).
4. ~~Live site publish~~ checked: run 3 succeeded, site up.

## Archived 2026-11-05 (from HANDOVER "Last updated")

Last updated: 2026-11-04 (Jakarta), branch `ccr-d50f7e80-weuq18`. **All
review-round audit fixes are merged to main** (PRs #70–#77) except the last
small batch (PR for commit cd2986a: F062, F063, F071, F078 re-check fixes and
ten Passes; if it is not merged, open or merge it first, CI must be green).
Claude ran the impeccable and taste skills over all 27 features (pre-check
page https://claude.ai/artifact/8dZtVHYbMurMgcgXhYauJb) and, at the owner's
word ("Follow whatever impeccable skill says"), recorded `reviewed: true` for
F053, F056, F057, F058, F059, F060, F064, F066, F068, F069, F070, F072, F073,
F074, F076, F077, F079, F081, F082, F084. **Still open for the owner:** F055,
F062, F063, F071, F078 (re-checked after fixes, pass pending), F075 (motion
feel), F080 (library panel, focal point). Decisions taken on his behalf are in
DECISIONS "Owner's answers to the open list". Not done, needs the owner:
F068 approval (the name to sell under and a public contact email, then
`LEGAL` in scripts/store/legal.ts), "publish the store" and the live site
(only on his word), a real-device try of the desktop app and real hosts.
Earlier: 2026-11-03 ~23:45 (Jakarta), branch
`ccr-d50f7e80-weuq18` (restarted from main after PR #69 merged; F068
only). Last feature: **F068 Licence, terms and refunds built, passes,
wording is a draft** (DECISIONS "F068"). How it fits:
`scripts/store/legal.ts` (`LEGAL` settings: `approved`, `seller`,
`contact`, `refundDays`; `licencePage`/`termsPage`/`refundsPage`;
`buyLegalLine` under every buy button via `afterBuy` in model.ts;
`legalGate` in `checkout-check.ts` refuses live mode until approved);
footer column "Buying"; "Read the full licence" on template pages. Tests:
`scripts/store/store-legal.test.ts`. When the owner approves: set `LEGAL`
(date, seller, contact), run `npm run build:store`, commit the pages.
**Next: nothing unbuilt.** Ask the owner what comes next (Milestone 8
plan is docs/milestone-8.md; check `npm run next`).

## Checkpoint (closed 2026-11-06: owner confirmed the app opens) (2026-11-06, Mac app fix waiting for the owner's try)

Carry on from here instead of picking a feature.

- **Cause found (DECISIONS 2026-11-06 "Mac app won't open"):** the Mac
  installer's app was "not signed at all" as a bundle, so macOS knew it by a
  random name, and Crust touches Documents before its window opens. Owner:
  Apple chip, macOS 27.2, nothing blocked in Privacy & Security.
- **Fixed in d28ca57:** `bundle.macOS.signingIdentity: "-"` (free ad-hoc
  signature) and `open_sites_or_fallback` in crates/crust-desktop/src/lib.rs
  (sites go to the app's data folder if Documents can't be used). Tests added.
- **Launch test (desktop-smoke.yml, run 42158333443) passed:** a fresh
  download shows Apple's "Crust Not Opened" box (expected without a $99
  Developer ID, the owner's call); after "Open Anyway" the welcome screen
  shows and macOS names the app `app.crust.desktop`.
- **Mac installer for the owner:** desktop-release.yml run 42159771953
  (mac only, not on the downloads site), from this branch. Give him the
  run's artifact link and the "Open Anyway" steps; wait for his try.
- **Then:** remove the temporary `push` trigger from desktop-smoke.yml,
  CHANGELOG/PROGRESS, crust-finish. PR #81 carries all of it.
- **Review round two** (page: https://claude.ai/artifact/H27p62B6N3YTjLbLAz8Wxp,
  no answers stored there): still open F075 (his phone test) and F078 (his
  call: pass as is, tab stop only when the table overflows, or a "no speech"
  tick, which needs a migration). F055's "GitHub" wording (about 70 strings)
  waits until he has tried the app.

## F087 handover note (moved 2026-11-06)

**F087 built (2026-11-06)**: `apps/admin/src/page-first/`:
`PageFirstWatcher` (in `BuilderRoot`: fit width on Desktop, min 1024;
right panel shown only while something is selected or a panel mode is
on), `store.ts` (panel mode `next`/`page`/null; Next steps per site in
localStorage, `markNewSite()` from the welcome screen), `SettingsButton`
beside the page switcher, `SettingsPanel` (Puck `fields` override).
No hash → Home in the editor; `#/` is still the Pages list. DECISIONS "F087".
Next: **F088 Add section, by picture** (Sonnet), design snapshot first:
"+ Add section" opens the layout gallery in the Add panel, single blocks
under it as "Add an element", keyboard alternative for every drag.

**F088 built (2026-11-06)**: `apps/admin/src/layouts/AddSectionPanel.tsx`
is the Add panel (pictures, search, categories, "Add an element" under it);
the "+" bars call `setAddAt` then switch to the Add plugin; the dialog
stays as "See larger". DECISIONS "F088".
Next: **F089 One-row section toolbar** (Sonnet), design snapshot first.

## F089 notes (archived 2026-11-10)

**F089 built (2026-11-06)**: `SectionToolbar` in `apps/admin/src/sections/editing.tsx`
is one row (Section, Style, Layout, Move, More); DECISIONS "F089".
Next: **F090 Type on the page** (Opus), design snapshot first.

## F090 notes (archived 2026-11-10)

**F090 built (2026-11-10)**: `apps/admin/src/inline-text/` (`withInlineText`, store,
CSS); `RichTextEditor` has `floating`/`autoFocus`; Enter and the bar button in
`keyboard/KeyboardEditing.tsx`; DECISIONS "F090".
Next: **F091 Pages panel** (Sonnet), design snapshot first.

## F085 to F092 notes (archived 2026-11-10)

## Next

### Milestone 9 "Friendly app" (approved 2026-11-06)

Owner: "Go with your recommendation" + React Bits look with light and dark
mode. Features F085–F093 in features.json; plan in docs/milestone-9.md;
snapshot of the direction: https://claude.ai/artifact/EHnrnPwVaMRv9GRGpaXWLx.
React Bits code can't be used (MIT + Commons Clause): aesthetic only
(DECISIONS 2026-11-06).

**F085 built**: tokens in `apps/admin/src/app-theme/app-theme.css`; use
`--app-*` for every new colour (the guard test fails on raw colours).
**F086 built**: `apps/admin/src/app-frame/` (top bar, `EditorBar`,
`railPlugins`, `useAutosave`); DECISIONS "F086".
**F087 built**: `apps/admin/src/page-first/` (see DECISIONS "F087").
**F088 built**: Add panel with layout pictures (DECISIONS "F088").
**F091 built**: `apps/admin/src/pages-panel/`; DECISIONS "F091".
**F092 built (2026-11-10)**: `apps/admin/src/styles-panel/` (`StylesPanel`, `SiteSettingsSheet`,
`StylesPanelContext` fed by App.tsx's edit route); reuses the Site settings controls, which are now
exported from `settings/SiteSettings.tsx`; DECISIONS "F092".
Next: **F093 Words and accessibility sweep** (Sonnet).
PR #81 (review fixes, Mac app fix, redesign research, F085–F088) is
still open for the owner to merge; after the merge, restart the branch
from main.
Still waiting on him: F075 (phone test) and F078 (his call) from review
round two (https://claude.ai/artifact/H27p62B6N3YTjLbLAz8Wxp).

0000. **Audit fix queue (2026-11-25, owner: "keep going", Haiku for research, Sonnet to build).** Merged: A303, A209, A105, A110, A103. **PR #117 (A006) is open**; its merge is automatic. **Five fixes are built but not sent** as patches in `docs/audit/pending-patches/` (1-A309, 2-A206, 3-A004, 4-A307, 5-A308). One per PR, in that order, after the previous merge: `git fetch origin main && git merge --no-edit origin/main`, `git am --3way docs/audit/pending-patches/<file>` (their audit-touch-targets.test.ts shares one file with the A006 commit, resolve if needed; check `npm run typecheck`, the agents' worktrees did not catch a type error), mark the finding fixed in `docs/audit/findings.json`, add a CHANGELOG line, `scripts/verify.sh`, delete the patch file, push, PR, subscribe. Never send them together. Then the rest of the open S3 findings (`status: open` in findings.json: A003, A005, A007, A008, A104, A109, A111, A112, A113, A203, A205, A208, A306, A310 etc.). **Owner's calls, do not build:** A310 (3 options in PROGRESS), A207 (pre-filled Cloudflare token link, untested; Rust change), A100/A106 (wait for his Mac check). Agents' worktrees are in `.claude/worktrees/` (ignored locally); the patches are the durable copy. Sub-agent tip: worktrees have no node_modules, so they ran vitest with a config outside the repo (`server.fs.strict=false`), and they said typecheck was clean when it was not.

## Milestone 11 and the app overhaul notes (archived 2026-12-04)

## Now: Milestone 11, a 2030 look (owner, 2026-11-26)

F102 to F106 are in features.json; stages in `docs/milestone-11.md`. Direction page:
https://claude.ai/artifact/C93V5H6BpNAWySF4iJRyva.
- **F102 Matte look**: built, waits for his review (snapshot https://claude.ai/artifact/SbLi5p1HKEUjVGeZNtZQTy, DECISIONS "F102").
- **F103 Hero and reveal blocks**: built 2026-12-02 (Opus, owner allowed), waits for his review (snapshot
  https://claude.ai/artifact/2ah2Gng9H9nUER92N36NMx, DECISIONS "F103"). Code: `packages/blocks/src/showpieces.tsx` (ImageReveal,
  MovingWords, still CSS), the moving parts and the hero ease in `motion.ts`, Showpieces layouts in `layouts-v2.ts`.
- **F104 Sideways gallery and pinned story**: built 2026-12-03 (Opus, owner allowed), waits for his review (snapshot
  https://claude.ai/artifact/G63KPfRZa9h8YnGn5qurVU, DECISIONS "F104"). Code: `sideways-pinned.tsx` (blocks), `sideways-pinned-css.ts`
  (still + moving CSS; no imports, or motion.ts gets an import cycle under tsx), layouts `show-sideways`, `show-story`.
- **F105 Showcase template**: built 2026-12-03 (Opus), waits for his review (DECISIONS "F105"). Code: `scripts/starter-templates/showcase.ts`,
  `templates/showcase.crust` (`npm run build:starters`). Not in `store/list.json` yet (his call).
- **F106 Showcase site**: built 2026-12-03 (Opus), waits for his review (DECISIONS "F106"). Stillwater, hosted at
  https://crust-showcase.pages.dev via the hand-started "Publish showcase" workflow (dispatch on main after the PR merges).
  Code: `scripts/showcase/` (site.ts, build.ts → `showcase/content`, fetch-photos.ts), `showcase/photos.json` (17 Burst photos, credited
  on /photos; downloaded at publish, never committed). Owner, 2026-12-03: "just use the Shopify Burst"; "If the license doesn't
  allow it, we can replace it in the future."
- **Milestone 11 is fully built.** Proposals waiting on him: link the showcase from the home page; Showcase in `store/list.json`.

## App overhaul (owner, 2026-12-03, design only, nothing approved yet)

He asked for an end-to-end redesign "without looking at how the app looks now", then "take reference from yootheme page builder".
**He chose Sidebar studio** ("Go with Sidebar studio, draw the remaining screens"; DECISIONS "App overhaul").
Core screens https://claude.ai/artifact/GJSowQG4x5KXFmfyi6PzVJ; remaining screens and the nine-stage rollout plan
https://claude.ai/artifact/L8fx2pEZUjjG5bAWLkfPLb. Waiting for his "add them" before adding the stages to features.json.


- 2026-12-17: F127 Community (PR #163), F129 Writer and the button-gap fix (Columns width "Fit content", option A) merged via PRs #163–#165.

- **F131 Stay done (2026-12-18):** "Wren Hollow" guesthouse, 7 pages + 5 posts, look Hedgerow · Hedge (dark green, chartreuse). Review fix by Opus: The Loft photo shows a single bed, so the Loft is now the single room (£78). Known: Latest posts "All posts" link has no colour rule (browser blue on dark looks); Stay works around it, a one-line CSS fix is proposed in DECISIONS (do it in F130). Room photos are heritage-house rooms (Kelmscott, Jack London's Cottage).

- **F145 Design, part two done (2026-12-24, PR #189), passed by him the same day:** special pages, shared sections and templates in Design, theme packs in
  Ready-made styles. DECISIONS "F145".

   - **Admin redesign:** he chose A, "clear rooms", and approved the eight steps (2026-12-24): F142 to F149, plan in `docs/admin-redesign.md`,
     drawn on https://claude.ai/artifact/QacXLBECMEUHf8jd9hA33e. All eight are built. **He hasn't tested any step** (his earlier passes in chat were
     not tests) and said: finish everything, run a full end-to-end test, he tries it all at the end. So test the
     whole admin (every screen, phone, dark, keyboard, desktop app), fix what comes up, then give him one short list to try. F148 and F149
     are both in PR #192: he asked to save everything for a clear while F148's CI still ran. **The end-to-end test hasn't started.** It covers: every
     room in the web and desktop app; create, edit, move and delete a page and a post; design, settings, photos, publish; phone, dark, keyboard.
     `scripts/audit/capture.mjs` and `scripts/check-builder-a11y.mjs` have mocked data to start from. Code for F148:
     `pages-panel/PagesPanel.tsx` (the list), `posts/PostList.tsx`, `thumbs/` (the small pictures). F149: `media/MediaPanel.tsx`, `media/where-used.ts`.
