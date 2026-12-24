/**
 * F114: the page behind the bottom sheet, drawn by the publish renderer from what is being edited, so a changed word
 * shows at once. A frame with no scripts (links and buttons inside it are inert); it keeps its scroll place while the
 * words change under it. Where the site's details aren't known (a test) there is no preview, only the sheet.
 */
import { linkedSectionIds, type LinkedSectionFile, type Page, type Site, type SiteTokens } from "@crust/blocks";
import baseCss from "@crust/blocks/styles.css?raw";
import { renderPage } from "@crust/render";
import { useDeferredValue, useEffect, useMemo, useRef } from "react";
import { useLinkedSections } from "../linked/store";

export interface PreviewSite {
  site: Omit<Site, "tokens">;
  tokens: SiteTokens;
}

/** Links and buttons in the drawing do nothing; touching them only scrolls. */
const INERT = "<style>a,button,summary,input,textarea,select{pointer-events:none!important}html{scroll-behavior:auto!important}</style>";

/**
 * The shared sections the page and the footer use. One that is still loading, or is gone, draws as nothing:
 * publishing stops on it, but a preview must not go blank over it.
 */
export function sectionsFor({ site }: PreviewSite, page: Pick<Page, "puck">, sections: LinkedSectionFile[]): Map<string, LinkedSectionFile> {
  const footer = (site.footer as { section?: string } | undefined)?.section;
  const used = [...linkedSectionIds(page.puck), ...(footer ? [footer] : [])];
  return new Map([...used.map((id): [string, LinkedSectionFile] => [id, { id, name: id, savedAt: "", content: [] }]), ...sections.map((s): [string, LinkedSectionFile] => [s.id, s])]);
}

export function previewHtml(preview: PreviewSite, page: Page, sections: LinkedSectionFile[] = [], mark?: ReadonlySet<string>, inert = true): string {
  const { site, tokens } = preview;
  try {
    return renderPage({ ...site, tokens } as Site, page, baseCss, { linkedSections: sectionsFor(preview, page, sections), mark }).replace("</head>", `${inert ? INERT : ""}</head>`);
  } catch {
    return "";
  }
}

/** `sections`: the shared sections, where they are known already (F141, a client's page); otherwise the builder's own list. */
export function PagePreview({ preview, page, sections: given }: { preview: PreviewSite; page: Page; sections?: LinkedSectionFile[] }) {
  const deferred = useDeferredValue(page);
  const { sections: listed } = useLinkedSections();
  const sections = given ?? listed;
  // The site details arrive as a new object every render; compare them by value.
  const siteKey = JSON.stringify(preview.site);
  const html = useMemo(
    () => previewHtml({ site: JSON.parse(siteKey) as PreviewSite["site"], tokens: preview.tokens }, deferred, sections ?? []),
    [siteKey, preview.tokens, deferred, sections],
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
