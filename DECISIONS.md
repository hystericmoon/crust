# Decisions log

What we decided, and why. Claude logs reversible low-impact choices here; the owner makes scope calls.
Order: open proposals, standing rules, then decisions since 2026-12-03 (Milestone 12 on), newest at the bottom.
Everything older (2026-10-28 to 2026-12-03, F001 to F106) is word for word in `docs/archive/decisions-2026-10-to-12.md`;
search both by feature id. A comment in code that says "see DECISIONS.md" for one of those features means that file.

## Proposals

Features Claude suggests, still open. They are not work until the owner adds them to `features.json`. Older ones
(nearly all approved, built or replaced since) are in the archive file named above.

- **Blocks for guesthouses and other booking sites (F131, 2026-12-18).** Live availability with a deposit link, a rate-table
  block that reads prices from one place, a how-to-find-us block. Details in "F131 Stay template".
- **Bring back a deleted post (2026-12-24).** Deleted pages have "Recently deleted"; deleted posts don't, though the history keeps them. Found by the
  end-to-end test.
- **Eight ideas he has not picked (2026-12-22).** Facts typed once, one search, site health, draft comments, a calendar, visitor
  numbers in words, a second language, a writing helper. Drawn on https://claude.ai/artifact/ANAvt2ADVfaW6eJRuogAc1, source `design/ideas-2026-12-22/`.
- **Optional message in the contact form (F130, 2026-12-22).** The form block always requires its message, so a booking form has to say "or write none".
- **Event blocks (F132, 2026-12-18).** Ticket payment, tabs that hold blocks, a schedule block, an uppercase heading option.
  Details in "F132 Gather template".
- **Course and school gaps (F133, 2026-12-22).** A brand colour per card or section (one per workshop), a term or schedule
  block, fees typed once and reused, payment, and a phone padding bug in left-aligned boxed Figures. Details in "F133
  Academy template".
- **Faster site checks (F132).** Build only the demos whose template changed, or give the store's axe run its own CI job.
- **Video uploads (F073).** Background videos are linked by address. Uploading needs size limits (a 10 s loop is 2 to 8 MB)
  and maybe Git LFS or Cloudflare R2, which may cost money. Owner's call.
- **Browser copies in the app (F060, 2026-11-01).** The builder keeps unsaved copies in the window's storage, which every site
  in the desktop app shares, so an unsaved change from one site can show in another. Keep them per site. S to M. Check the
  code first: later work may have covered it.
- **Redirects and "page not found" on FTP hosts (F059).** Apache hosts read `.htaccess`, not `_redirects`; publishing by FTP
  could write one. M.

# Standing rules and working agreements

## 2026-12-28 — The home site stays quick without a graphics card (owner asked; details Claude, reversible)

- `home/page/worlds.js` asks a throwaway canvas which graphics are there. None, or software ones (SwiftShader, llvmpipe, Microsoft Basic Render and the like): the moving
  background never starts. On a real card it starts after the first paint and looks as before.
- **The fallback is a still of the same background**, one wide and one tall per template (`home/page/img/world-*.webp`, 16 to 127 KB), shown first to everybody.
  After changing a background or adding a template run `node scripts/home-stills.mjs [id]`; a test fails if one is missing.
- **Best Practices 92 was Cloudflare's visitor counter** (Web Analytics, switched on for hahostudio.id): Cloudflare adds its script to the pages and our security rule blocks it,
  with a console error. cRust collects no visitor numbers, so the pages of all three sites (home, store with its demos, downloads) now say `no-transform`
  (`PAGES_AS_THEY_ARE` in `scripts/site-headers.mjs`), which stops it being added. The owner chose this over switching the counter off (2026-12-28): it is
  one setting for the whole of hahostudio.id, and he keeps it for his other sites. The price: Cloudflare doesn't compress those pages any more (4 to 13 KB on
  the home site, 80 to 98 KB on the store, still 100 for performance on 2026-12-28).
- **The store has the cRust icon in the browser tab** (owner's yes, 2026-12-28): `brand/logo/icon-small.svg`, added in `scripts/store/finish.ts`. The demos keep none:
  each stands in for a customer's own site.

## 2026-12-28 — Own addresses, sharing tags and security headers (owner asked; details Claude, reversible)

- The three addresses, the security headers and the WebSite block live in one file, `scripts/site-headers.mjs`. Store extras go on in `scripts/store/finish.ts`;
  published sites made by users are unchanged. The store's site name is now "cRust Store" (page titles, `og:site_name`, copyright line); its logo still says cRust.
- `store/og-image.png` is drawn by `node scripts/store/share-picture.mjs`.
- **The showcase site (Stillwater) is a separate site with no address of its own**, still at crust-showcase.pages.dev. The home page now links to `/templates/showcase/` instead.
- **Downloads can be published without a release:** Actions -> Publish downloads page. It puts the update feed back byte for byte and stops if the feed's version isn't this
  repository's. The next desktop version asks crust-dl.hahostudio.id for updates; installed copies keep asking crust-downloads.pages.dev, so **never delete or redirect that address** (nor
  crust-store.pages.dev/catalogue.json, which installed copies read).
- **`pages.dev` that stays, on purpose:** `example.pages.dev` (means "no address set yet" in the content format), what users get from Cloudflare, tests, the owner's site at crust-site.pages.dev
  (no own address yet), the editor's branch previews, setup guides that name Cloudflare projects, and old notes. No gmail, vercel.app or github.io address was in the repository.

## 2026-12-25 — Hands in photos, and the home page in lime and black (owner)

Picked on https://claude.ai/artifact/2jmqqsW1z437c5nBM87Ycb ("hands are OK, open in lime and black, after Photos").

- **Photos in templates:** hands are OK, faces are not. Corner keeps `latte-pour.jpg`. The Japanese print question is closed: F130 had already removed it from Portfolio.
- **Home page:** opens in cRust's own lime and black with the Quarters logo, not in Portfolio's dark red. Added as F155, built after F152 and before F153.
  Lime is a background only, never words on white. Measure text contrast over the moving background.

## 2026-12-25 — F152: Photos beside their details, and the to-do list (Claude, reversible)

- "No description" is a to-do list: the button says "Save and next" while there is a next one, so the jump is no surprise. From the other tabs
  Save stays on the photo. When the last one is done the tab goes away and all photos are back. Adding several photos opens this tab; adding one doesn't.
- A tab shows only when something is in it. Search looks in the open tab; when the match is in another one it says so, with "Show it".
- "Logos" needs no new field: a logo has "logo" in its file name, or is a long strip saved as PNG. A wide JPG is a panorama. The content format is unchanged.
- The details' heading is the file name, as in the prototype: the description is right below it, so the old heading said the same thing twice.
- Pressing a photo takes the keyboard to its details (unlike Pages: a grid can hold a hundred photos); Escape goes back to the photo.
- The prototype let you delete a photo that is in use. Kept as it was: only an unused one can be deleted, because the server refuses the other and a page would lose its picture.
- What was typed is saved on the way to another photo, a tab or back to the grid. "Saved" is said beside the button; problems from a quiet save are at the top, with the file's name.

## 2026-12-25 — F151: Pages and Posts as a list beside a preview (Claude, reversible)

- Pressing a row chooses it; "Edit page" or a double click opens the editor. Before, pressing the name opened the editor at once. The chosen one is
  remembered while the app is open, and what was opened in the editor from anywhere is the chosen one when the list comes back.
- What can be done with a page is in one place, its More menu beside the preview. Only the chosen row shows Move up and down on a wide screen;
  on a narrow one every row in the menu has them, because no row is chosen there. Labels on rows stay for exceptions only.
- Below 1024px it is the list or the page, one at a time. "All pages" and the browser's Back do the same, and the keyboard goes to the page's name and back to its row.
- Posts: All, Live and Not live show only when there are both. "Live" is what visitors can read now, also when newer edits wait. Find appears from six posts, as for pages.
- Posts now count in "not live yet": `/api/changes` names the posts that changed (`posts`, only when there are any). No change to the content format.
- The edit button is announced as "Edit page: Home", so voice control finds it by the words on it (WCAG 2.5.3).
- `pages-panel.css` and `posts.css` keep only what Photos and the post's settings still use.

## 2026-12-25 — F150: how the dashboard and the new look are built (Claude, reversible)

- `#/` is the dashboard and Pages is `#/pages`; old addresses still lead somewhere. Back from a page goes to the room you came from, else Pages.
- BoardUI's free parts are copied into `apps/admin/src/boardui` (MIT), with Tailwind only there. Their stylesheet is on the page only while a
  BoardUI screen is open, because Puck copies page styles into the canvas.
- Colours: lime is a surface that marks where you are, never a word or line on white (1.2:1); links, focus and selection there are a dark olive.
  Main buttons are black, lime in the dark look. The tint over a selected block stays at 8%: stronger, and the text under it lost its contrast.
- Font: Inter, bundled with the app and not added to the fonts offered for sites. On a phone the changes table is a list.

## 2026-12-25 — BoardUI and a dashboard first (owner)

- Owner: after sign-in people see a dashboard summing up their website, built with BoardUI's components. This replaces Claude's advice to take only ideas from it.
- Only the free MIT repository (github.com/BoardUI/boardui) is used, never the paid Pro parts. Its colours are corrected through tokens where they miss WCAG AA.
- Visitor numbers are not shown: Crust doesn't collect any. Owner also asked for a full brand identity; directions drawn, his pick is open.

## 2026-11-11 — Automatic merge and publish (owner: "automate this for me")

- The owner lifted his standing rule (no merging, no Publish unless he says so). New workflow
  `.github/workflows/automerge.yml`: when CI succeeds on a pull request from a `ccr-*` branch of this repo, it merges
  it (merge commit, only if the branch head is the commit CI tested; skipped for drafts and PRs labelled `hold`).
- After the merge it starts Preview deploy always, and **Publish site only when the PR touched `content/`,
  `packages/render/`, `packages/blocks/` or `crates/crust-publish/`** (what the live site is made of). Admin-only
  changes do not republish. Publish keeps its own accessibility check, which stops a publish on serious issues.
- Why dispatch by hand: a merge made with GITHUB_TOKEN does not trigger push workflows, so the follow-ups are started
  explicitly. No secrets in this file. Off switch: the `hold` label, or delete the file.
- Takes effect once this PR is on main (workflow_run uses the version on main). Wrangler deploys from a terminal stay denied.

## 2026-11-11 — Start hook and push gate (Claude, reversible; follows "continue the automation")

- `scripts/hooks/session-start.sh` (SessionStart hook in `.claude/settings.json`): runs init, `npm run next` and the top
  of HANDOVER.md before the first message. The model check and review answers stay with Claude (crust-start steps 4, 6).
- `scripts/hooks/pre-push.sh` (PreToolUse hook on Bash): before any `git push` it runs `scripts/verify.sh` and blocks the
  push if it fails. Markdown-only pushes skip it. Chosen over a Stop hook, which would re-run minutes of cargo checks
  after every reply. Off switch: remove the `hooks` block from `.claude/settings.json`.

## 2026-11-11 — Free first (owner)

The owner: "let's make everything free first. No budget for domain and app store. Let's finish everything else."

- **Parked** in BLOCKED.md (kept, not deleted): custom domain (F044), Mac and Windows app signing, payment provider (F066),
  licence and prices (F068), delivery of paid templates (F067). The store stays free: three free templates, no paid pages
  until a template gets a price (as since 2026-11-05).
- **Still wanted, both free:** contact form email (F037, a Turnstile widget and a free Resend account) and the app update key
  (F061, about 10 minutes). The F063 row was removed: the store has been online since 2026-11-05.
- No code change. Every feature is built; what is left is owner-side setup and trying F058, F059 and F061 once against real
  things (a real host, a real release).

## 2026-11-03 — Token saving (owner: "do a, b and d")

Page: https://claude.ai/artifact/D2h2rdzR4iQU6dQv7TyWqV
(`design/token-saving-options.html`). Every step re-reads the whole
context, so cost follows the size of what's carried. Graphify (C) not
adopted: features are well pointed by HANDOVER.md, and a fresh cloud
container would have to install and rebuild it each session.

- **A: slim start.** CLAUDE.md no longer auto-loads docs/spec.md (~6k
  tokens on every step); the `crust-content-format` skill says how to read
  the part needed. Session routines moved to project skills
  `.claude/skills/crust-start`, `crust-lean`, `crust-finish` (content
  unchanged, from CLAUDE.md and HANDOVER.md "How sessions work", "The
  owner", "Rules that always apply"). CLAUDE.md names the skill files so
  they work even if the skill list doesn't show them.
- **B: lean work.** `crust-lean`: Explore agents for wide searches,
  `scripts/verify.sh` (one line per check, log tail on failure, logs in
  `.crust-cache/verify/`), quiet `scripts/init.sh`, and a checkpoint
  (commit, Checkpoint section in HANDOVER.md, owner `/clear`s) when the
  context passes ~200k at a green point.
- **D: unused skill packs hidden for this project only.**
  `.claude/settings.json` `skillOverrides` sets 25 account skills
  (Office files, slides, Swift, banners, browser/computer use, …) and
  four built-ins (dataviz, claude-api, plugin-authoring,
  keybindings-help) to `user-invocable-only`: Claude no longer sees them
  listed, the owner can still type `/name`. Undo by deleting entries.

## 2026-11-03 — Repository public for now (owner: "Made it public")

The free GitHub Actions time ran out ($13.75 of $12 used, budget $0), so
CI couldn't start. Options page: https://claude.ai/artifact/2HT771j6YsmYuDnQmhfkR8
(`design/ci-minutes-v1.html`). The owner chose D: make the repository
public (Actions free) and private again later. Before the switch the
history was scanned: no keys or passwords; commits use the GitHub
no-reply address.

- **No paid template files may be committed while it's public** (the three
  in `templates/` are free on the store). Premium templates wait until the
  repository is private again, or live in a separate private repository.
- **Before going private again:** make CI lighter (site-checks and
  template-check only when their files change, no duplicate runs after a
  merge, one push per feature), so it fits the $12 included each month.
- Copies made while public stay public; the owner accepted that.

## 2026-11-05 — Store launches free (owner + Claude)

- Owner: "I want everything to be free right now… later on we can do something about the paid template." The store has three templates (Harbour, Signal, Corner), all already Free; none is paid.
- With nothing priced, the store has one short "Licence" page (free to use, don't resell the file) and a footer column "Licence"; no Terms, Refunds or Draft banner. The paid-store pages and the F068 gate are kept and come back as soon as any template gets a price. Tests in `store-legal.test.ts` cover both modes.
- The free-licence wording is plain and short, not lawyer-reviewed.

## 2026-11-10 owner: "Keep everything using sonnet and haiku"

- F090 built with Sonnet instead of the planned Opus. Later features follow the same instruction.

## 2026-11-25: Audit fixes are batched, not one PR each

Owner: "7 to 8 hours is too much, I need this done ASAP; bend the rule; if something blocks you skip it or use your own judgment." The one-PR-per-fix rule is relaxed for the S3 audit queue: fixes of the same kind go in themed PRs (about 3 in all). A fix that fails CI or needs a product call is dropped from its batch and listed for the owner instead of blocking the others. Still not built: A310, A207, A100, A106 (his calls). Everything else (tests, verify.sh, automatic merge) is unchanged.

## 2026-11-25: "Photos" is the one word for uploaded pictures (audit A104)

- Chose option 0: "Photos" in every user-visible string (rail item and panel, "Choose photo" / "Change photo", "photo library" in messages and the sample-photo warning). Decided alone, reversible; no file names, code names or the field type changed ("image" stays in code and in the Image block's name).
- Not chosen: "Media" (would only pay off once video is added; rename then).

## Ready-to-clear block only when safe (2026-11-26, owner)

- Owner: show the block only when clearing is really safe, not every turn. crust-finish step 9 now lists the conditions (clean and pushed, PR merged, no CI pending); the Stop hook no longer forces the block, it still stops a turn with unsaved or unpushed work.

## Design skill: gemini-frontend-design (2026-12-03)

- Owner asked to install https://github.com/google-gemini/demolab/blob/main/skills/gemini-frontend-design/SKILL.md. Copied unchanged into `.claude/skills/gemini-frontend-design/` with its Apache-2.0 LICENSE and a SOURCE.md.
- Use: guidance for new design work (design snapshots, new screens, the app overhaul the owner asked for on 2026-12-03). It does not rework finished features; where it disagrees with this project's rules (CLAUDE.md, the app theme tokens, WCAG 2.2 AA), the project's rules win.

# Decisions since 2026-12-03

## 2026-12-17 — Two at once for F127/F129 (owner: "yes, start a helper on Writer")

While Claude finishes F127 Community, one Sonnet helper prepares F129 Writer in its own worktree (integrate onto
the branch, fix clashes, tests). PRs stay one at a time; store pictures are taken by Claude only, one run at a time.
Back to one helper at a time after F129 (owner's 2026-12-11 rule, set because of the weekly usage limit).

## App overhaul: Sidebar studio (owner, 2026-12-03)

- Owner asked for an end-to-end redesign "without looking on how the app now looks", then "Take reference from yootheme page builder", then chose: "Go with Sidebar studio, draw the remaining screens".
- Direction: one sidebar for every tool, the site full size on the right; the page drawn in the sidebar as sections/rows/columns (a keyboard tree underneath); find by hover and click both ways; Content/Style/Advanced tabs; changed dots and reset in Style; one add-section gallery with placement; Publish with changes and checks in the sidebar; phone as a bottom sheet. Look: marine, silver, sodium yellow, Schibsted Grotesk (OFL), light and dark. Ideas only from the reference, nothing copied.
- Pages: https://claude.ai/artifact/GJSowQG4x5KXFmfyi6PzVJ (core screens), https://claude.ai/artifact/L8fx2pEZUjjG5bAWLkfPLb (remaining screens and the nine-stage rollout plan).
- Added as Milestone 12 (F107 to F115, `docs/milestone-12.md`) on 2026-12-03: he then asked Claude to "finish this from end to end without asking me ... You have to do your own decisions", which is his "add them". No content-format change.

## F107: New look and app frame (2026-12-03)

- Tokens: marine ink #0D2B3E, silver #EDF0F2 (canvas), white panels, sodium #F0A500 as a fill only (always with `--app-sun-fg`
  #1B1300, 9:1), `--app-sun-line` #A86F00 for sodium outlines and underlines (3:1 on white, silver and the dark panels).
  Links and focus stay blue (`--app-acc` #1D5A86 light, #8EC2F2 dark): sodium fails 3:1 on white, so it never carries text or focus.
- Font: Schibsted Grotesk (already bundled, SIL OFL 1.1) for the app; code and paths keep the system monospace (no third family).
- Frame (desktop, from 900 px): one 380 px sidebar = the top bar (page switcher, light/dark, saved state, Preview, Publish),
  the two places as tabs (This page, Your site), today's panel unchanged, and a 60 px bar at the foot (device switch,
  undo/redo, settings panel, Full-size preview). The site fills the rest. Done with CSS on Puck's grid, so every label,
  role and test hook stays; under 900 px the earlier frame stays until the phone sheet (F114).
- Full-size preview hides the sidebar; its bar floats at the bottom-left of the site so the switch back is always on
  screen (keyboard: Tab to it, Enter). Kept per browser (`crust:studio-full`), mirrored as `<html data-studio-full>`.
- Publish: sodium fill, dark words, a sodium edge (the F095 `--app-edge`, now sodium) and a soft glow; still the only `.af-hero`.
- Kept for later stages: the 72 px site rail (F110 decides), the settings panel on the right (F109 moves it). The path: in F107 its
  page step is the page switcher at the top of the sidebar; the site and element steps come with the site menu (F110) and the
  drawn page (F108), where they have somewhere to lead.

## F106 fix: showcase photos checked by size in pixels (2026-12-03)

- The first "Publish showcase" run stopped at the photo download: every photo came back a few per cent smaller or larger
  than the byte count recorded on 2026-12-03. Burst's image server had re-encoded them (same photo, same 2400 px; the
  same new sizes arrive from this machine). A byte count can't tell a re-encode from a different photo.
- Now each download must be a JPEG of the listed width and height (`scripts/showcase/jpeg.ts`, read from the frame
  header). A missing photo, an error page or a different crop still stops the publish. `bytes` stays in photos.json
  as information only.
- 2026-12-03, second run: one portrait photo (cold-lake-rocks) is now served at 2400×3600 for `width=2400`; it was
  recorded at 1400×2100 (Burst used to cap it). Its address now asks for `width=1400`, the size the site's media list
  already gives it. All 17 checked from an empty folder.

## F108: The page drawn in the sidebar (2026-12-03)

- "This page" draws the page as boxes: each section a box, its elements smaller boxes inside, a Columns block's shown
  columns side by side (hidden columns beyond its count are left out). Each box shows the block's name and a few of its
  own words (heading, text or label), so two "Text" boxes can be told apart. Replaces Puck's outline list (same place).
- Find both ways: hovering or focusing a box outlines its block on the canvas in sodium (the canvas copies the app's
  styles, so the rule lives in page-drawing.css); hovering a block on the canvas lights its box. The canvas listener is
  on the capture phase because Puck stops hover events from bubbling. Clicking selects, and the block's settings open in
  the sidebar (F099, unchanged).
- Keyboard: a WAI-ARIA tree with one Tab stop (roving tabindex). Up/Down, Home/End, Right opens or goes in, Left folds
  or goes out, Enter/Space selects, Alt+Up/Down moves the block using the canvas toolbar's own moves (`planMove`), with
  focus kept on the moved box and the move announced. The row is the tree item and owns its children's group
  (`aria-owns`), so its spoken name is just its visible words plus a spoken-only tail ("Heading Build fast sites,
  changed"); naming the whole box failed axe's label-in-name rule (WCAG 2.5.3) because a box shows its children's words.
- Change dots mark sections changed **since the page was opened** (Puck's first history entry is the baseline), including
  moved ones. The spec said "since the last publish", but the app only knows that per page, not per section; a per-section
  live copy would mean fetching the published page. Recorded here; F112 (Publish in the sidebar) can revisit it.
- Both editors now open on the This page tab (Puck opened on its hidden Blocks list before, so no tab looked chosen).

## F109: Settings in the sidebar (2026-12-03)

- What already existed was kept: a block's settings open in the sidebar (F099), in Content / Style / Advanced tabs (F030),
  and lists of items have Move up / Move down / Remove on every item (F032). F109 adds what the studio design asked for.
- The path above the settings: the page's title › each block the picked one sits in › the block itself (marked as the
  current location, `aria-current="location"`, sodium underline). Earlier steps are buttons; the page step goes back to
  the drawing. It replaces "Back to Outline" and the single parent button (the path covers both, at any depth).
- Escape goes back too: the builder's own Escape (deselect) now notes the block first when the key came from its
  settings, so the drawing puts the keyboard on that block's box (`page-drawing/return.ts`, no imports, so the keyboard
  module and the drawing share it without an import cycle). Escape in a field, a menu or a dialog stays theirs.
- Focus: the settings' name takes the focus when they open and after a path step, so the change is heard; a pick on the
  canvas while they are open leaves the focus on the canvas, so its keys keep working. The name is a heading, not a
  control, so it shows no ring.
- One hint line under the tabs says what the open tab holds ("Words, photos, links and lists." …).

## F110: The site menu (2026-12-03)

- Your site is one list: Pages, Blog, Photos, Header and menu, Footer, Shared sections, Page designs, Styles, Site
  settings, Help. Each row has a line saying what it holds; each opens in the sidebar under a path ("Your site ›
  Footer") whose first step goes back (spoken "Back to Your site", so it is not confused with the Your site tab).
- "Photos", not the spec's "Media": audit A104 settled on one word for the pictures an owner uploads. "Styles", not
  "Look", matches the Styles panel's own heading and the rail.
- Header and menu, and Footer, are panels of their own using the same controls as the Styles panel's rows (one edit,
  one Save bar). Shared sections lists the linked sections with where each is used, each opening its own editor;
  empty, it says how to make one (Make linked on a section's toolbar). Page designs lists the post, blog and "Page not
  found" designs with whether each is yours or built in. Nothing was rebuilt: each place leads to what already exists.
- The 72 px site rail stays for now: it is the way to the full-screen screens (the Pages list, Posts) and the phone bar.
  Folding it into Your site would remove the one way to those screens before the phone sheet (F114) replaces the bar.

## F111: The Style panel (2026-12-03)

- Changes are compared with what is saved, not with the page as opened: style edits are site-wide and stay a draft
  until Save, so "changed" means "not saved yet". Each Fine-tune group with a change gets a dot (said as "changed",
  so colour is not the only cue) and a Reset beside it that puts only that group back. Each changed colour says what
  it was ("Changed from #4338CA") with its own Reset. Reset moves focus back to the row, so the keyboard is not lost.
- Contrast results sit under every colour: each pair that uses the colour, with the ratio and Pass or Fails in words.
  The full Contrast checks card (with the suggested fixes) stays below, unchanged.
- "Show every element" is a toggle button (aria-pressed) under the panel note. It covers the canvas with a specimen:
  one section per section style, with every heading level, text with a link, muted text, the three button kinds and
  cards, drawn by the publish renderer with the draft styles in a sandboxed frame (no scripts). "Back to the page"
  turns it off; leaving the Styles panel turns it off too, so the canvas never stays hidden.
- Fix found while testing: the page list given to the sidebar was rebuilt on every change, which rebuilt the sidebar
  and sent you from Styles back to the Your site list after any edit. It is now kept until the pages change.

## F112: Add a section and Publish in the sidebar (2026-12-03)

- One add-section gallery for every editor (pages, posts, page designs, shared sections), built on the F098 gallery's
  cards, saving and insert planning. Layouts, Mine and Linked are tabs; what kind of section is one radio list beside
  the pictures (one Tab stop, arrows move; counts in each label) instead of a dropdown, so the choices are visible
  (recognition over recall). Mine has its own filter (Everything, Sections, Whole pages). A search sits in the header
  and takes the keyboard when the gallery opens.
- "Put it" at the foot: After the selected section (the default when one is selected or was the last box visited in
  the page drawing), At the top, At the bottom. "After" is not offered for the last section (it is the same place as
  the bottom: one name per place). A "+" between sections on the canvas opens with that place chosen. An empty page
  needs no choice. After Add: one Undo step; the drawing comes back with the keyboard on the new section's box, the box
  outlined on the canvas, and the screen reader hears what was added and where.
- Publish is a third sidebar tab in the page builder (not in the post editor, which keeps the link to the pages
  screen). The yellow Publish button opens it (bringing the sidebar back from Full-size preview) with the focus on its
  heading. A tab rather than an overlay so you can see where you are and come back to it by keyboard after a Fix.
- The place shows this page's checks first, problems first: a summary for search (publishing stops without one; the
  site's default counts), every photo's description (in columns and lists too), and sample content from a template.
  Each problem has Fix (its spoken name says what it fixes). Fix on a photo or sample selects the block: its settings
  open with "Back to Publish" at the top and the keyboard in the field to fill in. Fix on the summary opens the page's
  settings beside the canvas with the keyboard in the description, while Publish stays in the sidebar and the check
  turns to a pass as you type. Back to Publish lands on the same Fix while it still fails, or on the summary line
  ("1 thing to fix…" / "This page is ready to publish.") once it passes.
- Under the checks: the pages screen's own Publish panel (where it goes, what changed, the button and the last
  publish), as a level-3 part of the place, so publishing itself is not rebuilt. In the desktop app it is the desktop
  panel. Other pages' problems are checked again by publishing, as before ("Publishing checks every page again").
- Keyboard and screen readers: checks are a named list; pass/fail is said in words ("passes", "to fix"), not only by
  colour or the mark; Fix buttons are 32 px tall and 44 px wide at least. The new screens are in the builder's axe scan
  (gallery after a section, Publish in the sidebar), light and dark.

## F113: All sites, templates and first run in the split (2026-12-03)

- **One split for three screens.** All sites (#/sites), Templates (#/sites?view=templates and the in-site gallery
  #/templates) and the welcome screen share one layout (`apps/admin/src/sites/split.css`): a left column as wide as the
  editor's sidebar (`var(--st-side, 380px)`) holding the list, and the chosen site or template on the right in a
  sticky, full-height area. Below 900 px it is one column with the list first, like the editor keeps its earlier frame there.
- **Point or arrow to look; click or Enter to open.** Existing behaviour is kept: a click on a site's name still opens
  it, and a click on a template card still opens its pages. Showing an item on the right happens when it gets focus
  (Tab or the arrow keys) or when the pointer rests on it for 140 ms (the pause stops the preview flickering while the
  pointer crosses the list). Up/Down/Home/End move between items; the items stay plain buttons in the Tab order, so no
  roving tabindex was needed. On the all-sites Templates list (browsing only) a click just shows the template.
- **A site has no picture yet, so its card is shown large.** The right side for a site shows its name, pages, last
  edited, the folder it is kept in, and a big "Open <name>" button. Rendering each site's Home page would need a new
  read of every site's files through the app; that is left for later rather than built here.
- **Row actions stay on the rows.** Open site, Rename, Duplicate and Delete keep their buttons on each site's row (not
  only on the right), so nothing moved and the keyboard path to each is unchanged.
- **The welcome screen's three steps are the form itself.** "1 Start from" (the starts as compact rows with a small
  picture), "2 Your site's name" (with Make my site) and a new "3 Start editing" line, each with a number in a circle;
  the chosen start is shown full size on the right (Blank shows an empty-page outline). The numbers are drawn by CSS,
  and screen readers still hear "1.", "2.", "3.".
- **The choice is marked twice:** sodium background plus a 4 px bar on the left edge, and `aria-current` on the item's
  button, never colour alone.

## F114: The phone sheet (2026-12-03)

- On a phone, the editor is Quick edit (words and photos; the full builder stays "best on a computer"), now drawn as
  the studio draws it: the page fills the screen, and the tools are a bottom sheet over it. The top bar is the way back
  (Pages), the page's name, a sodium Publish button (with the number of things to fix) and light/dark. The sheet has
  three tabs (Edit, Pages, Publish) that are always visible, even folded.
- Three heights, no dragging: two 44 px buttons, "Show more" and "Show less" (WCAG 2.5.7 asks for a way that needs no
  dragging; a drag handle can be added later as a shortcut, not as the only way). Peek is just the tabs, Half is half
  the space under the top bar, Full is all of it. Choosing a tab or the top Publish button from Peek opens to Half.
  Escape folds the sheet to Peek and puts the keyboard back on the tab. At Peek no panel is drawn at all, so nothing
  hidden can be reached with Tab and no aria-controls points at nothing.
- The bottom bar (Pages, Posts, Layout, Styles, More) steps aside while the sheet is up: the sheet is the phone's menu
  here, as the sidebar is on a computer, and the Pages tab has "All pages and settings". This also fixes a bug found
  while building: the old Save button sat under the bottom bar and could not be pressed.
- The page behind the sheet is the publish renderer's picture of the page being edited, in a frame that can run no
  scripts (sandbox allows the same origin only, so the scroll place can be kept while words change; links and buttons in
  it are inert, so touching it only scrolls). It updates as you type. Where the site's details aren't known there is no
  picture, only the sheet.
- Publish in the sheet reuses F112's checks (summary for search, photo descriptions, sample content), each with Fix
  that goes back to Edit with the keyboard in the field. With things to fix, the button says "Go to the first fix"
  instead of starting a publish that would stop; with none it is "Save and publish". With publishing off it says so.
  The tab and the top button say "Publish, 2 to fix" (the dot alone would not be heard).
- The window behind is fixed (only the picture and the sheet's panel scroll), so a focus jump can't slide the sheet
  off screen; Fix scrolls the panel itself rather than calling scrollIntoView.
- Sizes: rows, tabs and buttons are 44 px or taller (Pages rows 52). Colours are --app-* tokens. Axe scan: Edit,
  Publish, Pages, Peek and Full at 390 × 844, light and dark.

## F115: The Crust home page (2026-12-03)

- Content only, as the plan says (home/content, no app code, no format change). The headline is now "Build on the page.
  Own every file.": it says what the new editor is (you build on the page itself) and what stays true (plain files you
  keep). The first paragraph names the one-sidebar editor; the feature card "Blocks you can move" became "Every tool in
  one sidebar", and step 2 of "How it works" says words and photos are changed from the sidebar.
- The app is the picture: a real screenshot of the Sidebar studio editor (1920 × 1200, the page drawn in the sidebar
  beside the Publish tab, the site filling the window) sits under the buttons in the first section. It is taken from
  the built app, not drawn, so it can't promise anything the app doesn't do. Its description names the sidebar, the
  Publish button and the site filling the window. The section is no longer "narrow", so the picture can be wide.
- The page wears the new look: marine ink #0D2B3E on silver #EDF0F2 with white surfaces, 8 px corners, rounded buttons,
  Schibsted Grotesk (the same font the app uses, already bundled with the publisher). Contrast is the same as the app's
  (muted text #4F6170 on silver passes AA); the home page's own accessibility check passes at desktop and phone.
- To show it live: start "Publish home" by hand (it is hand-started only, like the showcase).

## 2026-12-09: Settings lists, owner chose C (recorded from the F100 to F106 review page)

- On the review page (2026-12-04) he chose **C: use the editor's "Your site" list** for the open F100 question
  (Settings showed its own group list beside the menu, two lists on one screen).
- F110 (built and passed 2026-12-04) already made "Your site" the one list, with Site settings as one of its rows. What C
  still asks for, if anything is left: the standalone Settings screen dropping its own group list in favour of that one list.
  That would rework a finished feature, so per CLAUDE.md it is a **proposal**, not added to features.json: he confirms
  whether the two-list screen still bothers him after Milestone 12 and asks for the rework.
- No pass/fix verdicts for F100 to F106 were on the page yet; they stay in the review queue.

## Photo rules for resold templates (owner, 2026-12-10)

- The owner's brief replaces the earlier source list: only CC0 / public domain;
  no Pexels, Unsplash or Pixabay, no stock-page scraping; files stored locally;
  every file in `ASSET_LICENSES.md`; no faces, logos or trademarks.
  How-to: `docs/photo-sourcing.md`.
- Sources: Openverse (first), Wikimedia Commons, NASA, Art Institute of Chicago.
  `scripts/photos/source.py` (Python with Pillow, dev-only, like a design tool:
  not part of the build) searches, re-checks the licence, crops, resizes and
  writes the ledger row.
- 23 photos already in Harbour, Signal and Corner first came from Unsplash
  before June 2017 (CC0 then, and a CC0 dedication can't be withdrawn), and a
  few show people. They are legal, but against the new rule's spirit, so F123
  replaces them while redesigning.
- Pexels is no longer allowed (it was allowed on 2026-11-01).

## F116: Home page links to the showcase; Showcase in the store (2026-12-10)

- Owner approved on 2026-12-10. The home page gets one new section after "Three sites to start from": "See a site made
  with Crust", two plain sentences about Stillwater and a secondary button "Visit Stillwater" to
  https://crust-showcase.pages.dev. Existing blocks only (Section, Heading, Text, Spacer, Button); no shape change.
- It sits after the three templates so the first screen is still the download, then the templates, then a finished site.
- The Showcase template is the fourth store entry, free, kind "Photographers, studios and portfolios", showing only its
  Home page (its other pages are not needed for the card). Its three pictures come from `npm run store:pictures`.
- The home test's link allow-list now also accepts the showcase address.
- Reversible: delete the section and the list entry (and its three pictures).

## F117: Settings uses the editor's one list (2026-12-10, owner chose C)

- What changed: Layout, Styles and Settings in the site menu (desktop sidebar, editor rail and the phone bottom bar) no longer open the standalone Site settings screen with its second list of groups. They open the editor with "Your site" in the sidebar on the matching place: Layout → Header and menu, Styles → Styles (the F111 panel), Settings → Site settings (the F092 sheet: address, search, publishing, theme pack, template). One list, everywhere.
- Routes: `#/edit?path=%2F&mode=full&place=header|look|settings` (any place of the list works: pages, blog, media, header, footer, shared, designs, look, settings, help). `mode=full` keeps a phone in the editor instead of quick edit. The menu marks Layout, Styles or Settings from `place`.
- Old addresses keep working: `#/settings?group=header|footer` go to that place, `address` and `template` to Site settings, every other group (and plain `#/settings`) to Styles. The address is rewritten in place (no extra history entry). The route "settings" no longer exists in `App.tsx`.
- Focus: opening on a place puts the focus on that place's heading (same as F110 opening a row).
- Left in place: the `SiteSettings` component and its many tests are not reachable from the app any more, but several of its parts (ColorRow, FontField, ContrastPanel) are shared with the Styles panel and its tests cover them. Removing it is a separate clean-up, not done here to keep this rework small. No content format change.

## F118: small fixes (2026-12-10)

Owner approved 2026-12-10. Three small fixes, each checked first against the Milestone 12 editor.

- **a) Sign out.** List screens already had it (site menu, bottom of the sidebar; phone More sheet). The editor's narrow rail hides it (no room), so the page editor and the post, section and design editors had no way out on the web. Added a "Sign out" link at the bottom of the editor's **Your site → Help** panel. Same web-versus-app rule as the existing link: it is not shown in the desktop app (`desktopContent()` is set; there is no account to leave). The phone layout (More sheet of the bottom bar) already had it. Tests: `app-frame/sign-out.test.tsx`.
- **b) Footer in use.** A footer that shows a linked section (`footer.kind: "blocks"`, shown) now counts as one use of that section: `footerSectionId()` in `packages/blocks/src/linked-sections.ts`, used by the server's usage count (`server/sections.ts`, reads `content/site.json`) and by this browser's draft mode (`linked/store.tsx`, saved footer). It appears in the usage list as "Site footer (every page)", is counted in "On N pages", and blocks Delete with a message that points to Site settings → Footer. It counts as one use, not one per page. No content shape change. Tests: `server/linked-sections-api.test.ts`, `linked/linked-sections.test.tsx`.
- **c) Builder accessibility.** Already fixed, nothing to change: the canvas title, the zoom label and the spinner role/label are set by `keyboard/puck-chrome.ts` (F040), and the "Layout"/"Content" heading contrast by `keyboard/keyboard.css` (`--app-mute`). `npm run check:builder` (page builder, post builder, phone sheet, light and dark) reports no serious issues; only the minor "content not in landmarks" notes remain, which are not blocking.

## F119: Latest posts block (2026-12-10)

- **New block `LatestPosts`** (Content category, beside Quote and Accordion). Props: `heading`, `headingLevel`, `count` (1 to 6,
  default 3), `cover` (yes/no, default yes), `linkLabel` (default "All posts", empty hides the link; it points to `/blog/`
  through `safeUrl`). **No page JSON shape change and no migration**: a new block type is additive, older files read as before.
  Documented in `docs/spec.md` next to the designs.
- **Where it renders**: the publisher is TypeScript (`packages/render`); Rust only validates and ships, so no Rust change.
  `renderSite` now hands every post to `renderPage` and `renderPost` (`RenderOptions.posts`); the block reads them from the same
  `PageDesignContext` the Post list uses, newest first.
- **Empty state (decided alone)**: on the site it renders nothing, not even the heading, so a page never shows a title over
  an empty list. In the builder, with the site's posts unknown, it shows sample posts with a note; when the list is known to be
  empty it shows a friendly hint. (The page editor does not load the real posts, to keep the editor light.)
- **Accessibility**: `ul/li`, one link per post (the title), date in `<time>`, cover decorative (`alt=""`) unless the post has
  cover alt text. With a heading, post titles sit one level below it (h2 then h3); without one, titles take the heading level.
- **Test note**: five admin UI tests time out under the full parallel `npm test` run (ECONNREFUSED to port 3000, a load
  flake); they pass when run alone. Not related to this feature.

## F120: Redirect back on restore (2026-12-10)

- **Already worked since F040.** Restoring a deleted page already brought back the old-address redirects that the deletion removed (same commit). The open proposal "Bring the redirect back when a renamed page is restored" was stale; what was missing was telling the user.
- **Conflict case is now said out loud.** The restore answer lists old addresses that were *not* added back (a page uses them now, or they redirect elsewhere), and the Pages message says so in plain words, next to the old links that work again. No duplicates, no loops (a redirect away from the restored address is removed).
- **No shape change.** `redirects.json` is untouched; the restore response gained an optional `skipped` list.
- **Tests:** `apps/admin/server/redirects-restore.test.ts` (rename, delete, restore; conflict; no duplicate; message) and the API test in `save-api.test.ts`.

## F121: Gradient check at publish (2026-12-10)

Closes the F073 proposal for publishing (F083 already covered the template check with a one-line "gradient to X" note).

- **One check, three places.** `gradientProblem` (packages/blocks, `sections-v2.ts`) finds the worst spot along a Section gradient: text, smaller text and links need 4.5:1, a solid button 3:1, sampled at five points between the style's colour and the end colour. `gradientReads` (the builder's "no longer reads well here" warning and the gradient picker) is now just "no problem found", so the editor, the template check and publishing always agree. `gradientFindings` / `assertGradientsRead` (`gradient-check.ts`) turn it into plain messages.
- **Where it runs.** `renderPage` and `renderPost` (packages/render) throw before building the page, so `npm run render`, `publish:local` and the desktop app's publish (all go through `renderSite`) stop with the message and nothing is published. All gradients on the page are listed. Rust is not involved: it only sees finished HTML, and it can't know the theme's colours. `npm run check:template` (the gradients group) lists the same messages.
- **Message.** e.g. `Page "About", section 3 (Gradient): white text on the light end of the gradient is 2.8:1; it needs 4.5:1. Pick a darker gradient or dark text in Section → Background.` Ratios are rounded down so a near miss never reads as the target.
- **No large-text rule, no overlay.** The code has no large-text exception and a Section gradient has no veil, so there is nothing more to check; buttons keep their existing 3:1.
- **No shape change.** No migration. Gradients inside linked sections are checked as part of the page that uses them; the unused linked section itself is only covered by the template check.
- **CI fix (2026-12-12).** The new check stopped `check:layouts`: its page for "Dark centred hero" rendered the layout raw, with a gradient to the site's coral primary that leaves smaller text at 3.9:1. The builder always fits a layout to the site's colours on insert (`fitLayoutToTokens`, F080), so the check script now does the same for section and page layouts. Nothing a user inserts changes.

## F122: Highlight links take the card's tint

- The "highlight" link style used the link's own colour at 12% over transparent, which read as a grey-beige block on tinted cards (Corner's yellow). It now uses the surrounding text colour (section ink, card text, or on-primary text on primary cards) at up to 10%, so the highlight is a darker shade of the card's own colour.
- The share is chosen per surface when the CSS is generated: it drops step by step until the link colour keeps 4.5:1 (WCAG AA) on the tint, down to none if needed (`highlightShare` in `style-options.ts`).
- No content JSON change. Published CSS changes only for sites using the highlight link style.

## F123: Starter templates in Direction B "Framed" (2026-12-12)

The owner chose Direction B on 2026-12-10 (https://claude.ai/artifact/1mqe4gU1zjKiaFfPhZ6tjc). Harbour, Signal, Corner and Showcase keep their pages and content purpose and are rebuilt from existing sections only.

- **One grammar for all four.** Type-led opening (`k.framedHero`: headline, two buttons, three facts on a hairline row, one tall photo); projects as one large card and two small (`k.largeAndTwo`); section padding xl; 2px corners; no carousels, tabs or showpieces; exactly one dark band per page (the closing call to action) and one "moment" per home page (a full-width photo band, or Corner's address line). Buttons in the opening sit in "one-two" columns ("equal" spread them apart, "one-three" wrapped their labels).
- **Image block: optional `shape` and `focus`.** `shape` is one of original, tall (3:4), portrait (4:5), square, wide (3:2); `focus` is the point kept in view. Both optional, so existing content is unchanged and no migration is needed; an unknown shape renders as before. With a shape and no focus, the library photo's own focal point is used. The editor shows Shape and, when a shape is set, the focal point.
- **Radius per variation.** A look variation may set its own `radius`; the theme matcher compares it, so a site still shows its look and variation as chosen.
- **New variations:** Gallery · Moss (Harbour), Journal · Bone (Showcase), Nordic · Flare (Signal), Bistro · Crust (Corner).
- **Font pair changes (affect every site using the pair):** Bistro headings are Fraunces at 600 (was Young Serif 400), so Bistro's cream, tomato and espresso colourways change too. Newsroom's body is Inter Tight (was Public Sans), so every Journal variation changes too. Public Sans stays bundled, used by no pair.
- **Contrast:** Flare's white on #C0300B is 5.72:1 and the accent as text on the page 4.63:1; Bone's muted text is 6.26:1 on the page and 5.6:1 on surfaces. All AA; check:template's contrast group passes for every section style.
- **Contacts:** no house numbers, no phone numbers, emails on `.example`.
- **Signal:** the top bar is removed; services sit in three columns.
- **Photos:** all new photos are CC0 or public domain from Wikimedia Commons, each checked by eye for faces, logos and readable text, logged in ASSET_LICENSES.md and CREDITS.md. Unsplash-origin photos are replaced (photo rule of 2026-12-10). `source.py` now asks Wikimedia for a standard 1920px thumbnail: other widths were refused with 429, which caused the "downloads refused" notes of 2026-12-10.
- **Signal's opening photo** (CI follow-up): the cinema wall (moorish-cinema) is very detailed, so its phone-size copy is 202 KB, and Signal's
  home scored 95 locally in 3 of 5 Lighthouse runs and 94 on CI. It swaps places with the ceiling rosette (102 KB): the rosette opens the
  home page, the cinema wall moves to About's tall band. Five runs now score 98-100. Tried and dropped: loading the first photo eagerly
  with high priority (on phones the headline is the largest thing on screen, so the photo only slowed its font) and smoothing the photo
  (lost the carved lattice).

## F124: Personal portfolio template (2026-12-10)

- New template `templates/portfolio.crust` (Tavi Marsh Design, a freelance brand and packaging designer): Home, Work,
  About, Contact, a two-post "Notes" blog, linked section `contact-strip`. Fifth store entry, free, showing Home, Work
  and About. Built only from existing blocks; no content-format change, no migration.
- Direction B "Framed" (F123): headline, buttons and three facts on a plain ground with one photo beside them; no text on
  photos; one dark band per page (the closing strip). Look: Maison · Bordeaux (Bodoni Moda + Hanken Grotesk, square
  corners), chosen because it is light, warm and unlike Harbour, Signal, Corner and Showcase. No new look needed.
- Photos: five of the seven planned. `desk-light.jpg` (a laptop brand mark is readable) and `notebooks-stack.jpg` (embossed
  brand logo on the covers) are left out under the no-logos rule and their files deleted
  (with their ASSET_LICENSES rows). `studio-plant.jpg` was resized to 1280 px to fit the 400 KB limit.
- The "Studio notes" gallery became a photo beside a short note, and the About dark photo band became a plain surface
  statement (nothing on a photo).
- Gap: the tall frame in the opening is a normal Image (landscape bowl). Once F123's frame and focus props exist, the
  hero and About photo can use a tall crop; that is a content edit, not a format change.
- Reversible: remove the list entry, the template file, `portfolio.ts` and its store pictures.

## F125: Clinic and wellness template (2026-12-17)

- New template `templates/clinic.crust` (Alder Row Physiotherapy, Leeds): Home, Treatments, Team, Book, a news blog with
  two posts, linked section `book-strip`. Sixth store entry, free, showing Home, Treatments and Book. Built only from
  existing blocks; no content-format change, no migration.
- Direction B "Framed" (F123): the Home opening uses `framedHero` with the tall reception crop; no text on photos; one
  dark band per page (the closing strip). Look: Clinic · Sage (Plus Jakarta Sans + DM Sans, pale green and deep forest),
  chosen because it is calm, light and green, unlike Harbour, Signal, Corner, Showcase and Portfolio. No new look needed.
- Photos: three CC0 photos (reception, plants on a stand, pothos on a windowsill) and two 4:5 crops, all listed in
  ASSET_LICENSES.md, no brand marks. The reception photo is used twice (tall crop in the opening, full width on
  Treatments) and the plants photo only as the map's stand-in picture; the window plant is used on Home
  (tall) and Team. No portraits exist, so the Team page has none.
- Every made-up name, price, phone number and address is marked to replace, as in the other templates.
- Gap: only three distinct photos; a real clinic should swap in its own (the template says so).
- Reversible: remove the list entry, the template file, `clinic.ts`, `photos/clinic/` and its store pictures.
- Hook commands in `.claude/settings.json` now start with `"$CLAUDE_PROJECT_DIR"/`: a relative path failed when the shell
  was in a subfolder (owner saw "A hook gave no usable answer"). `npm run next` reads ranges such as "F122 to F130" in the
  model plan.
- Owner, 2026-12-17: F126, F127 and F128 are built side by side by parallel Sonnet helpers, each in its own worktree;
  checks and PRs stay one at a time (this relaxes "one helper at a time" for these three only).

- Owner, 2026-12-17: F130's audit uses Anthropic's Design plugin as planned (not Impeccable), once at the end over all ten
  templates; no early baseline audit. The plugin was still not enabled on 2026-12-17.

## F128: App or software launch template (2026-12-17)

- New template `templates/launch.crust` (Tidemark, a made-up budgeting app for freelancers): Home, Features, Pricing,
  Contact, and a Changelog (the blog, three release notes), linked section `download-strip`. Built only from existing
  blocks; no content-format change, no migration. Finished from the saved WIP draft (made against an older main).
- Direction B "Framed" (F123): the Home opening uses `framedHero` with a tall photo; no text on photos; one dark band
  per page (the closing "Try Tidemark" strip). The draft's header top bar was dropped because its primary colour is
  black in this look and would have been a second dark band.
- Look: Studio · Paper (white and black, mono labels, square buttons, dramatic headings). The draft used Launch ·
  Daylight, but that is violet, the generic software-maker look; Paper is crisp and distinct from Harbour, Signal
  (Nordic · Flare), Corner, Showcase, Portfolio (Maison · Bordeaux) and Clinic (Clinic · Sage).
- Photos (5, CC0 or public domain, in ASSET_LICENSES.md): glass tower seen from below (tall opening frame), two glass
  towers, city lights from the ISS, a bright office lounge, the Earth's limb at night. The draft's three drawn app
  screens, the optic transceiver (readable label and QR code) and the server aisle (brand lettering) were removed:
  rule is no readable text or brands, so no app screenshots.
- Name: "Tidemark" replaces the draft's "Tally", which is a real product. It is one string in `launch.ts`/`starter.ts`.
  Every made-up name, price, number and photo is marked to replace, as in the other templates.
- The starter test now allows a template its own post count (Launch has three release notes) and linked-strip name.
- Store: not touched here (no list entry, store page or pictures); the lead integrates them after the three helpers.
- Gaps (proposals if wanted): a device-frame block, app-store badges, a changelog block with version tags (faked with
  posts and a check list), a monthly/yearly toggle on Pricing, "Featured in" logos (omitted on purpose). Only five
  photos, none showing the product; a real maker should add their own screenshots.
- Reversible: remove the template file, `launch.ts` and `photos/launch/`.

## F126: Local trades template (2026-12-17)

- New template `templates/trades.crust` (Hartley & Pike, Reading: plumbing, electrics, decorating and garden jobs): Home,
  Services, Areas, Get a quote, a "Tips" blog with two posts, linked section `quote-strip`. Built only from existing
  blocks; no content-format change, no migration. Not yet in `store/list.json` (the lead integrates it with the store
  pictures).
- Direction B "Framed" (F123): the Home opening uses `framedHero` with a tall paint-roller photo; no text on photos; one
  dark band per page (the closing strip). Look: Playground · Sunny (bold, heavy type, pill buttons, warm cream with a
  strong violet), chosen because it is sturdy and friendly and unlike Harbour, Signal, Corner, Showcase, Portfolio
  (Maison · Bordeaux) and Clinic (Clinic · Sage). Nordic · Fjord (steel blue) was the other candidate; it shares a family
  with Signal. No new look needed.
- Photos: five CC0 photos from the WordPress Photo Directory via Openverse (paint roller, garden tools, ladder, pipe
  fitting, cobbled street), all in ASSET_LICENSES.md, no faces, logos or readable text. Two tall frames for Home.
  The garden-tools tall photo was resized to 896×1120 to stay under 400 KB. The Wikimedia search returned only CC BY-SA
  tool photos, so none was used. `conduit-wiring.jpg` (an earlier pick) was not used: its cable tags are readable.
- Every made-up name, price, phone number and address is marked to replace, as in the other templates.
- Gap: no photo of a van or a finished bathroom; a real tradesperson should swap in their own work (the template says so).
- Reversible: remove the list entry, the template file, `trades.ts` and `photos/trades/` (and its store pictures).
- Lead, at integration (2026-12-17): F126 and F127 both chose Playground · Sunny. Community (F127) keeps it (the Style
  library's look for community groups); Trades moves to **Atelier · Clay** (warm clay paper, burnt-orange accent, pill
  buttons), a family no other template uses. Reversible: one line in `starter.ts`.

## F127: Non-profit and community template (2026-12-17)

- New template `templates/community.crust` (Little Orchard Community Garden and Food Share, a made-up Bristol charity):
  Home, Our work, Get involved (with the contact form), a "News" blog with two posts, linked section `join-strip`.
  Built only from existing blocks; no content-format change, no migration.
- Direction B "Framed" (F123): the Home opening uses `framedHero` with a tall photo; no text on photos; one dark band
  per page (the closing strip). Look: Playground · Sunny (warm cream, rounded shapes, friendly type, violet accent),
  chosen because it is warm and welcoming and unlike Harbour, Signal, Corner, Showcase, Portfolio and Clinic (green).
  No new look needed.
- Donations: Crust has no payment features, so the header "Donate" button and the Donate buttons on Home and Get
  involved go to an external page, `https://donate.example.org/little-orchard`, a link to replace.
- Photos: three CC0 images, none with faces, logos or readable text: a community larder cupboard (Wikimedia Commons,
  cropped to drop the mosaic sign above the door), bowls of okra and aubergines on a market tarpaulin (Wikimedia
  Commons, cropped to drop the seller at the edge) and a stack of books by a plant (WordPress Photo Directory, picked
  earlier). Logged in ASSET_LICENSES.md. Rejected: a supermarket vegetable wall (readable signs and prices) and
  compost bins (dull).
- Every made-up name, number, address, phone number and charity number is marked to replace, as in the other templates.
- Gap: only three distinct photos, and the larder photo shows empty shelves; a real charity should swap in its own.
- Gap: the 'shows up in the Start from a template gallery' test failed in the parallel helper's worktree (the
  gallery's glob listing did not see the new file there); to be re-run when integrated in the main checkout.
- Reversible: remove the list entry, the template file, `community.ts`, `photos/community/` and its store pictures.
- Lead, at integration (2026-12-17): the books photo is Writer's (F129), so Community's "Reading corner" became a
  "Seed and plant swap" with a public-domain photo of a seedling in a green pot (Wikimedia Commons, resized to
  1600x1200 for the 400 KB cap); the winter news post's cover and wording follow. The gallery test passes in the main
  checkout. Store pictures taken; other templates' re-shot pictures restored and media.json sizes matched to the files.

## F129: Writer and newsletter template (2026-12-17)

- New template `templates/writer.crust` (The Slow Letter, a weekly essay letter by a made-up writer): Home, About,
  Subscribe, a "Posts" blog with four posts, linked section `subscribe-strip`. Built only from existing blocks; no
  content-format change, no migration. Store entry, free, is left for the integrating step (`store/list.json` and
  `store.test.ts` are not touched here).
- Direction B "Framed" (F123): the Home opening uses `framedHero` with a tall crop; no text on photos; one dark band per
  page (the closing strip). Posts first: the Latest posts block (F119) sits directly under the opening on Home, and a
  second one (two posts, no heading) on Subscribe as "a taste first".
- Look: Heritage · Parchment (Cormorant Garamond over Lora, warm paper, deep brown): a reading look with a serif body and
  a comfortable measure, unlike the five earlier looks. It shares the Heritage look with nothing so far.
- Subscribe: no newsletter service exists. The page uses the form block, which already shows "not connected yet" on the
  site until the owner connects it, and sends to the site's own form inbox. No external-link button was added, since a made-up
  link would be one more thing to replace.
- Photos: six CC0 photos from the WordPress Photo Directory (all in ASSET_LICENSES.md): a 4:5 crop of the portrait original
  of books-plant for the opening, pen-notebook (About, Home), and four post covers (iced coffee, cappuccino, books and plant,
  wheat path). `bookshelf.jpg` was dropped (readable book titles on the spines) and its row removed; `post-cover-alt.jpg` was
  resized to 1400 px to stay under 400 KB. No faces, no brand marks.
- Every made-up name, number, quote and photo is marked to replace, as in the other templates.
- Gap/proposal: a real newsletter needs a way to collect addresses into a mailing service (list, double opt-in, unsubscribe).
  Proposal: a "Newsletter signup" block that posts to a service the owner connects, or a documented hand-off to a free
  provider. Until then the form block is a stand-in; the FAQ points feed-reader people to the built-in RSS feed (`/blog/feed.xml`).
- Reversible: remove the template file, `writer.ts`, `photos/writer/` and its rows.

## F131 Stay template (2026-12-18)

- New template `templates/stay.crust` ("Wren Hollow", a four-room guesthouse in the hills; every name, price and photo
  marked to replace): Home, Rooms, Breakfast, The area, Your stay, About and Book, a "Journal" with five posts, and the
  linked section `book-strip`. Built only from existing blocks; no content-format change, no migration. Store entry, free
  (`store/list.json`), store pages and pictures added; `store.test.ts` and `starter-template.test.ts` list it.
- Made with the Hallmark skill: job "book" (anatomy: the action is "Ask about a date", in the header, the opening and a
  closing strip; the page is built around the rooms, the table, the area and the terms, not figures-steps-email). Opening is
  Direction B "Framed" (F123): headline, one sentence, two actions and three hard facts beside one tall photo.
- Look "Hedgerow" (new Style library look, pair `hedgerow`: Prata over Manrope). Hallmark's oklch theme tokens were
  converted to hex. Variation Hedge (the template): background #032615, surface #143423, text #EEE7D8, muted #88A48D,
  primary (chartreuse) #CAE430, on-primary #012111. Contrast: text on background 13.2:1, text on surface 11.0:1, muted on
  background 6.0:1, muted on surface 5.0:1, primary on background 11.3:1, on-primary on primary 11.9:1 (all above 4.5:1).
  Sloe (plum) and Cream (light, #F4EEE0 with #032615 ink, #446401 accent) are the two other variations.
- Prata is bundled (`@fontsource/prata`, SIL OFL 1.1, licence file included, listed in the font-sizes table). Free, so within
  the owner's font rule of 2026-11-02.
- Booking is an enquiry: the form block (it shows "not connected yet" until the owner connects it), a deposit table and
  steps in plain words. There is no live calendar, and no payment. Prices, 25% deposit, cancellation terms and the
  walks are invented stand-ins.
- Photos (12, all in ASSET_LICENSES.md, CC0 or public domain, from Wikimedia Commons; each under 400 KB, no faces, no readable
  text, no Unsplash-origin files): hills-tall (Moorland above Oxenhope, CC0, 4:5 crop), room-loft (attic bedroom, Kelmscott
  Manor, public domain), room-orchard, room-long (cottage bedrooms, Jack London's Cottage, CC0), room-brook (Coleridge
  Cottage, CC0), breakfast-plate, jam-jars, windfalls, orchard-path (3:2 crop of a portrait original), moor-trees, moor-wall,
  hill-track (Peak District series, CC0). The rooms are museum houses, since no CC0 guest-room photo with the right feel was
  found; replace them with the owner's own. Names changed from the first plan: `gate-path` became `hill-track` (the photo
  is a stone track, not a gate), and its captions were changed to match.
- Floor items waived on the record: the CSS stamp / critique line (15) and `tokens.css` do not apply, because Crust writes
  its CSS from the site's tokens and not from a hand-written file; colours and fonts already go only through tokens. The
  "about 80 words on any one screen" rule (13) holds for the hero and the prose sections; the tables (rooms, prices,
  cancellation) and the FAQ are reference content a guest wants whole, so they run longer on purpose.
- Sloplint (`--genre editorial`, on the rendered pages): no finding on the template's own content remains except waived
  ones. Fixed from content: the arrow glued to two button labels (now plain buttons), hero sentences cut to one sentence,
  headings shortened so the opening and its action fit 1280 x 800. Waived: every `FAIL`/`REFLEX` on the engine CSS that
  Crust writes for every site (no Hallmark stamp, `#` literals in `--cr-sec-*` section tokens written from the site's tokens,
  `.cr-eyebrow` and `.cr-card-cover` rules that no Stay page uses, the lightbox `overflow-x: hidden`, `.cr-form-fields:disabled`,
  the video player, no `:active` style, bare `1fr` in `.cr-post-list-list`); these are Crust engine matters, not the template's,
  and are the same on all ten earlier templates. Page word counts (about 500 to 570 on Home, Rooms and Book) are over the
  450-word warning because the prices, cancellation terms and FAQ are reference content a guest wants whole.
- Found while building: the "All posts" link under the Latest posts block (`.cr-latest-all a`) has no colour rule, so on a dark
  look it falls back to the browser's blue (contrast 1.7:1; axe fails). Stay avoids it (link label left empty, a normal link
  under the block); no earlier template has shown it (it passes axe on their looks). Proposed small fix: style `.cr-latest-all a` like
  `.cr-search-results a`. Not changed here because it would alter the Writer pictures.
- Gaps found (Proposals): 1. A booking block with live availability and a deposit link; until then enquiry-by-form is the
  honest version. 2. A "price from" or rate-table block that reads prices from one place, so a price changed in one place
  changes everywhere (rooms page, home facts, strip). 3. A map or "how to find us" block (the template has the address and
  directions as text).
- Reversible: remove `stay.ts`, `photos/stay/`, its rows in ASSET_LICENSES.md, the store entry and `templates/stay.crust`.
  The Hedgerow look and Prata stay as they cost nothing to keep.

## F132 Gather template (2026-12-18)

- New template `templates/gather.crust` ("Folio Fair", a made-up two-day small-press fair in a corn exchange, 12 and 13 June
  2027; every name, price, date and photo marked to replace): Home, Programme, Makers, Tickets, Travel, Exhibit and About, a
  "News" list with five posts, and the linked section `tickets-strip`. Built only from existing blocks; no content-format
  change, no migration. Store entry, free (`store/list.json`), store pages and pictures added; `store.test.ts` and
  `starter-template.test.ts` list it.
- Made with the Hallmark skill: job "attend" (tickets in the header from the first screen; the date and the place are the
  headline; a schedule by day; ticket tiers with prices; venue and travel; questions; ends on tickets again), theme Paste-up.
  Opening is Direction B "Framed" (F123).
- Look "Paste-up" (new Style library look, pair `pasteup`: League Gothic over Newsreader). Hallmark's oklch tokens converted to
  hex. Variation Kraft (the template): #C4A179 ground, #F7F5EF copy-white cards, #130E0B toner-black ink, buttons and links.
  Owner's decision (A): Hallmark's fluorescent yellow cannot be the Kraft brand colour, because primary is also the link colour
  in Crust (yellow on kraft is about 2:1); Kraft uses black toner buttons and the yellow lives in Black wall (#ECF423 on
  #1D1713). Sugar paper (#BBD1BF) is the third variation. All contrast tests pass.
  Owner, 2026-12-18: "Go with kraft and black buttons" (snapshot `design/gather-colour-2026-12-18.html`,
  https://claude.ai/artifact/MFis6Qitbw7QHckuaWwgRC).
- Opus review fixes: (1) Engine fix for every template: a button in the site header or footer drew its keyboard focus ring in
  its own label colour (the generic header rule uses `currentColor`), so a filled header button had a white ring on a white
  header, about 1:1. `styles.css` now gives `.cr-site-header a.cr-button:focus-visible` (and the footer's) the band's ink,
  `--cr-sec-ink` (Gather: black on copy white, about 18:1); test in `review-fixes.test.tsx`. Other templates' pictures don't
  change (focus only). (2) Ticket buttons relabelled "Reserve a day", "Reserve a weekend", "Reserve a concession",
  "Reserve a free place" (the "Reserve £6 day" wording read as a typo). (3) Checked: at 375 px the header button sits in the
  menu and the page does not scroll sideways.
- CI: the `site-checks` job's time limit goes from 35 to 60 minutes. Its axe step builds and checks every template demo;
  F131's run took 34m45s and F132's was stopped at 35 minutes during Lighthouse (axe had passed, about 29 min). Reversible.
  Proposal for F130 or later: build only the demos whose template changed, or split axe on the store into its own job.
- League Gothic is bundled (`@fontsource/league-gothic` 5.3.1, SIL OFL 1.1, Latin and Latin-ext, licence line added, size
  table updated). Free, so within the owner's font rule of 2026-11-02.
- Tickets: there is no payment in Crust. The page says so: reserve on the form (it shows "not connected yet" until the owner
  connects it) and pay at the door by card or cash. Prices (Day £6, Weekend £10, Concession £4, Under 16 free), table fees,
  the application deadline and every programme time are invented stand-ins. The programme has two tables (Saturday, Sunday)
  under two headings, not tabs, because the Tabs block holds text only and cannot hold a table.
- Photos (10, all in ASSET_LICENSES.md, CC0 or public domain, from Wikimedia Commons; each under 400 KB, no faces, no logos,
  no readable text, no Unsplash-origin files; each made black and white with crushed greys: `-colorspace Gray
  -sigmoidal-contrast 4,50%`): press-tall (Belgrade museum printing press, CC0, cropped to the top half to lose a brass plate),
  riso (risograph ink drums, public domain, cropped to the drums to lose the machine's logo and a book spine),
  ink-rollers (inking rollers, public domain), stapler-green and stapler-black (CC0), paper-stack (the page edge of an old
  book, CC0, cropped away from a page of text), hall-interior (Derby Market Hall roof, CC0, cropped above the signs and the
  crowd), corn-exchange (Rochester Corn Exchange, CC0, cropped above the door sign), bike-racks and bike-hoops (CC0). Not
  found as CC0 / public domain without faces or text: a railway platform, a fair table, a stack of printed paper. The bike
  racks stand in for the station, and the tables page uses the inking rollers; replace them with the owner's own.
- Floor items waived on the record: as for Stay (the CSS stamp and `tokens.css` do not apply). The "about 80 words on any one
  screen" rule holds for every opening; the programme tables, the ticket questions, the makers grid and the fee and
  application sections are reference content and run longer on purpose.
- Sloplint (`--genre playful`, on the rendered pages, served over http so fonts and photos load): no finding on the template's
  own content remains except waived ones. Fixed from content: an en dash in a fact ("10–5" is now "10 to 5"), the News
  heading read as an eyebrow, four ticket buttons that wrapped at 1024 px, the travel opening's three text blocks,
  paragraphs and headlines under the opening cut to one short sentence. Waived: every `FAIL`/`REFLEX` on the engine CSS that
  Crust writes for every site (the same set as Stay: `#` literals in `--cr-sec-*` section tokens, `.cr-card-cover` and video
  rules, no `:active` style, `overflow-x: hidden` in the lightbox, off-scale form paddings, the full-height hero running
  past the fold by the header's height). The opening and its buttons sit inside 1280 x 800. Pages over 450 words are
  the programme, tickets, fees and questions pages (reference content).
- The Latest posts "All posts" link (`.cr-latest-all a`) has no colour rule (found in F131); Gather avoids it as Stay does
  (empty label, a normal link below).
- Gaps found (Proposals): 1. A real ticket or payment flow (card payment, a ticket with a code); until then, reserve by form and
  pay at the door. 2. Tabs that hold blocks, so a programme can be one table per day behind tabs. 3. Hallmark's Paste-up
  details Crust cannot do: hard offset shadows on buttons and cards, tilted sheets, an uppercase option on headings (League
  Gothic is set in sentence case), a fibre texture on the paper, and photos printed with multiply over the ground.
  4. A schedule block (time, title, place, with a filter by day or room).
- Reversible: remove `gather.ts`, `photos/gather/`, its rows in ASSET_LICENSES.md, the store entry and `templates/gather.crust`.
  The Paste-up look and League Gothic stay as they cost nothing to keep.

## F133 Academy template (2026-12-22)

- New template `templates/academy.crust` ("Kiln Lane School of Making", a made-up school of woodwork, letterpress and
  ceramics; every name, price, date and photo is a stand-in to replace): Home, Courses, Tutors, Dates, Fees and funding,
  Apply and Visit, a "News" list with five posts, and the linked section `apply-strip`. Built only from existing blocks;
  no content-format change, no migration. Store entry, free, store page and pictures added.
- Made with the Hallmark skill: job "join" (Apply in the header and the opening; an evening class hour by hour; courses
  with prices; first-visit questions; ends on applying), theme Werkstatt. Sentence case: Crust has no uppercase heading
  option.
- Look "Werkstatt" (new Style library look, pair `werkstatt`: Jost over Karla, both SIL OFL 1.1 via @fontsource-variable):
  square buttons, radius 0, weight 700 headings, underlined links, flat cards, plain labels.
  Owner chose colour direction C (Claude recommended A; snapshot `design/academy-colour-2026-12-21.html`,
  https://claude.ai/artifact/7kDMPS2roes3iBeWJpNp8A).
  - Blackboard (default, template base): bg #110F0D, surface #1D1A16, text #E3DDD3, muted #A69D90, primary #F4C929 with
    #14110E. Text 14.16:1 on bg, 12.83:1 on surface; muted 7.15 and 6.48; primary 12.05 and 10.92; button label 11.85.
  - Putty: bg #D2C9B9, surface #E2DCCF, text and primary #14110E, muted #4B433E, button label #F6F1E9. Text 11.46 / 13.77;
    muted 5.89 / 7.08; button label 16.73.
  - Blue field: bg #2351DE, surface #1B44C2, text #EEE7D9, muted #E4DFD3, primary #E4DDCE with #14110E. Text 5.17 / 6.43;
    muted 4.78 / 5.95; primary 4.70 / 5.86; button label 13.91. The agreed putty (#D2C9B9) as primary on blue is only
    3.87:1, under the 4.5 needed for links, so it was lightened to #E4DDCE.
- Bands: the template sets two section styles itself (`sectionStyles` is now an optional field of a starter): "Dark" is
  Putty (the Apply band) and "Primary" is Blue field (the open evening band), so "Primary" is blue here, not yellow.
- Photos (8, all in ASSET_LICENSES.md, CC0 or public domain from Wikimedia Commons, each under 400 KB, no faces, logos or
  readable text, made black and white with `-colorspace Gray -sigmoidal-contrast 4,50%`): bench planes (three from one
  shoot), wood shavings, a type case, a hand press, potter's wheels and a car kiln. No good hand-building photo arrived
  (Commons refused further downloads for a while), so that course shows the kiln. The Visit map's picture is the wheels
  photo. Replace them all with the school's own.
- Facts kept consistent: £480 for ten weeks with materials, eight to a class, bursary £240, bench year £6,900. All dates
  are 2027 (bench year to July 2028). The bench closing date is Friday 7 May (short enough for the Figures box).
- No payment in Crust: the pages say an invoice is sent. The form shows "not connected yet" until it is connected. No
  testimonials, accreditation or real organisations.
- Waived, as for Stay and Gather: the CSS stamp and `tokens.css`; engine-CSS sloplint findings (opening past the fold at
  1920 and 1440, inner openings shorter than the screen, four font weights); "about 80 words a screen" and section counts
  on the table, form, question and Home pages; narrow reading sections. The "Apply for a place" wraps at 320px report is
  the button inside the closed phone menu (open, it is one line).
- Gaps found (Proposals): 1. A brand colour per card or section, for Hallmark's yellow / red / blue shop coding. 2. A term
  or schedule block, and prices typed once and reused. 3. Payment and places left. 4. An uppercase heading option.
  5. Engine bug: left-aligned Figures in the "boxes" look lose their left padding in the first column on phones
  (`blocks-v3-css.ts`, max-width 767px rule); this template centres them to avoid it.
- Reversible: remove `academy.ts`, `photos/academy/`, its ASSET_LICENSES.md rows, the store entry and
  `templates/academy.crust`. The Werkstatt look and fonts can stay.

## F134 Bistro template (2026-12-22)

- New template `templates/bistro.crust` ("Lamp Street", a made-up restaurant with a wood oven in the made-up town of
  Brackenford; every name, price and picture is a stand-in): Home, Menu, Drinks, The kitchen, Private dining, Visit and
  Book, a "Notes" list with five posts, and the linked section `book-strip`. Existing blocks only, no content-format
  change. Store entry, free, store page and pictures added.
- Made with the Hallmark skill: job "book" (Book in the header, the opening and beside the menu), theme Spore.
- Look "Spore" (new Style library look, pair `spore`: Young Serif over Instrument Sans, both already bundled): weight 400,
  "bold" type scale (the theme's larger scale put the opening below the fold), pill buttons, 14px corners, flat cards,
  sentence case. Owner chose colour direction C "Lamp" (`design/bistro-counsel-colour-2026-12-22.html`).
  - Lamp (default): bg #080504, surface #130E0A, text #F1E7D2, muted #9D9388, primary #D5A13C with #080504.
  - Cellar (the theme's oyster pink) and Cream (terracotta, direction B) are the other colourways.
  - The "Dark" section style is a raised warm band, #1D1611. Contrast is checked by the look tests and check:template.
- The home page does not use `framedHero`: a full-width painting (Claesz, cropped to 2.2:1), headline "Supper by the
  oven" and "Book a table" beneath it, then tonight's menu as ruled rows. Phones get a 3:2 crop of the same painting.
- Site language `en-GB`, so dates read "15 December 2026" (a starter may set `language`).
- Pictures: eight public-domain works from the Art Institute of Chicago (`source.py get aic`), in ASSET_LICENSES.md, each
  credited by painter and year on the page or at the end of the post; described as paintings (the Bonvin as a drawing),
  never as the restaurant. 131407 and 84709 skipped, as agreed. The Moillon only downloaded at 843x607, so it is used
  at half width or smaller.
- Departures: "Notes" is in the footer and on Home but not the header menu (six items wrapped at tablet width). No Map
  block (no pin on a real place). Hours are a two-column table so nothing scrolls at 390px.
- Facts kept consistent: supper Tue to Sat 17:30 to 22:00 (last table 21:00, last orders 21:15), lunch Fri and Sat 12:00
  to 14:30 (13:45, 14:00), tables to 8, back room 9 to 18 at £42 supper and £30 lunch, deposit £10 a head, oven lit 09:00.
- Waived, as for Academy: the CSS stamp and tokens; engine-CSS sloplint findings; words-per-screen on the menu, table and
  form pages; short inner pages and narrow reading sections; "Book a table" wrapping in the closed phone menu at 320px.
- Gaps found (Proposals): 1. A menu block (dish, description, dietary words, price). 2. A real booking picker (party, date,
  time) and date fields in the form. 3. Captions or credits on post covers.
- After the F130 merge: Bistro is in the photo-first group of openings; the private-dining prices sit across the full width
  (in a column, "£30" broke in two at tablet width).
- Build time: each store demo keeps its own photo copies (`.crust-cache/demos/<id>`); before, every demo cleared the last one's,
  so each run encoded all photos again. CI's template check may take 30 minutes (was 20): it now covers fifteen templates.
- Reversible: remove `bistro.ts`, `photos/bistro/`, its ASSET_LICENSES.md rows, the store entry and
  `templates/bistro.crust`. The Spore look can stay.

## Button gap in template openings (2026-12-17)

- All ten templates' openings (kit `framedHero`) put the two buttons in a
  Columns block split one third / two thirds, so the second button sits on
  the one-third line and the gap varies (about 30 to 70px).
- Options on https://claude.ai/artifact/KjHJywZZYjjPgdd69btsNA
  (`design/button-gap-2026-12-17.html`): A buttons together, B equal widths,
  C one-quarter columns. **Owner chose A (Claude's recommendation).**
- Plan (F130, first fix): new Columns width "Fit content" (flex, 12px gap,
  wraps on phones, 44px targets), used by `framedHero`; extends the widths
  enum only, old pages unchanged, no migration. Rebuild templates and
  re-shoot store pictures.
- **Built (2026-12-17):** width id `fit`, label "Fit content", for 2 and 3
  columns. CSS grid `repeat(n, fit-content(100%))` with
  `justify-content: start` (columns hug their content, shrink before they
  overflow); other widths now say `justify-content: normal` so a phone
  choice doesn't leak up. Gap is the block's own gap (`sm`, 16px) instead of
  a fixed 12px, so it follows the site's spacing scale. Phones keep
  "Stacked": full-width buttons, one per row (44px targets). `framedHero`
  uses it on desktop and tablet; all ten templates rebuilt and re-shot.

## Five Hallmark templates, F131 to F135 (2026-12-17)

- Owner, 2026-12-17: "Create another 5 templates. A full multi-page
  template, but create it with https://github.com/nutlope/hallmark. I want a
  really complex template." He asked for the scope, so Claude added F131 to
  F135 to features.json; F130 (audit) now follows them and covers fifteen.
- Hallmark (MIT, commit 04977e1) is copied unchanged into
  `.claude/skills/hallmark/` with LICENSE and SOURCE.md, like
  gemini-frontend-design. Its `imagegen.mjs` (paid image API) is not used.
- Hallmark writes hand-made HTML; Crust templates are content JSON made of
  existing blocks. So each template takes from Hallmark: one theme (made a
  new Style library look: fonts from the bundled set, adding an OFL
  @fontsource font only where the theme's face has no close match; colours
  converted from oklch to hex and checked by the look contrast tests), the
  job anatomy (`references/anatomy.md`), the layout and Floor rules, and
  sloplint on the rendered pages. Floor items that only fit hand-written
  HTML (CSS stamp, tokens.css) are waived and noted per template.
- Themes, picked by the deal and keywords, spread across light, mid and
  dark grounds:

  | Feature | Template | Job | Theme | Fonts |
  | --- | --- | --- | --- | --- |
  | F131 | Stay (guesthouse) | book | Hedgerow, dark leaf green, chartreuse | Prata (new) / Manrope |
  | F132 | Gather (event) | attend | Pasteup, mid paper, zine | League Gothic (new) / Newsreader |
  | F133 | Academy (courses) | join | Werkstatt, mid, geometric | Jost, Karla (new) |
  | F134 | Bistro (restaurant) | book | Spore, dark | Young Serif / Instrument Sans |
  | F135 | Counsel (law, advisory) | hire | Almanac, mid paper | Hanken Grotesk / Newsreader |

- Each is 6 to 8 pages and 4 to 6 posts, one PR each, one Sonnet helper at
  a time; Opus plans and reviews.

## Two helpers for F134 and F135, up to three for F130 (owner, 2026-12-22)

- He asked how many helpers would finish the project faster. Claude recommended two for the last two templates and up to
  three for the audit; owner: "yes, use two helpers, then three for the audit". Replaces "one helper at a time" (2026-12-11).
- Why not more: the templates share the starter list, fonts and store pages, store pictures and full checks run one at a time,
  and each template still needs its own PR and his colour choice.
- Same day, owner: "Set the new helpers to Sonnet 5.6. Put this inside the global rule." In CLAUDE.md "Helper agents"; it also
  replaces Haiku for the helpers in the `crust-audit` skill.
- Same day, owner: "Can you do things parallelly? use as much as how many helpers Sonnet 5.6 you needed." Replaces the limits of two
  and three helpers. The audit of the 13 finished templates (F130) starts now; Bistro and Counsel are audited when built.
- Same day, owner: "yes, publish the store now." Store publish started by hand (run 50973996363), real payments off.

## F130 audit, first pass (2026-12-22)

- Three helpers audited the 13 finished templates: 64 findings, all in `docs/audit/templates-2026-12.json` (evidence paths in it
  were session files). 37 wording and fact errors fixed in the templates, plus two accessibility ones in the shared CSS.
- **Phone menu (A-01, WCAG 2.4.11):** Tab could reach links hidden behind the open menu. Fixed with CSS (`:has(:focus-visible)`),
  not a script, because published pages work without JavaScript. Esc still closes the menu only on sites with a dropdown (A-02, open).
- **Send, Subscribe and Search** lost their outline in outlined looks (A-03): `border: 0` removed.
- **Every home page opens with the same `framedHero`** (D-01), Direction B of F123, which the owner chose; Claude then reused it for
  F131 to F133. Bistro and Counsel get their own openings. Changing the finished ones waits for his choice on the audit page.
- Waiting for the owner: D-01 to D-18, invented ratings and results (C-39), maps of real places (C-40), Portfolio's bowls (C-19).
- Demo phone numbers now use Ofcom's ranges reserved for drama.
- **Owner's answers, 2026-12-22:** "Template audit choices all A": (1) four openings: photo first (Showcase, Stay, Corner, Bistro), words
  first (Community, Signal, Writer), facts first (Trades, Gather, Counsel), framed (Clinic, Harbour, Academy, Portfolio, Launch);
  (2) drawn pictures for Launch and Portfolio; (3) phones: photo on the first screen, header button beside Menu; (4) plain facts
  instead of made-up ratings and results. "Bistro: C" (black with ochre). "Counsel: find more attractive color".
- **F130 second pass, 2026-12-22 (Claude):** the four choices are built. Openings: `photoHero`, `wordsHero`, `factsHero` and `framedHero` in
  `kit.ts`; photo-first pages show a 3:2 photo on phones and the wide crop on larger screens. Packaging (Portfolio) and app screens (Launch) are
  original drawings, sources in `scripts/starter-templates/drawn/`. For every Crust site: header button beside Menu on phones, tables of three or
  more columns become one block per row on phones, a figure in Stats shrinks to its column instead of breaking, the first section's photo loads
  first, latest posts take the colours of the section around them. Three fresh checks followed (design, facts, shared code and accessibility: axe,
  146 pages at two widths, no violations before the last fixes). Left open: A-02 (Esc closes the phone menu only where a script exists) and
  D-16 (Gather's photos are quiet objects, no crowd: needs other photos). Community's Donate button stays on a page that explains how to give.
- **A 720 px photo copy, and accurate widths on phones, 2026-12-22 (Claude).** CI scored Academy's home 91 for speed (needs 95). The
  test phone shows the opening photo 665 px wide but had to take the 960 copy. `VARIANT_WIDTHS` now has 720 (`media.rs`, `media.ts`),
  and `sizes` leaves out the 1rem page margins on phones. Opening photo 176 KB to 66 KB, score 97 to 99. Loading the first photo
  first stays: with real throttling it shows at about 3.4 s, against 3.9 s without. Academy's `bench-tall.jpg` is cropped to its
  4:5 frame. No content-format change; cached copies are made again once.


## F130, Bistro and Counsel (2026-12-22)

- One Sonnet helper audited both, read-only, at four widths. Thirteen findings (BC-01 to BC-13 in `docs/audit/templates-2026-12.json`), eleven
  fixed: allergens on the lamb and in the set supper, Counsel's order of quote and meeting, what a lease review covers, link names, spacing.
- Kept: "or write none" on Bistro's booking form, because the form block always requires its message; an optional message is a Proposal.
- Not covered by the audit: the forms' keyboard use and errors (not connected in a preview), screen readers, real devices.
- `scripts/store/pictures.ts` takes template names, so a change to one template retakes only its pictures.
- F130's review page: `design/review-2026-12-22.html`, built by `design/review-2026-12-22/build.py`; answers are in its `reviews` collection.

## F135 Counsel template (2026-12-22)

- New template `templates/counsel.crust` ("Tidewell Law", four solicitors in the invented harbour town of Marram Quay;
  every name, price and picture marked to replace): Home, Services, Fees, People, First meeting, Contact, a "Guides" list
  with five guides, and the linked section `book-strip`. Existing blocks only; no content-format change. Free in the
  store, with its page and pictures.
- **Colour (owner, 2026-12-22): "D and E is dope".** Both are kept: Sky (D) is the template's default, Midnight (E) the look's second
  variation, one click away in the Style settings. The pictures are toned blue and suit both. Lilac and Butter were dropped.
  Every pair is at least 4.5:1 (lowest: Sky link on page, 4.68:1); axe passes in both. Almanac is the only look with two variations.
- **Mono figures.** The look's font pair carries `figures: "ibm-plex-mono"`, so table figures, prices and Figures numbers
  are set in IBM Plex Mono. It is read from the two fonts already stored (Hanken Grotesk over Newsreader), so no new field.
  A site that had picked exactly those two fonts by hand would also get mono figures. Reversible.
- Facts first (D-01), kept apart from Trades and Gather: two thirds and one third, top aligned, the fees on a ruled
  sheet; on tablets the two columns are equal, because a third cut the fees off. Then a wide picture and ruled lists, no
  card rows. No "Contact" menu link: the header button goes there.
- The template's site language is `en-GB`, so guide dates read "24 November 2026" (a starter may now set `language`).
- The guides say how to prepare and what to ask, state no legal rules, and end by saying they are general information.
  Pictures are old photographs, paintings and one drawing from the Art Institute of Chicago (public domain), cropped and
  toned; grey masters are in `photos/counsel/grey/`. No portraits, no map.
- Hallmark (theme Almanac, job "hire"): sloplint on Home leaves the reference tables' word count, the fold and section
  spacing (Crust's spacing) and, at 320px, the wrapped site name and a wrap inside the closed phone menu. Waived.

## Template reviews, and new colours for Gather (2026-12-22)

- The owner reviewed all fifteen templates on the review page: fourteen Pass with no notes, recorded as `reviewed: true` on F105, F123 to
  F129, F131, F133, F134 and F135. Gather (F132): Fix, "colors are awful". F130 stays open until Gather is settled.
- Cause: every section is on "Background" (kraft #C4A179) and the photos are black and white. Nine directions on the real pages (A to C, then D to I when he asked for "more color options"), waiting
  for his choice: https://claude.ai/artifact/FCzeLKZJFCR535P1QvEJS3. Pictures made by `design/gather-recolour/shot.cjs` (run it from a scratch
  folder: it writes there, and needs `dist/store-demos/gather/site`). Its `D` table holds every colour and the style of each home section.
  Colours below: background, surface, text, muted, primary, on primary; then the "Dark" band and its text.
  - A Riso pink and blue (recommended): #FFFFFF #EEF0FA #1B2468 #444C86 #2A37A0 #FFFFFF; band #FF9DBB, #1B2468. Photos re-exported from
    #1B2468 to white.
  - B Poster yellow: #FFFFFF #F3F3F1 #141414 #4A4A4A #141414 #FFFFFF; band #FFDD1F, #141414.
  - C Tomato: #FFFFFF #FCE6DF #2A0F0B #66423B #C42F14 #FFFFFF; band is the primary, #C42F14 with white.
  - D Green and blush, E Orange and plum, F Lilac and red, G Mint and teal, H Night print, I Butter and cobalt (second choice): values are in
    `shot.cjs`, keys `green`, `orange`, `lilac`, `mint`, `night`, `butter`. D, H and I also need re-exported photos (`duo`). Text, link
    and button contrast is 4.5:1 or more in all nine.
- **He chose G, Mint and teal (2026-12-22). Built the same day.** Look `pasteup`: Mint replaces Kraft as the first colourway, Riso blue (from
  A) replaces Sugar paper, Black wall stays (each look needs three). The template's "Dark" style is the mint band #9BE3C4 with an
  inverse button (`sectionStyles`), used for every page's opening and Home's travel section; "Primary" is the teal #0B5C55. Header white.
  Sites already on Kraft or Sugar paper keep their colours (a site stores the colours, not the name); the Style panel shows them as custom.
  Photos stay black and white. Store pictures retaken. Not on the live store until he says publish.

## Owner's answers: publish, release, three features (2026-12-22)

In chat: "Gather pass, yes to all", to a message asking for exactly these:

- **F132 Gather passed**, which closes F130 (the template audit). Both `reviewed: true`.
- **Live store published** with the Mint and teal Gather (Publish store, run 51163242678, from `main` d2f54b3).
- **Desktop app 0.1.3**: version and "what's new" set here; after the merge, run Desktop installers from `main` with "all" and the
  downloads site on. Installed copies then update themselves.
- **Added to `features.json`:** F136 guided start (option C), F137 sample words in the header and footer (1A), F138 one Undo for
  everything (2A). Built in that order; the 0.1.3 app is released without them.

## Builder audit from a blank site (2026-12-22)

Three areas, 22 findings in `docs/audit/builder-2026-12/` (CO-1 to 5, SI-1 to 9, ED-1 to 8; ED-1 is CO-1). All fixed except the sample-text
part of SI-7. Tests: `apps/admin/src/audit-2026-12.test.tsx`, plus one each in `page-first`, `media-api` and `sections-v2-render`. Choices made alone (reversible):

- **A deleted page leaves the menu**, and links under it move up one level. A dead menu link on every page is worse than a missing one, and
  "Recently deleted" still brings the page back (not its menu link).
- **The site's saved version beats this browser's older saved copy.** Only unsaved changes in this browser win over it.
- **Two tabs:** a tab with nothing unsaved takes over the other's version; otherwise saving pauses and it asks. Two *devices* at once still
  have no check: the last save wins.
- **Desktop app: browser storage is kept per site** and swapped when a site opens. On the first start after this update, copies that are
  already saved in the site folder are dropped; unsaved ones stay with the site that opens first.
- **A shared section that is missing draws as nothing in quick edit's preview.** Publishing still stops on it, with its message.
- **Not checked:** the real desktop app, real saving to GitHub, live hosting, a screen reader, tablet width, most block side-panel fields,
  photo picking and focal point. Each results file lists its own `notChecked`.
- Seen, not built (scope is the owner's): no way to crop a photo, or to replace one everywhere it is used.

## 2026-12-22 F136 guided start (Claude, reversible)

- **Kinds:** ten plain answers, each showing one to a few templates. "Something else" shows all fifteen, and "See all" is always one click away.
- **Name:** replaces the template's made-up business name everywhere, except inside a street address ("14 Lamp Street" stays), since that is a detail to check, not the name.
- **Phone:** optional. Replaces every sample number and its link; goes in the footer if the template shows none. Left empty, the sample stays; one on the page is on the "To replace" list, one in the footer joins it with F137.
- **Pages left out:** Home and the page behind the header's button always stay. Links to a left-out page go too: menu, footer, buttons, cards and link-only lines, so a new site has no dead links.
- **Colours:** the template's own first, then its look's other versions. Fixed band colours made for the first version are dropped for the others, to keep contrast safe.
- **Checklist, not the "To replace" panel, on arrival:** both opened at once and the panel covered the checklist. "To replace" now starts closed with its count showing; focus goes to "Next steps".
- **The checklist stays while something is picked:** its settings are in the left panel already, so the right one showed them twice and hid the list.
- **Old ticks:** a finished "words" step counts as headline, photos and details.

## Owner's picks: Google sign-in, version history, client mode (2026-12-22)

- He wrote: "add Google sign-in for me, version history and client mode". Added as F139 (login option A), F140 (idea 1) and
  F141 (idea 3) from https://claude.ai/artifact/ANAvt2ADVfaW6eJRuogAc1. Built in that order after F137 and F138.
- Client mode needs clients to sign in, so F141 includes inviting people and roles (login option B). Visitor login (C) is not included.

## 2026-12-22 F137 sample words in the header and footer (Claude, reversible)

Built as he chose (1A). Closes the rest of audit finding SI-7.

- The marks are the sample words themselves (`placeholder` on the header and footer), not field names: they survive a moved column, and typing clears them with no extra write.
- One rule marks all fifteen starters. Launch and Signal have footers built from blocks; those blocks already carried marks and are listed under "On every page", with Change opening the shared section.
- A contact whose words were changed but whose link still goes to the sample address stays listed, as "Email link" or "Phone link": visitors would reach the wrong person.
- "Keep as is" saves the header or footer straight away, on its own; other unsaved changes stay unsaved.
- "Show" became "Change" for every row, so both groups work the same way. On a phone the list closes on Change, so it doesn't cover the field.
- Phone quick edit lists them in its Publish checks; Fix opens the full builder, the only place the header and footer can be edited.
- The guided start marks again after the answers, without the owner's own name and phone and without words the template's maker kept.
- Fixed on the way: a header or footer saved in the browser took missing optional fields from the site's own, which would have brought kept words back (`chrome-store.ts`).
- Left alone: sites already made from a template get no marks after the fact, because Crust can't tell their words from samples.

## 2026-12-23 F138 one Undo for everything (Claude, reversible)

Owner chose 2A (https://claude.ai/artifact/XbbzAiXRsqKyso1Ef8cfYE). Code: `apps/admin/src/undo/`.

- **One order:** page steps (Puck's own history) and site steps (styles, header, footer, menu) sit in one list, up to 200. Changes to the same thing within a second are one step.
- **"Undo style" is removed** from the Styles panel: two undo buttons with different reach is what 2A set out to fix. "Undo" on the save bar, which dropped every unsaved change, is now "Discard", and Discard is itself a step. It does not bring back the site's address, name or search details.
- **Switching pages** keeps the site steps and drops the page's own, because the other page is closed.
- **Deleting or renaming a page is not a step** (it has its own confirmation); menus kept in earlier steps follow it, so Undo never brings back a link to a page that is gone.
- **Saved at once, undone at once:** a menu change from the Pages panel, or "Keep as is", is saved straight away, so its undo is too. A style undone after Save counts as unsaved again.
- **Text boxes:** Ctrl/Cmd+Z while typing on the page, in a dialog or in a search box stays the browser's own.
- **The open panel and selection do not jump** on Undo; the message says what changed (WCAG 4.1.3), without moving focus and without a time limit (2.2.1). It sits over the page, above the bottom navigation in a narrow window.
- **Preview bug found on the way:** Puck skips a style sheet it has seen before, so returning to an earlier style left the preview unstyled. Each update now has its own number.
- **Not covered:** the phone's quick edit and the old Site settings screen keep what they had.

## 2026-12-23 F140 version history (owner's pick)

- **Owner chose A1** on https://claude.ai/artifact/8hUyLB34cTLuxz9z8fT6Un: a list in the sidebar with then and now side by side, one entry per sitting (a break of 30 minutes starts a new one; an entry opens to show its saves).
- **Nothing new is stored.** Every save is already kept (the web editor's saves, and the desktop app's site folder), so History only reads them. The options page said the desktop app starts empty: that was wrong. It has kept every save all along, so its History shows them from the first day.
- **Page only:** words, photos and blocks, with the page's title and search details. Versions are drawn with today's colours, header and footer, and the panel says so. A page's history follows it through a change of address and stops at a page that was deleted for good.
- **Bringing back is an ordinary change:** it goes on top as a new version, Undo takes it back, visitors see it after publishing. No "Are you sure?" because nothing can be lost. On the phone it waits for Save, like every change there.
- **Never by colour alone:** each difference is a sentence, and the outline on the page carries the word "Different". A sentence is a button that scrolls both pages to its place. While History is open the covered page can't be reached with the keyboard, and nothing inside the two drawings can be pressed.
- **Narrow windows** show Then or Now, not both: under 720 px two pages are too small to read.
- **The list opens on the sitting before this one**, so there is a comparison at once. Ten entries at a time; older ones on request.
- **A version with a block Crust no longer has** can be read but not brought back.
- **Sidebar no longer rebuilt when a page's title changes:** it would have closed History (and lost the keyboard's place).
- Built before F139, which it is listed after, because F139 waits for the owner's Google setup; neither needs the other.

## 2026-12-23 F141 client mode (owner's pick)

- **Owner chose A1** ("Go with your recommendation.") on https://claude.ai/artifact/UQvNid8UwrD9uzxfKD66ZW: the client types straight on their
  page; the client sends, the owner sees then and now, and publishes or sends back with a note.
- **A client never sends a page, only a list of edits** ("this part was X, now Y"). The browser and the server use one list of what may change
  (`client/edits.ts`), so the screen and the lock can't drift apart. One bad edit refuses the whole list. All other endpoints are closed to clients.
- **Buttons, links and a heading's small label stay the designer's.** A client can ask for them in the note.
- **Names, addresses, notes and unsent words are sealed** (AES-GCM with `PEOPLE_KEY`) because the repository is public, and save messages name nobody.
  The owner is named in the server's settings, not in a file, so no save can make a client the owner. If the settings go missing after people
  were invited, everyone is refused rather than let in as owner. The page format did not change, so no migration.
- **Photos a client uploads go into the library right away**, like the owner's; only their place on the page waits.
- **Both changed the same part:** nothing is picked beforehand, so nobody's words are lost by habit. Parts only the client changed go on top of the
  owner's page, also when it is open in the editor with unsaved work (one Undo step there).
- **"Add and publish" says that the owner's own saved changes go live too**, because publishing covers the whole site. It presses the Publish panel's
  own button, so sample words and unsaved pages are still caught.
- **The count reads "1 sent"** next to the number of changes waiting: one number for two different things would mislead.
- **People sits in Your site** and is left out of the desktop app, where nobody signs in. Crust sends no email; the owner passes the link on.
- **Moving parts stand still** while a client works on the page (WCAG 2.2.2), and locked parts can be reached with Tab so the reason is heard.

## 2026-12-23 F139 Google sign-in (Claude, reversible)

- Google and the email code are set up in Cloudflare Access; Crust's own code doesn't know which one was used, so saving, publishing and signing out take the same path.
- **Expired sign-in found on the way:** Access redirected the save to its own page, the browser blocked that, and Crust said "check your connection". Every request now sends `X-Requested-With: XMLHttpRequest`, for which Access answers 401 (checked on the live address), and any 401 reads "Your sign-in has run out" with what to do.
- The message sends people to a new tab instead of reloading, so an unsaved change stays on screen.

## 2026-12-24 Admin redesign: direction A

- **He chose "clear rooms"** over "straight onto your site" (B) and "Write or Design" (C). Why, the order and the rules: `docs/admin-redesign.md`.
- **Order of the steps:** the menu first (his first complaint). Settings and Design get their own pages before the editor's "Your site" tab goes, so nothing is ever without a home.
- **He approved the eight steps** (2026-12-24): F142 to F149.

## F142 The menu stays put (2026-12-24)

- **Only the person changes the menu's shape.** The narrow rail in the editor is gone; `navMode` only tells the all-sites menu from a site's menu.
- **Before they choose, the window's width decides** (1280 px and up: wide), on every screen alike. A wide menu and the editor's 380 px sidebar leave
  too little of the site in a smaller window. The first press of the button settles it for that browser (`crust:menu`).
- **The names beside collapsed icons are the items' own labels**, not a separate tooltip, so screen readers hear the same name in both shapes.
  They show on hover and keyboard focus, the pointer can move onto them, and Escape hides them (WCAG 1.4.13).
- **The button's words change** ("Collapse menu", "Expand menu"), so it has no `aria-expanded` as well: both together would say it twice.
- **The count of changes left the menu's foot:** the top bar of the same screens already says it.
- **Photos moved up** beside Pages and Posts, with a line before Layout, Styles and Settings: content first, then the whole site. The address stays `#/media`.
- **Help opens a small panel** (how saving and publishing work, keyboard shortcuts). Sign out stays in the editor's own Help for phones, where the sheet replaces the menu.

## F143 Settings gets its own page (2026-12-24)

- **He passed the menu (F142)** in chat on 2026-12-24.
- **Everything shows at once, in the order people need it.** The old dialog hid the fields behind Edit buttons. Only the long or rare forms still open
  on a button: your own web address, save as template, theme pack.
- **One Save at the foot, always in view.** It is the same draft as Styles and Layout, so Save there and here save the same things. People and
  "Bring back my previous site" act at once, as before.
- **Web address says where the site is now**, from the last publish, also for a site on its free address.
- **Closing the address field drops a wrong address.** In the old dialog it could keep Save blocked from inside a closed row.
- **Templates and theme packs came along**, so nothing is without a home until Design is built (F144, F145). "Bring back my previous site" also stays on Pages until the list is redrawn (F148).
- **Addresses:** `#/settings` is the page and `?group=address|people|template|theme-pack` lands on a part. Other groups still lead to Styles or Layout; `place=settings` and `place=people` lead here.
- **Desktop app:** "Where it publishes" in place of People.
- **The builder scan failed once in CI on F142** (contrast, in the old dialog, opened by accident by the scan's click on `.sp-head`); it passed in seven local runs. The dialog and that button are gone, and the save bar here has a solid background. F143 therefore went into the same PR (#186).
- **`scripts/audit/capture.mjs`** still looked for the settings screen that F117 removed (S47 to S58, S69). Repaired the same day: they open Styles, header, footer
  and the Settings page; all twelve were reached on desktop in light. F144 will move the Styles ones again.
- **A-02 (Esc closes the phone menu) needs the owner.** The script for it would be on every page with a menu, against milestone 8's "no JavaScript on pages
  that don't use an interactive block". Not built; the options are drawn for him.

## A-02 Esc closes the phone menu (2026-12-24, owner's pick)

- **He allowed one exception to milestone 8's "no JavaScript on pages that don't use an interactive block":** a script under 1 KB on every page with a
  phone menu. Esc closes the menu and puts focus back on the Menu button. Without JavaScript the menu works as before, only without Esc.
- It reaches a site the next time that site is published.

## F144 Design, part one (2026-12-24)

- **He passed Settings (F143)** in chat on 2026-12-24, and picked **five rows** for the Design list: Ready-made styles, Colours, Fonts, Buttons and shapes,
  Header, menu and footer (drawn on https://claude.ai/artifact/Wv1jJsijACYe7C6BwsH8Mw).
- **A list first, then one part at a time**, with the page beside it. Section styles sit under Colours; spacing, corners and motion under Buttons and shapes.
- **Clicking the preview opens the part that sets what was clicked.** It is a shortcut: every part is also in the list, so nothing needs a mouse.
- **Addresses:** `#/design?part=…&field=…`. The old Styles, Layout and settings addresses lead to the matching part (`legacySettingsHash`).
- **One draft, as before:** Save here and in Settings save the same things, and the one Undo covers both.
- **In the preview a "full screen" section has a fixed height** (800, 1024 or 812 px by device), because the frame is as tall as the whole page.
- **A shared section that is missing or still loading draws as nothing** in the preview, like the phone's own preview, so the page never goes blank.
- **Phone:** the bar shows all five items, so More is gone. Sign out (All sites in the desktop app) is at the foot of Settings there. The preview starts folded.
- **Two accessibility fixes on the way:** "Put under above" in the menu editor now has a name that starts with its visible words (WCAG 2.5.3), and the
  Outline sample button is drawn on the site's own page colour, so it can be read on dark sites.
- **Lost since F143, on purpose not rebuilt:** a theme pack no longer previews on a page before it is brought in. F145 decides where theme packs live.

## F145 Design, part two (2026-12-24)

- **He passed Design, part one (F144)** in chat on 2026-12-24.
- **The list has two named halves:** "The look of every page" (his five rows) and "Used in several places" (Special pages, Shared sections, Templates).
  Eight rows in one run are slow to scan; two named groups say what kind of change each one makes.
- **Special pages and shared sections show in the preview** on hover or keyboard focus, and also from the preview's own picker. Edit opens the same
  editors as before (`#/design?kind=…`, `#/section?id=…`); Back returns to the row it came from.
- **A theme pack lives in Ready-made styles**, because it is a look; a template is a whole site, so it has its own row. The pack previews on the page
  again before it is brought in (lost in F143).
- **One home each:** "Page not found" left the Pages list, the two design cards left Posts (one link stays there, since people look for it there), and
  "Shared sections" and "Page designs" left the editor's Your site list. "Templates and files" left Settings; "Bring back my previous site" stays there.
- **Different from the drawing:** the Templates row has a button, "See the templates", instead of small pictures. Each template file is 1 to 6 MB, too much
  to load for a row. The pictures are on the screen behind the button.
- **On a computer the top bar of Design stays in view** while the list scrolls, so Undo and Publish stay in reach.
- **Proposal (not built):** rename and delete a shared section from its row. The code to do it exists, but no screen offers it.

## F146 The editor is for one page (2026-12-24)

- **He passed Design, part two (F145)** in chat on 2026-12-24.
- **No site menu in the four editors** (page, post, page design, shared section). While you edit one thing, a menu of other places mostly invites leaving it
  by accident, and it took room from the page. Client mode is unchanged.
- **Back names the room you came from** and returns there; in Design and Settings to the same row. It is kept for the browser tab, so switching pages or
  reloading doesn't change it. With nothing remembered, a page goes to Pages and a post to Posts. Only screens of this app are accepted
  (`app-frame/came-from.tsx`). The room's heading gets the keyboard focus.
- **Crust opens on Pages**, as in the approved drawing, where it was the home page in the editor (F087). The same goes for opening a site in the desktop
  app. The guided start still ends in the editor, with Next steps.
- **Help moved to a "?" button in the toolbar:** keyboard shortcuts, next steps for a new site, quick edit. First tried at the foot of This page, where it
  ended up under the toolbar at the end of a long list.
- **Only on the Pages screen now:** New page, page settings from the list, order and menu. Sign out is in the menu and at the end of Settings.
- **"To replace" has its own row above the toolbar** on a computer, since beside Help it squeezed the device buttons under 24 px (WCAG 2.5.8).
- **Fixed on the way:** in the page design and shared section editors the top bar was squeezed into the sidebar (since F107), so Save was cut off.
- **Old addresses:** `place=blog` leads to Posts, `place=media` to Photos, `place=pages` and `place=help` to Pages.

## F147 Publish in one place (2026-12-24)

- **He passed the editor for one page (F146)** in chat on 2026-12-24.
- **One panel, drawn once for the whole app.** The Publish button is at the top right on every screen and always does the same: a panel drops down
  under it with the list of changes and the button that puts them live. Before, it led to Pages or to a tab, so the same word did three things.
- **The panel is a real dialog:** the keyboard stays in it, Esc, Close or a press beside it closes it, and the focus returns to the button.
- **Closing it doesn't stop a publish.** The button says "Publishing…" on every screen, and a note at the foot says how it ended if the panel was closed.
- **In the page editor the panel starts with this page's checks.** What needs fixing is shown with Fix; what passes is folded away, so the list of
  changes isn't pushed down. Back to Publish still returns to the check.
- **The editor's bar runs across the whole top**, as in the approved drawing. Since F107 it was squeezed into the left column, so Publish wasn't at the
  top right and "Saved, 3 changes not live" was cut off. The tools moved from the foot of the column into the bar; in full-size preview they still float.
  With one place left in the column, its tab strip is gone.
- **Unsaved Design or Settings changes** are named in the panel, because they don't go live until they're saved.
- **What clients sent** is at the top of the panel, no longer on Pages.
- **Unchanged:** quick edit on a phone keeps "Save and publish" and its own checks; client mode has Send. The old address `#/?focus=publish` opens the panel.

## F142 to F147: the reviews are open again (2026-12-24)

- **He told us he had not tested the steps he had passed in chat** ("I have not been testing … we can test in the end"). `reviewed` is taken off F142 to
  F146 and F147 stays open. The lines above that say he passed a step are what he wrote at the time. His design choices in the same messages stand
  (five rows in Design, Esc closes the phone menu).
- **New way of working for this redesign:** Claude finishes F148 and F149 without waiting, runs one end-to-end test of the whole admin, and gives him one
  list to try at the end.

## F148 The Pages and Posts lists (2026-12-24)

- **Real miniatures.** The picture beside a page or post is the page itself, drawn small with the site's own styles, so it can't go out of date. Rows are
  drawn only when they come near the screen, three at a time, and a page is read again only after it changed. A post with a cover photo shows the photo.
- **Labels only for exceptions.** Live, saved and built-in pages say nothing; a label appears for "Not live yet", "Edits not live yet", "Changes not saved",
  "Only in this browser" and "3 things to replace". When every row has a label, none of them stands out.
- **Two buttons instead of the grip** for the order in the menu. They are visible, work by keyboard and touch, and say where the page ended up. Dragging a
  row still works. The buttons are away while finding a page, because the pages in between may be hidden.
- **Home has a group of its own,** "First page visitors see". Its place in the menu, if it has one, is changed in Design.
- **Links in the menu that aren't pages** (Notes, outside links) are named under the group with a link to the menu in Design, since otherwise the list
  and the site's menu seem to disagree.
- **Sample content is pointed out above the list,** with a button to the first page that has it.
- **New page stays in the top bar,** beside Publish, where Settings and Design have their buttons too. Publish is the only filled button.
- **Posts look the same as Pages.** Delete moved into the row's "···" menu and still asks first.

## F149 Photos (2026-12-24)

- **Details beside the grid.** Pressing a photo opens its details on the right and puts the keyboard there; Close or Esc goes back to the same photo. In a
  window under 960 px the details take the grid's place, with "All photos" to go back, so they are never below a long list.
- **"What does it show?" instead of "Alt text".** It asks for what is needed, and one line says why. The photos without a description are counted at the top,
  "Describe them" opens the first with the cursor in the field, and "Next without a description" goes through the rest.
- **Going to another photo saves what you typed.** Leaving the screen with something unsaved warns first. An emptied description is never saved.
- **Where it's used** is a list of links, to the page, post, shared section, design or setting itself.
- **Delete asks first; no Undo.** A used photo can't be deleted at all, as before, so a mistake can't break a page. Undo would mean uploading it again.
- **What stays in view** (the focal point) can now be set here too, folded away because few photos need it.
- **Plain buttons instead of one group with arrow keys** (which "Choose an image" keeps): there you pick one of many, here each photo opens something.
- **Not built: Replace,** drawn on the canvas but not in the approved step. **Proposal:** replace a photo everywhere it is used, in one go.
- **Proposal:** use "What does it show?" in "Choose an image" and the image fields as well, where it still says "Alt text".
- **One PR with F148** (#192), an exception to one PR per feature: he asked to save everything for a clear while F148's CI was still running.

## End-to-end test of the admin (2026-12-24)

- **How:** `scripts/e2e/` opens the built admin on the real server functions, with a stand-in for GitHub and for Cloudflare's sign-in (`bench.ts`), and works through it
  like a person. `npm run check:e2e` runs the ten journeys; `tsx scripts/e2e/tour.ts <folder>` photographs 18 screens on computer and phone, light and dark,
  with the WCAG check. Run `npm run build` first. Not in CI: about five minutes, by hand before a release.
- **Not covered by it:** the real Cloudflare sign-in, the real GitHub, and the installed desktop app (its screens run in a browser with its commands imitated).
- **Fixed:** 1. Undo within a quarter of a second skipped the newest change. 2. Delete in the page drawing took the selected block, not the one the keyboard was on.
  3. A nameless settings panel after deleting the last section. 4. Escape did nothing right after opening "⋯" (Pages, Posts). 5. The number on Publish and its list
  differed. 6. The panel stopped following a publish that GitHub listed late. 7. Logos cropped to letters and nearly invisible in dark. 8. Template pictures had no
  fonts behind the sign-in. 9. "This page" in the post editor. 10. No tab icon. 11. The keyboard hint didn't mention Delete.
- **Template pictures use `sandbox="allow-same-origin"`,** still without scripts: with no origin of their own they send no sign-in cookie, so fonts were refused.
- **Logos sit on a light ground in dark mode too,** in the grid, the photo's details and its crop pictures. Most are dark with a see-through ground. A white logo
  will be faint in both themes.
- **The owner's eight-step list** runs as one journey, `scripts/e2e/checklist.ts` (part of `check:e2e`, now ten). It found that the logo fix had missed the photo's
  details, and that a photo added while trying stays in the library: the clean-up in step 8 has to name it.
- **A deleted page or post isn't brought back by another device.** A save says `existing: true` when this browser has seen the page on the site (`src/on-site.ts`);
  if the file is gone, the server answers 410 in plain words instead of creating it again. Browser drafts remember it as `onSite` (optional, browser only, not the
  page format). Edits on two devices are unchanged: the last save wins.

### Home page redesign (2026-12-24)

- He picked direction B, "the page that remakes itself", and asked for much better visuals ("10x this").
- **Written by hand in `home/page`**, no longer Crust content: moving backgrounds and a hands-on first screen aren't something Crust blocks can do. He was
  told before he picked that he can't edit it in Crust. `home/content` is removed (git keeps it); `scripts/build-home.mjs` replaces render and crust-publish.
- **Six worlds in one WebGL shader** (`worlds.js`, no library): silk, hills, print, embers, sea, orchard, for Portfolio, Stay, Gather, Bistro, Counsel and
  Community. The colours, fonts and pictures are the templates' own, and the editor pictures are real captures. A slow device gets a softer picture.
- **Calm behind words:** each world fades to the template's own paper colour where text stands. Lowest measured contrast on the first and last
  screens is 6.7, in six looks at four widths. Motion pauses with one button and starts still under reduced motion; picking a look stops the automatic change.
- He said yes to going live on 2026-12-24; the first run was started from the work branch, before the merge. "Publish home" stays started by hand.
- **Inner pages** (owner, 2026-12-24: "build the inner pages too"): `scripts/home-pages.mjs` writes them at build time from `templates/*.crust`,
  `store/list.json` and the app's version files, so a new template or version only needs a new "Publish home" run. A template's page wears that template's look;
  two more backgrounds (ribbed glass, cut paper) take any template's colours. A new template needs a line in `WORLDS` (the build says so).
  The other pages keep the look picked last on the home page. The old store stays up: the live demos, paid delivery and the app's catalogue use it.
- **Home page check holds still** (2026-12-24): the first publish of the inner pages was stopped because the accessibility check measured text colours
  while the home page was changing template, on a slow machine. "Publish home" now checks with less motion on, and checks all six looks (before: only the
  first). Pages are checked three at a time. During the short fade itself, text can be fainter for a moment.
- **"Pause motion" moved from the header to the footer** (owner, 2026-12-25), on the home page and the inner pages. He asked for the header button to go; without any
  control WCAG 2.2.2 (Pause, Stop, Hide) isn't met, and he picked a quiet footer link (B) over motion that settles by itself (A) and no control (C).
- **The name is written cRust** (owner, 2026-12-24: "cRust = CMS Rust"), also at the start of a sentence, everywhere people read it: home page, editor,
  store, emails, published sites, desktop app. Unchanged because something depends on them: code names, addresses, the `.crust` file type, the app's file
  name (`productName`: updates and installs go by it), the `Documents/Crust` folder (people's sites are in it), the keychain entry, and "Crust admin" in
  Cloudflare (named there). Code comments change when touched.

## Brand: the Quarters logo, lime and black (2026-12-25)

- Owner's pick after three rounds: A4 "Quarters" in lime #D2FF3C and black #11140A. Drawn from code (`brand/build.mjs`), files in `brand/logo/`.
- Under 48 pixels the icon uses wider cuts on whole pixels, because the normal ones close up. The name is Geist SemiBold turned into outlines.
- Lime is a surface: black on it is 16.1:1, lime on white is 1.2:1. In the editor it marks where you are; main buttons are black, and lime in the dark look.
- The icon is changed in the editor's tab, the website's tab and the desktop app. No similar website builder came up in a web search; that is not a trademark search.
- Approved the same day: the admin in BoardUI (F150 to F154). `#/` becomes the dashboard and Pages moves to `#/pages`. `@remixicon/react` stays at 4.8.0, the last version with a licence we can use.
