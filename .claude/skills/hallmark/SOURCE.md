Source: https://github.com/nutlope/hallmark (skills/hallmark, commit 04977e1)
Copied unchanged on 2026-12-17 (owner asked for five templates made with it).
Licence: MIT, "Copyright (c) 2026 Hallmark contributors" (LICENSE in this folder).

How Crust uses it: as design direction for starter templates (themes,
job anatomy, layout and Floor rules, sloplint on the rendered pages).
Crust templates are content JSON made of existing blocks with a Style
library look, so a theme's tokens become a look (fonts from the bundled
set, colours as hex), not a tokens.css. Floor items that only make sense
for hand-written HTML (the CSS stamp, tokens.css) are waived per template
in DECISIONS.md. Project rules win where they differ: CC0 or public-domain
photos only, WCAG 2.2 AA, free open-source dependencies only.
Not used: scripts/imagegen.mjs (calls a paid image API).
