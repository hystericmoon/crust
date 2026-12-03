# Milestone 12: Sidebar studio (the app overhaul)

**Status: approved 2026-12-03.** The owner chose Sidebar studio ("Go with Sidebar studio, draw the remaining screens") and then
asked Claude to finish it end to end without asking: "make sure that you really finish this from end to end without asking me.
I just want to see the final product. You have to do your own testing, you have to do your own decisions. I trust you. Finish it."
That is his "add them" for the nine stages below (F107 to F115).

Design pages (private):
- Core screens: https://claude.ai/artifact/GJSowQG4x5KXFmfyi6PzVJ
- Remaining screens and the rollout plan: https://claude.ai/artifact/L8fx2pEZUjjG5bAWLkfPLb

Reference: YOOtheme Pro's page builder (owner, 2026-12-03: "Take reference from yootheme page builder"). Ideas only; no code,
icons, names or pictures copied (same rule as Milestone 10).

## The idea

One sidebar on the left holds every tool; the site fills the rest of the window at full size. The sidebar has a clickable path
at the top (Stillwater › Home › Cards) and the device switch plus a hide-sidebar button at the bottom. The page is drawn in the
sidebar as sections, rows and columns (a keyboard tree underneath). Hover or click finds things both ways. Settings sit in the
sidebar in Content / Style / Advanced tabs. Publish lives in the sidebar with what changed and the checks. On a phone the sidebar
becomes a bottom sheet.

Look: marine ink #0D2B3E, silver #EDF0F2, white panels, sodium #F0A500 for selection and Publish (always with dark text),
Schibsted Grotesk (SIL OFL 1.1). Light and dark; the site keeps its own colours in both.

## Stages (one PR each)

| ID | Stage | Notes |
|---|---|---|
| F107 | New look and app frame | Tokens and font; the frame becomes sidebar + full preview; path, device bar and hide-sidebar. Today's panels move into the sidebar unchanged. |
| F108 | The page drawn in the sidebar | Sections, rows, columns and elements as nested boxes; hover/click find both ways; Alt+arrows move; change dots. ARIA tree. Opus. |
| F109 | Settings in the sidebar | Content / Style / Advanced for elements and sections; item lists edited in place; hints. |
| F110 | The site menu | Pages, Blog, Media, Header and menu, Footer, Shared sections, Page designs, Site settings as sidebar panels with the path. |
| F111 | Style panel | Changed dots and reset per value, contrast beside every colour, "Show every element" specimen. |
| F112 | Add a section and Publish | One gallery with filters, Mine and placement; Publish in the sidebar with changes, checks and Fix jumps. |
| F113 | All sites, templates, first run | Desktop app screens in the same split: choose on the left, see it full size on the right. |
| F114 | Phone sheet | The sidebar as a bottom sheet with three heights; quick edits and Publish. |
| F115 | Crust home page | New headline and the app as the picture (content in home/content, not app code). |

## Rules for every stage

- The page JSON format does not change (no migration).
- Every action has a keyboard way; no drag-only actions (WCAG 2.2, 2.5.7); targets at least 24 px (44 px on phone).
- Light and dark both pass `npm run check:builder`; app colours stay `--app-*` tokens; contrast checked by the token tests.
- Screen words follow F093 (say "saved", "publish", "your site"; never "GitHub").
- Build on what exists (Puck 0.23 plugins and overrides, F096 to F101 panels); do not rebuild working features.
