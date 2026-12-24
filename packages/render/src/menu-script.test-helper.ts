import { MENU_SCRIPT } from "@crust/blocks";

/** For tests: a page without the header's own small script (Escape closes the menu), so what is left is what the blocks brought. */
export const withoutMenuScript = (html: string) => html.replace(`<script type="module">${MENU_SCRIPT}</script>\n`, "");
