# Builder action audit: shared rules (read all of it first)

Goal: work like a real person in the Crust builder in a real browser, starting from a BLANK site, and check every action in
your area. For each action record four answers:
1. did it do what its label says; 2. does undo (Ctrl+Z / the Undo button) restore it, and redo; 3. is it still there after a page reload;
4. does the published result match (only where your area note says so).
Also do each action by keyboard only where a keyboard way exists or should exist (WCAG 2.2 AA; every drag needs a keyboard way).

Where things are (repo /home/user/crust, do not change ANYTHING in the repo, no git commands that write):
- docs/audit/inventory.md: every screen and journey. Read the sections for your area.
- docs/audit/findings.json: old findings. Don't re-report one that is there with the same cause.
- scripts/check-builder-a11y.mjs and scripts/audit/README.md + capture.mjs: how to start the built builder and reach screens.
  Copy patterns; don't rewrite the whole thing. scripts/serve-static.mjs serves a folder.
- Built admin, frozen for this audit: /tmp/claude-0/s/257096097802/scratchpad/audit/dist . Serve your own copy on a free port.
  Never run npm run build, never touch apps/admin/dist.
- The admin runs offline there: drafts are kept in the browser. Saving to GitHub and real publishing can't work; mock the
  /api calls only if the existing scripts already do. Say "can't check here" instead of guessing.

How to work:
- Write Playwright scripts (.cjs, `require('playwright')`) in YOUR folder only (named in your prompt). Use real clicks, typing, drags and keys on
  visible controls. Never set state from page.evaluate except to read it. Keep each script under about a minute; run up to 3 pages at once.
- Collect console errors and page errors the whole time.
- A failure is only a finding after you reproduced it twice, looked at a screenshot of it (Read the PNG), and ruled out your own script
  (wrong selector, no wait, focus elsewhere). Then find the cause in the source and name file:line.
- Design opinions are not findings. Only: broken, lost work, wrong result, misleading message, can't be done by keyboard, console error.
- Time limit: about 60 minutes of work. Cover breadth first, then depth. Print little.

Write `results.json` in your folder: {"actions":[{"id","screen","action","works","undo","reload","published","keyboard","note"}],
"findings":[{"id","title","severity":"S1 lost work or blocked|S2 wrong|S3 small","steps":[..],"expected","actual","screenshot","cause":"file:line and why","fix":"smallest fix"}],
"notChecked":[{"what","why"}]}. Values: "yes", "no", "n/a", "not checked".
Final reply, under 400 words: counts, each finding on one or two lines (id, severity, what, cause file:line), and what you did not check. Say plainly what is
uncertain. Report only what you saw happen.
