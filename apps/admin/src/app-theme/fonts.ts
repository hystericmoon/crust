import { fontFaceCss } from "@crust/blocks";

/** F107 (Sidebar studio, Milestone 12): the app's own font, Schibsted Grotesk (SIL OFL 1.1), from the bundled site fonts at /fonts/. One family for headings and text. */
export const APP_FONTS = { heading: '"Schibsted Grotesk", sans-serif', body: '"Schibsted Grotesk", sans-serif' };

/** Adds their @font-face rules once. */
export function installAppFonts(doc: Document = document): void {
  if (doc.querySelector("style[data-crust-app-fonts]")) return;
  const style = doc.createElement("style");
  style.dataset.crustAppFonts = "";
  style.textContent = fontFaceCss(APP_FONTS);
  doc.head.appendChild(style);
}
