/** F104: the CSS of the Sideways gallery and Pinned story (sideways-pinned.tsx). No imports: motion.ts uses it. */

// --- CSS ---------------------------------------------------------------------------------

/** The still look: what every visitor sees with motion off, and the starting point with motion on. */
export const SIDEWAYS_PINNED_CSS = `/* --- F104: Sideways gallery, Pinned story (still) ------------------------------------ */
.cr-sideways { margin: 0 0 var(--cr-space-sm); }
.cr-sideways-track { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--cr-space-sm); margin: 0; padding: 0; list-style: none; }
@media (min-width: 48rem) { .cr-sideways-track { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.cr-sideways-item { margin: 0; }
.cr-sideways-media, .cr-sideways-item > .cr-image-empty { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; border-radius: var(--cr-radius); }
.cr-sideways-tall .cr-sideways-media, .cr-sideways-tall .cr-sideways-item > .cr-image-empty { aspect-ratio: 4 / 5; }
.cr-sideways figcaption { margin-top: var(--cr-space-xs); font-size: 0.875rem; color: var(--cr-sec-muted, var(--cr-color-muted)); }
.cr-story { display: grid; gap: var(--cr-space-md); margin: 0 0 var(--cr-space-sm); }
.cr-story-photo, .cr-story-media > .cr-image-empty { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; border-radius: var(--cr-radius); }
.cr-story-steps { display: grid; gap: var(--cr-space-md); margin: 0; padding: 0; list-style: none; }
.cr-story-step > :first-child { margin-top: 0; }
.cr-story-step > :last-child { margin-bottom: 0; }
.cr-story-step p { max-width: 38rem; }
`;

/**
 * F104: the moving versions, added inside motion.ts's
 * `prefers-reduced-motion: no-preference` and `@supports (animation-timeline: view())`
 * when the site's Motion is Subtle or Lively. Lively moves the row a little faster
 * (less scrolling per photo) and gives the story's words more room between steps.
 */
export function sidewaysPinnedMotionCss(level: "subtle" | "lively"): string {
  const perPhoto = level === "lively" ? 40 : 50; // screen heights of scrolling per photo, in vh
  const between = level === "lively" ? 70 : 55; // space between story steps, in svh
  return `  /* F104: the gallery holds on screen (sticky) while its row slides left, one photo per short scroll. */
  @keyframes cr-sideways-slide { from { translate: 0 0; } to { translate: calc(-100% + 100cqi) 0; } }
  .cr-sideways { view-timeline: --cr-sideways block; height: calc(100vh + var(--cr-n, 4) * ${perPhoto}vh); height: calc(100svh + var(--cr-n, 4) * ${perPhoto}svh); }
  .cr-sideways-stage { position: sticky; top: 0; height: 100vh; height: 100svh; display: flex; align-items: center; container-type: inline-size; }
  .cr-sideways-track { display: flex; gap: var(--cr-space-sm); width: max-content; animation: cr-sideways-slide both linear; animation-timeline: --cr-sideways; animation-range: contain 0% contain 100%; }
  .cr-sideways-track > li { flex: none; width: min(72vw, 30rem); }
  .cr-sideways-tall .cr-sideways-track > li { width: min(60vw, 20rem); }
  .cr-sideways-media, .cr-sideways-item > .cr-image-empty { max-height: 70svh; }
  .cr-sideways figcaption { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  /* F104: the story's photo stays on screen while its steps rise over it on solid cards in the site's own colours. */
  .cr-story { gap: 0; }
  .cr-story > .cr-story-media, .cr-story > .cr-story-steps, .cr-story > .cr-image-empty { grid-area: 1 / 1; }
  .cr-story-media { position: sticky; top: 0; height: 100vh; height: 100svh; align-self: start; }
  .cr-story-photo, .cr-story-media > .cr-image-empty { height: 100%; aspect-ratio: auto; }
  .cr-story-steps { position: relative; z-index: 1; gap: ${between}svh; padding: 70svh var(--cr-space-sm) 50svh; }
  .cr-story-step { width: min(100%, 28rem); padding: var(--cr-space-sm); border-radius: var(--cr-radius); background: var(--cr-color-background); color: var(--cr-color-text); box-shadow: 0 12px 40px rgb(0 0 0 / 0.18); }
  .cr-story-step :is(h2, h3, h4) { color: inherit; }
  @media (min-width: 48rem) {
    .cr-story-steps { padding-inline: var(--cr-space-md); }
    .cr-story-right .cr-story-step { justify-self: end; }
  }
`;
}
