# Handover

The one file a new Crust session reads to pick up the work. Keep it
short (under ~150 lines): update "Now" and "Where things stand" when a
feature is finished, and move the finished feature's notes to
docs/archive/handover-history.md.

**Start of every session (and after every `/clear`):** the `crust-start`
skill (`.claude/skills/crust-start/SKILL.md`). While building:
`crust-lean`. Finishing: `crust-finish` (it holds the "Ready to clear"
message the owner asked for every time). Content JSON: `crust-content-format`.

The message after every `/clear` stays the same: "Read HANDOVER.md on
branch <branch> and continue".

Last updated: 2026-12-25 (logo picked, "Pause motion" live in the footer, dashboard half built); branch `ccr-d50f7e80-weuq18`.

## Checkpoint (2026-12-25): F150, BoardUI base and dashboard, is started

- He said yes to all six screens in BoardUI: F150 to F154 are in features.json. Prototype code: design/dashboard-boardui-2026-12-25.
- **Logo picked (2026-12-25):** A4 Quarters in lime #D2FF3C and black #11140A. Files: `brand/logo/`, drawn by `node brand/build.mjs`; `brand/icons.py`
  (Pillow) makes the desktop icons and favicon. Kit page: https://claude.ai/artifact/HjLeqqHxny23mChqHzbR8s (design/brand-kit-2026-12-25). Icons are swapped in the editor, website and desktop app; screens are not restyled yet.
  Editor accent: lime marks where you are, main buttons are black (dark look: lime button, black words). Never lime text on white.
- **Done (local commit "F150 in progress", not pushed until PR #200 has merged and the tests pass):** `#/` is the dashboard, Pages is `#/pages`. BoardUI parts are
  in `apps/admin/src/boardui` (README there), the screen in `apps/admin/src/dashboard`. Checked by eye in light, dark and phone with made-up API answers.
  `BoardScreen` puts the stylesheet on the page only while a BoardUI screen is open, so it never reaches the editor's canvas.
- **Left for F150:**
  1. 12 tests still expect Pages at `#/` (app-frame, editor-alone, site-menu, page-first, pages, phone-sheet, publish-shortcut, tidy-up): update them. Also
     `scripts/e2e/{publish,phone,trouble,checklist,keyboard,desktop}.ts`, `scripts/check-builder-a11y.mjs` (add the dashboard, also phone and dark) and `scripts/audit/capture.mjs`.
  2. New tests: `dashboard/` (figures and screen) and one that the BoardUI sheet leaves the page with the screen.
  3. Restyle the menu and top bar through `--app-*` in app-theme.css: neutral ink, lime #D2FF3C for the current item, black Publish (lime in dark) instead of
     yellow, Inter, Remix icons, the Quarters mark in the menu's head. app-theme-contrast, app-look and fonts tests follow.
  4. Phone: the four figures in two columns; the changes table runs off the side, so show a list there. "Dashboard" is tight in the six-item bar.
  5. Check the desktop app's All sites and that no BoardUI style is in the editor's canvas; then done_check, DECISIONS, CHANGELOG, own PR.
- `@remixicon/react` stays pinned to 4.8.0 (later versions have a licence we can't use). No visitor numbers.

## Now: finish F139 with him, then the client mode settings, one step at a time, waiting for his "ok" after each

1. **F139** Google sign-in: **his setup is done** (all 4 steps, 2026-12-23); the live sign-in page shows Google and the email code.
   - Built: "Your sign-in has run out" replaces the wrong "check your connection" (DECISIONS "F139"). `passes` is still false.
   - Open: he said "ok" to a test save, but GitHub shows no save from him since 2026-11-24. Ask him to save and publish once, signed in with
     Google, and look for the commit on `main` and the "Publish site" run. Then set `passes: true` and finish.
   - Open: his Google address differs from his Claude account's address. Ask whether he added it to the Crust admin policy or it was there
     already; every address he signs in with has to be in `OWNER_EMAIL` (item 2). Never write his addresses in this public repository.
   - After F139: guide him one step at a time through docs/setup-client-mode.md (item 2), waiting for his "ok" after each.
   - **Admin redesign (F142 to F149) and the end-to-end test are done** (DECISIONS "End-to-end test"; `npm run check:e2e`). He got a list of eight
     steps to try himself. Claude ran all eight on a copy (`scripts/e2e/checklist.ts`) and fixed two things; he hasn't said he tested any step yet. Record a Pass only when he says he tested it.
   - **Home page and inner pages are live** (published and checked 2026-12-24: all 20 pages, and a wrong address gives "Page not found"): https://crust-home.pages.dev. Nothing left to
     do there except wait for his notes.
   - Home page code: `home/page`, `scripts/home-pages.mjs`, `scripts/build-home.mjs`; tests `scripts/home-site.test.ts`. Run "Publish home"
     again after a new desktop version or template. Not tried on a real older phone. DECISIONS "Home page redesign".
     "Pause motion" sits in the footer, not the header (his choice, 2026-12-25).
   - **The name is cRust** (owner, 2026-12-24), changed everywhere people read it (DECISIONS "The name is written cRust" lists what stays). The store was published again with it on 2026-12-25 (his yes). The desktop app and its downloads page still say "Crust" until the next version: ask him first.
2. **F141 client mode** is built (DECISIONS "F141"). It switches on with two settings only he can make (docs/setup-client-mode.md). When he
   says "done": the editor has to be deployed once more (any merge to main does it), then check that he still gets the builder and that
   People shows him as owner. Code: `apps/admin/src/client/`, `server/people.ts`, `server/client.ts`.
3. **Waiting for his review:** F136 guided start, F137 sample words, F138 one Undo, F140 version history, F141 client mode, F142 to F149 the admin redesign (DECISIONS by id).
4. **Desktop app:** 0.1.3 is out. F136, F137, F138 and F140 come with the next version: ask him before releasing it.
- **New look and dashboard (his words, 2026-12-25):** after signing in, show a dashboard with a summary of the website first, and use BoardUI's own components (buttons, every
  component). Working prototype: https://claude.ai/artifact/NMu6LHGojRbCu1nm5BaLUi (source `design/dashboard-boardui-2026-12-25`). BoardUI's free repo is MIT; it brings
  Tailwind 4, React Aria, Remix icons. Its greys and button blue miss WCAG AA; `app.css.txt` has the token fix (axe clean, light and dark). All six menu screens are in it (he asked for Photos, Design and Settings too). Pages and Posts use the list beside a
  large preview (option B of https://claude.ai/artifact/54xGDTrR2zo5HcwkEfvxLB). **Waiting for his go on the prototype**, then add the items and build: shell and dashboard first, then the rest.
- **Brand identity (he asked, 2026-12-25):** three logo directions, https://claude.ai/artifact/FPvQ7QGcj1mhfCSaxTHDa8 (source `design/brand-directions-2026-12-25`):
  A the crimp (Claude's pick), B the layers, C the blocks. **Waiting for A, B or C.** Then the full kit and the change everywhere. The admin's accent comes from it. No trademark search done.
- **The live store:** ask him before publishing again.
- **F130 audit, still open:** D-16, BC-12, BC-13 (DECISIONS "F130 second pass" and "F130, Bistro and Counsel").

Making another template:

- **How each is made:** Opus plans and reviews, Sonnet helpers build. One PR each. 6 to 8 pages, 4 to 6
  posts, one Hallmark theme mapped to a Style library look, sloplint on the rendered pages (engine-CSS findings are waived,
  DECISIONS "F131"). Project rules win: CC0 or public-domain photos, WCAG 2.2 AA, existing sections only, gaps go to Proposals.
  `git show --stat 2fff656` (F132) lists every file a new template touches.
- **Colour directions first:** show him 2 or 3 as drawn pages before building (he chose for F132 and F133).
- **Brief the helper with DECISIONS "F133"** as the model: its bands use `sectionStyles` on the starter (a template can give
  "Dark" and "Primary" sections their own colours). Set a time limit on the photo search: it took over an hour for F133.
- **Photos:** Wikimedia Commons with `source.py` (standard 1920px thumbnail; other widths get 429). No Unsplash-origin files,
  faces, logos or readable text.
- **Small shared-style notes, not fixed:** left-aligned Figures in the "boxes" look lose left padding in the first column on phones
  (`blocks-v3-css.ts`; Academy centres them); the Latest posts "All posts" link has no colour rule (`.cr-latest-all a`; templates avoid it with an
  empty label); that block sits inset from the page edge (Writer's and Gather's Home); Writer's main button has no fill.

## Waiting on the owner

- **Reviews:** `npm run next` lists what waits. All fifteen templates have passed (2026-12-22). F100 to F106 are on https://claude.ai/artifact/X3puhYhyddNqW68nRD6CHi
  (ArtifactData `list`, collection `reviews`, doc id = feature id: `verdict` pass/fix, `note`). Record each pass as
  `reviewed: true`; list each fix for him and ask before reworking. No alert arrives for answers.
- **Questions:** is the Japanese print with poem text (Portfolio, `paper-bamboo.jpg`) OK? Are hands OK in photos (Corner,
  `latte-pour.jpg`)? What does he think of the home page (https://crust-home.pages.dev)?
- **To propose:** replace the Unsplash-origin photos outside the templates (`apps/admin/public/layout-photos/sample-*.jpg`,
  `packages/blocks/src/layout-photos.ts`, `content/media/`).
- **Tries only he can do:** F061, does his installed 0.1.1 show "update ready"? If yes, add "Updates itself" back to
  `home/page` and run Actions -> Publish home. F058, publish from the app with a TEST project `crust-app-test` (never
  `crust-site`). F059, only if he has an FTP/SFTP host. The Cloudflare token link (audit A207) on his Mac. Record in DECISIONS.
- **Tokens expire around 2027-01-26:** `crust-github-preview` (Cloudflare) and `crust-admin-save` (GitHub, about 01-27).

## Side work: ISI (not Crust)

Repo `hystericmoon/isi`, live at isi-indonesia.vercel.app. Editing at /keystatic is switched on; next, he signs in and saves
a small Team bio edit, and Claude checks that the commit reached main and Vercel rebuilt. After that, the contact-form email
(docs/contact-form.md there: Resend, Turnstile, Wix DNS, Vercel env).

## Working tips

- Run `npm run build` before `npm run check:builder`: it tests the last built admin. All screens take about 18 minutes; run
  `CHECK_PART=1/3`, `2/3` and `3/3` side by side instead.
- Screenshots: photos fade in on scroll, so use `reducedMotion: 'reduce'` or they come out blank.
- `store:pictures` does not rebuild demos; to rebuild with new CSS: `npx tsx scripts/store/demos-build.ts <empty dir>`.
- Bring the branch up to date with `git merge origin/main` (force-push is denied).
- The push check runs all tests on the working folder: don't push while a helper is building in it.
- If `scripts/init.sh` fails on `gdk-3.0`, install the apt list in `.github/workflows/ci.yml`.
- Worktrees: a `node_modules` symlink breaks tsx; use a folder of per-entry symlinks.
- This session cannot delete GitHub branches (refused). 64 merged branches from October and November remain; harmless. The
  owner can delete them at github.com/hystericmoon/crust/branches.
- A session cannot start more than 10 artifact URL watches.
- App colours are `--app-*` tokens only; screen text never says "GitHub" (tests fail on both). React Bits code can't be used
  (Commons Clause).

## Model plan

The main session's model per feature. Helpers always run on Sonnet 5.6 (CLAUDE.md "Helper agents").

| Feature | Model |
|---|---|
| F142 to F149 | opus (the session's model when he approved them, 2026-12-24) |
| F136 to F141 | opus (the session's model when he approved them, 2026-12-22) |
| F130 | opus plans and reviews, up to three helpers audit (owner, 2026-12-22) |
| F134 to F135 | opus plans and reviews, two Sonnet helpers build side by side (owner, 2026-12-22) |

## Where things stand

- **main** has everything through F149; the end-to-end test and its fixes come with the PR from this branch. **One PR per feature**; the session branch is brought up to date from main after each merge.
- **Merge and publish are automatic** since 2026-11-11 (`automerge.yml`; label a PR `hold` to stop it).
- **Live site** https://crust-site.pages.dev. **Admin** https://crust-admin.pages.dev (main). Preview of the session
  branch: https://ccr-d50f7e80-weuq18.crust-admin.pages.dev (can't save).
- **Downloads** https://crust-downloads.pages.dev (0.1.3; installers on GitHub releases because Pages refuses files over 25 MiB).
- **Store** (F063-F068) is free: https://crust-store.pages.dev. All templates are free (`store/list.json`), one Licence page.
- **Repository is public** since 2026-11-03 (free CI). Never commit paid template files while public (DECISIONS "Repository public for now").
- **Free first (owner, 2026-11-11):** no budget for a domain, app signing or payments; those rows are parked in BLOCKED.md.
- **Desktop app**: a fresh download needs "Open Anyway" once (no Apple Developer ID; $99/year, his call). Mac launch test:
  Actions -> Desktop launch test (by hand).
- Licence notes: Pagefind brings minicbor (BlueOak) and Tauri MPL-2.0 packages (allowed since 2026-11-02).

## Where to find things

| What | File |
|---|---|
| Product, architecture, content format | docs/spec.md (skill `crust-content-format`) |
| Session routines | .claude/skills/crust-*/SKILL.md |
| Milestone plans | docs/milestone-*.md (latest: 12) |
| Next feature, model, review queue | `npm run next` (scripts/next-feature.ts) |
| Every feature, its done_check and status | features.json |
| Current state, what the owner should test | PROGRESS.md |
| Why things are the way they are | DECISIONS.md (search by feature id) |
| What only the owner can do | BLOCKED.md |
| User-visible changes | CHANGELOG.md |
| Older handover and progress notes, code maps per milestone | docs/archive/ |
| Audit method and results | docs/audit/ (skill `crust-audit`) |
| Setup guides for the owner | docs/setup-*.md |
