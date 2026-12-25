import { fontSubsets } from "@crust/blocks";
import latin from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import latinExt from "@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2?url";

/** F150: the app's own font, Inter (SIL OFL 1.1, public/inter-license.txt), bundled so the desktop app needs no network.
 *  It is not one of the fonts offered for sites (packages/blocks/fonts). */
export const appFontCss = ([["latin", latin], ["latin-ext", latinExt]] as const)
  .map(([subset, url]) => `@font-face { font-family: 'Inter'; font-style: normal; font-weight: 100 900; font-display: swap; src: url(${url}) format("woff2"); unicode-range: ${fontSubsets[subset]}; }`)
  .join("\n");

/** Adds its @font-face rules once. */
export function installAppFonts(doc: Document = document): void {
  if (doc.querySelector("style[data-crust-app-fonts]")) return;
  const style = doc.createElement("style");
  style.dataset.crustAppFonts = "";
  style.textContent = appFontCss;
  doc.head.appendChild(style);
}
