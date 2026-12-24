# Admin redesign: "Clear rooms"

The owner chose direction A on 2026-12-24. Drawings: https://claude.ai/artifact/QacXLBECMEUHf8jd9hA33e (the plan is the top row).
**Status: he approved the eight steps on 2026-12-24. They are F142 to F149 in `features.json`. Steps 1 to 7 (F142 to F148) are built. He tries
all eight at the end, after an end-to-end test by Claude.**

The idea: one menu with five places (Pages, Posts, Photos, Design, Settings), each thing in one of them. The editor is for one page
only. Publish is always at the top right.

One PR per step, in this order. Every step goes live by itself, so the admin has to work and make sense after each one.

1. **The menu stays put.** Same shape on every screen, the editor included; a collapse and expand button, remembered per browser. Collapsed icons
   show their name on hover and on keyboard focus. Media is renamed Photos. Help and Sign out at the foot. Layout and Styles stay until step 3.
2. **Settings gets its own page** (`#/settings`): name, description, language, Google preview, web address, people, previous site.
   It leaves the editor's "Your site" list. Built with "Templates and files" on it too (save as template, theme pack, start from a template),
   because they were in the old dialog; steps 3 and 4 decide whether they move to Design.
3. **Design, part one** (`#/design`, with `?part=` and `&field=`; built): colours, fonts, buttons and shapes, header, menu and footer,
   with a live preview. Layout and Styles leave the menu, which now has five items; the phone bar shows all five, without More.
   The list has five rows (his pick): Ready-made styles, Colours, Fonts, Buttons and shapes, Header, menu and footer.
4. **Design, part two** (built): special pages (post, blog and "Page not found" designs), shared sections, templates. Theme packs sit in Ready-made styles.
5. **The editor is for one page.** The site menu gives way to "Back" to where you came from; the "Your site" tab goes. Every place in it must
   have moved by then (steps 2 to 4; Pages, Blog, Photos and Help are in the menu).
6. **Publish in one place** (built): top right on every screen, opens the list of changes. Replaces the panel on Pages and the editor's Publish tab.
7. **Pages and Posts lists** (built): thumbnails, "In your site's menu" with move up and down, labels only for exceptions.
8. **Photos:** details beside the grid, missing descriptions pointed out, where a photo is used, a confirmation or Undo for Delete.

Rules for all steps: old addresses keep working (`placeHref`, `legacySettingsHash`); the content JSON does not change; check the desktop app's
all-sites menu, client mode and quick edit on a phone each time; WCAG 2.2 AA.
