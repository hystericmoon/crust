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

Last updated: 2026-12-03 (F104 merged; F105 PR #129; F106 built; app overhaul designs waiting on him); branch `ccr-d50f7e80-weuq18`.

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

## Waiting on the owner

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

## Working tips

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

## Model plan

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

## Where things stand

- **main** has everything through PR #126 (F102). **One PR per feature**; the session branch is brought up to date from main after each merge.
- **Merge and publish are automatic** since 2026-11-11 (`automerge.yml`; label a PR `hold` to stop it).
- **Live site** https://crust-site.pages.dev. **Admin** https://crust-admin.pages.dev (main). Preview of the session
  branch: https://ccr-d50f7e80-weuq18.crust-admin.pages.dev (can't save).
- **Downloads** https://crust-downloads.pages.dev (0.1.2; installers on GitHub releases because Pages refuses files over 25 MiB).
- **Store** (F063-F068) is free: https://crust-store.pages.dev. Three free templates, one Licence page.
- **Repository is public** since 2026-11-03 (free CI). Never commit paid template files while public (DECISIONS "Repository public for now").
- **Free first (owner, 2026-11-11):** no budget for a domain, app signing or payments; those rows are parked in BLOCKED.md.
- **Desktop app**: a fresh download needs "Open Anyway" once (no Apple Developer ID; $99/year, his call). Mac launch test:
  Actions -> Desktop launch test (by hand).
- **Review round**: https://claude.ai/artifact/C3czUd4fpf5Qz6t2WqAkwZ (PROGRESS.md "Waiting on the owner" says how to read the
  answers). Check it at the start of a session: record each `pass` as `reviewed: true` (with his note as `review_note`), list each
  `fix` for him and ask before reworking.
- Licence notes: Pagefind brings minicbor (BlueOak) and Tauri MPL-2.0 packages (allowed since 2026-11-02).

## Where to find things

| What | File |
|---|---|
| Product, architecture, content format | docs/spec.md (skill `crust-content-format`) |
| Session routines | .claude/skills/crust-*/SKILL.md |
| Milestone plans | docs/milestone-11.md (earlier: docs/milestone-*.md) |
| Next feature, model, review queue | `npm run next` (scripts/next-feature.ts) |
| Every feature, its done_check and status | features.json |
| Current state, what the owner should test | PROGRESS.md |
| Why things are the way they are | DECISIONS.md (search by feature id) |
| What only the owner can do | BLOCKED.md |
| User-visible changes | CHANGELOG.md |
| Older handover and progress notes, code maps per milestone | docs/archive/ |
| Audit method and results | docs/audit/ (skill `crust-audit`) |
| Setup guides for the owner | docs/setup-*.md |
