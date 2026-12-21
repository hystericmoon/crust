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

Last updated: 2026-12-18 (F132 Gather finished, second of the five Hallmark templates; next F133 Academy); branch `ccr-d50f7e80-weuq18`.

## Checkpoint: F133 Academy (2026-12-21, owner paused to clear)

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
- [ ] done_check + verify, then crust-finish. PR #see below carries the `hold` label: remove it at finish.

## Resumed 2026-12-11: applying the saved patches one PR at a time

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

## Now: Milestone 12, Sidebar studio (owner, 2026-12-03)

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

## Where Crust runs (owner, 2026-12-09)

Crust stays in cloud sessions (he considered a local Mac or Windows session and chose to stay on the cloud).
ISI side work (not Crust): repo `hystericmoon/isi`, content editor + contact form merged 2026-12-09, live at
isi-indonesia.vercel.app. Switch-on status (2026-12-09):
- Part A, staff editing: GitHub App `isi-content` (Client ID `Iv23li8vDtohyuybjtpU`, not secret) installed; 5 Vercel env vars set.
  The first Client ID value was wrong (a secret pasted in its slot); fixed, KEYSTATIC_SECRET and client secret renewed, redeployed.
  Verified: /api/keystatic/github/login redirects to GitHub with the right client_id and callback.
  **Next:** he signs in at /keystatic and saves a small Team bio edit; Claude checks the commit reached `hystericmoon/isi` main and Vercel rebuilt.
- Part B, contact-form email (Resend + Turnstile + Wix DNS + Vercel env, docs/contact-form.md): not started; do after part A.

## Waiting on the owner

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
| F122 to F130 | opus plans and reviews, one Sonnet helper at a time builds (owner, 2026-12-11) |
| F131 to F135 | opus plans and reviews, one Sonnet helper at a time builds (owner, 2026-12-11; templates asked for 2026-12-17) |

## Where things stand

- **main** has everything through Milestone 12 (F115). **One PR per feature**; the session branch is brought up to date from main after each merge.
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
| Milestone plans | docs/milestone-12.md (earlier: docs/milestone-*.md) |
| Next feature, model, review queue | `npm run next` (scripts/next-feature.ts) |
| Every feature, its done_check and status | features.json |
| Current state, what the owner should test | PROGRESS.md |
| Why things are the way they are | DECISIONS.md (search by feature id) |
| What only the owner can do | BLOCKED.md |
| User-visible changes | CHANGELOG.md |
| Older handover and progress notes, code maps per milestone | docs/archive/ |
| Audit method and results | docs/audit/ (skill `crust-audit`) |
| Setup guides for the owner | docs/setup-*.md |
