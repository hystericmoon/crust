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

Last updated: 2026-12-28 (own addresses and security headers; F152 done); branch `ccr-d50f7e80-weuq18`.

## Waiting for his yes: publish the three public sites (2026-12-28)

Own addresses, sharing tags and security headers are built (DECISIONS 2026-12-28) but live only after Actions -> Publish home, Publish store and Publish downloads page, run on `main`.
The downloads page then also says "cRust" instead of "Crust". After each, check the live `_headers`, robots.txt and sitemap.xml.

## Next to build: F155, the home page in lime and black (F150 dashboard, F151 Pages and Posts, F152 Photos are done)

- He said yes to all six screens in BoardUI: F150 to F154 are in features.json. Prototype code: design/dashboard-boardui-2026-12-25.
- **Logo picked (2026-12-25):** A4 Quarters in lime #D2FF3C and black #11140A. Files: `brand/logo/`, drawn by `node brand/build.mjs`; `brand/icons.py`
  (Pillow) makes the desktop icons and favicon. Kit page: https://claude.ai/artifact/HjLeqqHxny23mChqHzbR8s (design/brand-kit-2026-12-25). Icons are swapped in the editor, website and desktop app; the website's pages are not restyled in the brand yet.
  Editor accent: lime marks where you are, main buttons are black (dark look: lime button, black words). Never lime text on white.
- **From F150:** BoardUI parts are in `apps/admin/src/boardui` (README there). `BoardScreen` puts their stylesheet on the page only while such a screen is open, so it
  never reaches the canvas. Old screens are in black and lime through `--app-*` (app-theme.css). Icons are Remix, font Inter.
- **From F151 and F152:** `apps/admin/src/browse/` has the list beside one chosen thing (`useBrowse`, `parts.tsx`, `testing.ts`). Delete questions: `ConfirmDelete` in
  `pages/PageActions.tsx`. Photos: `media/MediaPanel.tsx` (grid, tabs, saving), `PhotoDetail.tsx`, `filters.ts` (tabs, what counts as a logo). In e2e scripts and checks
  use `[data-pick]` and `[data-detail]`. A button's spoken name must start with the words on it ("Edit page: Home"), or check:builder fails.
- **How F153 and F154 go:** draw each screen in `BoardScreen` with BoardUI's parts, following the prototype; add its folder as an `@source` in
  `boardui/board.css`. `npm run check:builder` can run in three parts side by side (`CHECK_PART=1/3`), `scripts/e2e/*.ts` three at a time.
- **F155 now (his order), then F153:** the home page opens in lime and black (DECISIONS "Hands in photos, and the home page"). Pictures and the rough
  mockup script: `design/home-lime-2026-12-25` (it recolours the live page; build a proper look in `home/page`). Then run Actions -> Publish home.
- Photos in templates: hands are OK, faces are not (owner, 2026-12-25).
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
   - **Home page and inner pages are live** (published and checked 2026-12-24: all 20 pages, and a wrong address gives "Page not found"): https://crust.hahostudio.id. Nothing left to
     do there except wait for his notes.
   - Home page code: `home/page`, `scripts/home-pages.mjs`, `scripts/build-home.mjs`; tests `scripts/home-site.test.ts`. Run "Publish home"
     again after a new desktop version or template. Not tried on a real older phone. DECISIONS "Home page redesign".
     "Pause motion" sits in the footer, not the header (his choice, 2026-12-25).
   - **The name is cRust** (owner, 2026-12-24), changed everywhere people read it (DECISIONS "The name is written cRust" lists what stays). The store was published again with it on 2026-12-25 (his yes). The desktop app and its downloads page still say "Crust" until the next version: ask him first.
2. **F141 client mode** is built (DECISIONS "F141"). It switches on with two settings only he can make (docs/setup-client-mode.md). When he
   says "done": the editor has to be deployed once more (any merge to main does it), then check that he still gets the builder and that
   People shows him as owner. Code: `apps/admin/src/client/`, `server/people.ts`, `server/client.ts`.
3. **Waiting for his review:** F136 guided start, F137 sample words, F138 one Undo, F140 version history, F141 client mode, F142 to F149 the admin redesign, F150 the dashboard, F151 Pages and Posts, F152 Photos (DECISIONS by id).
4. **Desktop app:** 0.1.3 is out. F136, F137, F138 and F140 come with the next version: ask him before releasing it.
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
- **To propose:** replace the Unsplash-origin photos outside the templates (`apps/admin/public/layout-photos/sample-*.jpg`,
  `packages/blocks/src/layout-photos.ts`, `content/media/`).
- **Tries only he can do:** F061, does his installed 0.1.1 show "update ready"? If yes, add "Updates itself" back to
  `home/page` and run Actions -> Publish home. F058, publish from the app with a TEST project `crust-app-test` (never
  `crust-site`). F059, only if he has an FTP/SFTP host. The Cloudflare token link (audit A207) on his Mac. Record in DECISIONS.
- **Tokens expire around 2027-01-26:** `crust-github-preview` (Cloudflare) and `crust-admin-save` (GitHub, about 01-27).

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
| F150 to F155 | opus (the session's model when he said yes, 2026-12-25) |
| F142 to F149 | opus (the session's model when he approved them, 2026-12-24) |
| F136 to F141 | opus (the session's model when he approved them, 2026-12-22) |
| F130 | opus plans and reviews, up to three helpers audit (owner, 2026-12-22) |
| F134 to F135 | opus plans and reviews, two Sonnet helpers build side by side (owner, 2026-12-22) |

## Where things stand

- **main** has everything through F151; F152 comes with the PR from this branch. **One PR per feature**; the session branch is brought up to date from main after each merge.
- **Merge and publish are automatic** since 2026-11-11 (`automerge.yml`; label a PR `hold` to stop it).
- **Live site** https://crust-site.pages.dev. **Admin** https://crust-admin.hahostudio.id (main; behind Cloudflare Access, don't change that). Preview of the session
  branch: https://ccr-d50f7e80-weuq18.crust-admin.pages.dev (can't save).
- **Downloads** https://crust-dl.hahostudio.id (0.1.3; installers on GitHub releases because Pages refuses files over 25 MiB).
- **Store** (F063-F068) is free: https://crust-store.hahostudio.id. All templates are free (`store/list.json`), one Licence page.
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
