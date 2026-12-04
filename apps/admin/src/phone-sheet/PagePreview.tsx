/**
 * F114: the page behind the bottom sheet, drawn by the publish renderer from what is being edited, so a changed word
 * shows at once. A frame with no scripts (links and buttons inside it are inert); it keeps its scroll place while the
 * words change under it. Where the site's details aren't known (a test) there is no preview, only the sheet.
 */
import type { Page, Site, SiteTokens } from "@crust/blocks";
import baseCss from "@crust/blocks/styles.css?raw";
import { renderPage } from "@crust/render";
import { useDeferredValue, useEffect, useMemo, useRef } from "react";

export interface PreviewSite {
  site: Omit<Site, "tokens">;
  tokens: SiteTokens;
}

/** Links and buttons in the drawing do nothing; touching them only scrolls. */
const INERT = "<style>a,button,summary,input,textarea,select{pointer-events:none!important}html{scroll-behavior:auto!important}</style>";

export function previewHtml({ site, tokens }: PreviewSite, page: Page): string {
  try {
    return renderPage({ ...site, tokens } as Site, page, baseCss).replace("</head>", `${INERT}</head>`);
  } catch {
    return "";
  }
}

export function PagePreview({ preview, page }: { preview: PreviewSite; page: Page }) {
  const deferred = useDeferredValue(page);
  // The site details arrive as a new object every render; compare them by value.
  const siteKey = JSON.stringify(preview.site);
  const html = useMemo(
    () => previewHtml({ site: JSON.parse(siteKey) as PreviewSite["site"], tokens: preview.tokens }, deferred),
    [siteKey, preview.tokens, deferred],
  );
  const frame = useRef<HTMLIFrameElement>(null);
  const place = useRef(0);

  // A new document starts at the top: put it back where the old one was, and keep noting where it is.
  const onLoad = () => {
    const win = frame.current?.contentWindow;
    if (!win) return;
    win.scrollTo(0, place.current);
    win.addEventListener("scroll", () => void (place.current = win.scrollY), { passive: true });
  };
  useEffect(() => () => void (place.current = 0), []);

  return (
    <div className="ps-preview">
      {html ? (
        // allow-same-origin only so the scroll place can be kept; with no scripts allowed nothing in it can run.
        <iframe ref={frame} className="ps-preview-frame" title={`Preview of ${page.title || page.path}`} sandbox="allow-same-origin" srcDoc={html} onLoad={onLoad} />
      ) : null}
    </div>
  );
}
