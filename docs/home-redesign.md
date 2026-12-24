# Home page redesign: draft plan (2026-12-24)

Nothing is built on the live page or chosen. Delete this file once the page is live.

**What he asked:** https://crust-home.pages.dev is "very ugly" beside his Adwam and Haho Learn pages. "Super modern, full of visualization,
full of background animation, like animated gradient." Not necessarily 3D. "Plan first, show me pictures."

**Drawn, waiting for his pick:** https://claude.ai/artifact/T9aELUyCQqn9VnAWhEfbRC (2026-12-24). Three running first screens; B also has the rest of the page. The page's files
(`a.html`, `b.html`, `c.html`, `sky.js` for the gradient, `base.css`) are the draft to build from: read them with the artifact tools. The editor in them is
redrawn, so use real editor pictures in the final page.

**References:** "Adwam 3D" https://claude.ai/artifact/UYrkfx8f74VHEwYEevA9RR and "Haho Learn clay world" https://claude.ai/artifact/6D3K9nT3f23eVoDe2XX7Pi.
Both work because the product itself is the hero and the visitor can touch it.

## Directions

- **A. Living layers.** A full-screen flowing gradient drawn as strata (Crust as the outer layer), in mineral colours, following the pointer. Headline over it,
  editor below.
- **B. The page that remakes itself (recommended).** The real editor is the hero, with a real template open. Pick another template and the whole
  page changes with it: moving gradient, colours, headline font, the site in the editor. It shows what Crust does and it's hands-on.
- **C. Pulled apart.** A real template page floats tilted in space, split into its sections over an aurora gradient. Scrolling puts it together and ends on Publish.

## Material and rules

- Pictures: `store/content/media/*-home-{desktop,phone}.jpg` (15 templates). Real editor pictures: `startBench({ content: "dist/template-check/<name>/content" })`
  then `/#/edit?path=/`; good ones to use are stay, gather, bistro, harbour, clinic, portfolio. Colours and fonts are in each template's `site.json`.
- The editor picture on today's page is from before the admin redesign: replace it in any direction.
- True claims only: free, Mac and Windows, plain fast HTML, you own the files, 15 templates.
- Accessibility: a Pause button for motion longer than 5 seconds, still picture for reduced motion, text on a calm area with AA contrast, 44 px targets,
  keyboard for every control. Free licences only; React Bits can't be used.
- To tell him: the page is Crust content today (`home/content`, "Publish home" is started by hand). Moving backgrounds and a hands-on hero need hand-written code
  or a new Crust feature; that is his decision.
