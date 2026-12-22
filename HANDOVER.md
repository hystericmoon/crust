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

Last updated: 2026-12-22 (template reviews recorded, guided start C chosen, Gather recoloured in Mint); branch `ccr-d50f7e80-weuq18`.

## Now: five Hallmark templates (owner, 2026-12-17), then the audit

"Create another 5 templates. A full multi-page template, but create it with Hallmark. I want a really complex template."
Themes and plan: DECISIONS "Five Hallmark templates". All five are done: F131 Stay, F132 Gather, F133 Academy, F134 Bistro, F135 Counsel.

**Next: his answers.** Every feature in `features.json` is built; no work is half done.
1. **Gather is recoloured** in Mint and teal, his choice from nine (DECISIONS "Template reviews, and new colours for Gather"). Ask for his
   Pass on F132, then F130 (the audit) can close. The live store still shows the brown one: publishing needs his yes.
2. **New desktop app release (needs his yes; asked 2026-12-22, not answered).** The download is still 0.1.2 from 2026-11-11 with three
   templates, but the store says all fifteen are "already in the app". Workflow: `desktop-release.yml`. Gather's new colours are in.
3. **Checkpoint: full builder audit from a blank site, running since 2026-12-22 15:27.** He said "run autonomously ... until you cannot do
   anything on your own", so no need to ask. Three Sonnet helpers, one area each, same rules (`docs/audit/builder-2026-12/brief.md`):
   - editor (ids ED-): blocks, moving, undo, rich text, phone width; site (SI-): pages, menu, styles, settings, templates, designs;
     content (CO-): posts, media, forms, publish panel, and the published site as a visitor.
   - Results are saved to `docs/audit/builder-2026-12/<area>.json` as each helper ends. **An area with no file there was not finished: run
     that helper again** (their working files are lost with the session).
   - Then: confirm each finding, fix what is plainly broken with a test each, draw design choices for him, retest, one PR.
4. **Guided start: he chose C** (2026-12-22, https://claude.ai/artifact/EpGJdb8GfmuEU3kLu2rcL1). Ask him to confirm adding it to
   `features.json`, then build it after the audit.
- **The live store** was published 2026-12-22 14:18 with everything up to PR #172. Ask him before publishing again.
- **F130 audit:** DECISIONS "F130 second pass" and "F130, Bistro and Counsel". Open: A-02, D-16, BC-12, BC-13.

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

- **Reviews:** `npm run next` lists what waits. The fifteen templates are answered (2026-12-22; Gather was a Fix, now recoloured), on
  https://claude.ai/artifact/4LAPH3eKfWSBt81QnPRdAn (collection `reviews`, one document per template id). F100 to F106 are on https://claude.ai/artifact/X3puhYhyddNqW68nRD6CHi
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
- This session cannot delete GitHub branches (refused). 64 merged branches from October and November remain; harmless. The
  owner can delete them at github.com/hystericmoon/crust/branches.
- A session cannot start more than 10 artifact URL watches.
- App colours are `--app-*` tokens only; screen text never says "GitHub" (tests fail on both). React Bits code can't be used
  (Commons Clause).

## Model plan

The main session's model per feature. Helpers always run on Sonnet 5.6 (CLAUDE.md "Helper agents").

| Feature | Model |
|---|---|
| F130 | opus plans and reviews, up to three helpers audit (owner, 2026-12-22) |
| F134 to F135 | opus plans and reviews, two Sonnet helpers build side by side (owner, 2026-12-22) |

## Where things stand

- **main** has everything through F135. **One PR per feature**; the session branch is brought up to date from main after each merge.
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
