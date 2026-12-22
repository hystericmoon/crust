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
- [ ] done_check + verify, then crust-finish. PR #168 carries the `hold` label: remove it at finish.

## Now: five Hallmark templates (owner, 2026-12-17), then the audit

"Create another 5 templates. A full multi-page template, but create it with Hallmark. I want a really complex template."
Themes and plan: DECISIONS "Five Hallmark templates". F131 Stay and F132 Gather are merged; F133 Academy, F134 Bistro and
F135 Counsel follow, then **F130, the audit of all fifteen** (Design plugin skills accessibility-review, design-critique,
ux-copy; also `crust-audit`).

- **How each is made:** Opus plans and reviews, one Sonnet helper at a time builds (owner). One PR each. 6 to 8 pages, 4 to 6
  posts, one Hallmark theme mapped to a Style library look, sloplint on the rendered pages (engine-CSS findings are waived,
  DECISIONS "F131"). Project rules win: CC0 or public-domain photos, WCAG 2.2 AA, existing sections only, gaps go to Proposals.
  `git show --stat 2fff656` (F132) lists every file a new template touches.
- **Colour directions first:** show him 2 or 3 as drawn pages before building (he chose for F132 and F133).
- **Photos:** Wikimedia Commons with `source.py` (standard 1920px thumbnail; other widths get 429). No Unsplash-origin files,
  faces, logos or readable text.
- **Notes for F130:** the Latest posts "All posts" link has no colour rule (`.cr-latest-all a`; templates avoid it with an
  empty label); that block sits inset from the page edge (Writer's and Gather's Home); Writer's main button has no fill.

## Waiting on the owner

- **Reviews:** `npm run next` lists what waits. F100 to F106 are on https://claude.ai/artifact/X3puhYhyddNqW68nRD6CHi
  (ArtifactData `list`, collection `reviews`, doc id = feature id: `verdict` pass/fix, `note`). Record each pass as
  `reviewed: true`; list each fix for him and ask before reworking. No alert arrives for answers.
- **Questions:** is the Japanese print with poem text (Portfolio, `paper-bamboo.jpg`) OK? Are hands OK in photos (Corner,
  `latte-pour.jpg`)? What does he think of the home page (https://crust-home.pages.dev)?
- **To propose:** replace the Unsplash-origin photos outside the templates (`apps/admin/public/layout-photos/sample-*.jpg`,
  `packages/blocks/src/layout-photos.ts`, `content/media/`).
- **Tries only he can do:** F061, does his installed 0.1.1 show "update ready"? If yes, add "Updates itself" back to
  `home/content` and run Actions -> Publish home. F058, publish from the app with a TEST project `crust-app-test` (never
  `crust-site`). F059, only if he has an FTP/SFTP host. The Cloudflare token link (audit A207) on his Mac. Record in DECISIONS.
- **Tokens expire around 2027-01-26:** `crust-github-preview` (Cloudflare) and `crust-admin-save` (GitHub, about 01-27).

## Side work: ISI (not Crust)

Repo `hystericmoon/isi`, live at isi-indonesia.vercel.app. Editing at /keystatic is switched on; next, he signs in and saves
a small Team bio edit, and Claude checks that the commit reached main and Vercel rebuilt. After that, the contact-form email
(docs/contact-form.md there: Resend, Turnstile, Wix DNS, Vercel env).

## Working tips

- Run `npm run build` before `npm run check:builder`: it tests the last built admin.
- Screenshots: photos fade in on scroll, so use `reducedMotion: 'reduce'` or they come out blank.
- `store:pictures` does not rebuild demos; to rebuild with new CSS: `npx tsx scripts/store/demos-build.ts <empty dir>`.
- Bring the branch up to date with `git merge origin/main` (force-push is denied).
- The push check runs all tests on the working folder: don't push while a helper is building in it.
- If `scripts/init.sh` fails on `gdk-3.0`, install the apt list in `.github/workflows/ci.yml`.
- Worktrees: a `node_modules` symlink breaks tsx; use a folder of per-entry symlinks.
- A session cannot start more than 10 artifact URL watches.
- App colours are `--app-*` tokens only; screen text never says "GitHub" (tests fail on both). React Bits code can't be used
  (Commons Clause).

## Model plan

Default since 2026-11-10: Sonnet and Haiku only, except where he allows Opus, as here.

| Feature | Model |
|---|---|
| F122 to F130 | opus plans and reviews, one Sonnet helper at a time builds (owner, 2026-12-11) |
| F131 to F135 | opus plans and reviews, one Sonnet helper at a time builds (owner, 2026-12-11; templates asked for 2026-12-17) |

## Where things stand

- **main** has everything through F132. **One PR per feature**; the session branch is brought up to date from main after each merge.
- **Merge and publish are automatic** since 2026-11-11 (`automerge.yml`; label a PR `hold` to stop it).
- **Live site** https://crust-site.pages.dev. **Admin** https://crust-admin.pages.dev (main). Preview of the session
  branch: https://ccr-d50f7e80-weuq18.crust-admin.pages.dev (can't save).
- **Downloads** https://crust-downloads.pages.dev (0.1.2; installers on GitHub releases because Pages refuses files over 25 MiB).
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
