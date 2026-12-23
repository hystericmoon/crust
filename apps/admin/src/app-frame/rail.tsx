/**
 * F096: the left rail has two places (Puck plugins). "This page": the
 * page drawn as boxes (F108) plus "+ Add section" (the Add by picture panel opens in the
 * same place, with a back arrow). "Your site": Pages, Blog, Media, Look,
 * Site settings and Help, one panel at a time, each with a back arrow
 * that names where you came from.
 */
import { blocksPlugin, createUsePuck, Puck, type Plugin } from "@puckeditor/core";
import { formatBytes, type MediaItem } from "@crust/blocks";
import { openKeyboardHelp } from "../keyboard/KeyboardEditing";
import { openLayoutGallery } from "../layouts/library";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { filterMedia } from "../media/MediaPicker";
import { PhotoGrid } from "../media/PhotoGrid";
import { ACCEPT } from "../media/shrink";
import { addPhoto, loadMedia, removePhoto, useMedia } from "../media/store";
import { desktopContent } from "../desktop/content";
import { SIGN_OUT_URL } from "../sign-out";
import { HISTORY_BUTTON, HistoryContext, HistoryPlace } from "../history/HistoryPlace";
import { PeoplePanel } from "../client/PeoplePanel";
import { FrameIcon, type FrameIconName } from "./icons";
import { clearWantedPlace, OPEN_PLACE_EVENT, wantedPlace } from "./open-place";
import { placeFromHash } from "./SiteNav";
import { isInlineEditing } from "../inline-text/store";
import { InLeftPanel, NextStepsLink } from "../page-first/PageFirst";
import { PageDrawing } from "../page-drawing/PageDrawing";
import { SettingsPath } from "../page-drawing/SettingsPath";
import { PageDesignsPanel, SharedSectionsPanel } from "./site-places";
import { BackToPublish, PUBLISH_PLACE, PublishPlace, type PublishPlaceProps } from "../publish-sidebar/PublishPlace";

export interface RailOptions {
  /** Pages for the Pages panel. */
  pages: () => { path: string; title: string }[];
  hrefFor: (path: string) => string;
  /** The page or post being edited, for the Help panel's quick edit link. */
  quickEdit?: string;
  /** F091: the full Pages panel (replaces the plain list). */
  pagesPanel?: () => React.ReactElement;
  /** F092: the full Styles panel, and the button that opens the Site settings sheet (replace the plain links). */
  stylesPanel?: () => React.ReactElement;
  siteSettings?: () => React.ReactElement;
  /** The post editor has no Pages panel (a post is not a page). */
  hidePages?: boolean;
  /** F110: the Header and menu, and Footer, panels (they need the styles context). */
  chromePanel?: (part: "header" | "footer") => React.ReactElement;
  /** F112: Publish in the sidebar (a third tab): the app's publish panel, and the site's default summary for search. */
  publish?: PublishPlaceProps;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="af-panel" aria-label={title}>
      <h2 className="af-panel-title">{title}</h2>
      {children}
    </section>
  );
}

function PagesPanel({ pages, hrefFor }: Pick<RailOptions, "hrefFor"> & { pages: { path: string; title: string }[] }) {
  return (
    <Panel title="Pages">
      <ul className="af-panel-list">
        {pages.map((p) => (
          <li key={p.path}>
            <a href={hrefFor(p.path)}>
              <span>{p.title || p.path}</span>
              <small>{p.path}</small>
            </a>
          </li>
        ))}
      </ul>
      <a className="af-panel-link" href="#/">
        Manage pages
      </a>
    </Panel>
  );
}

export function MediaPanel() {
  const media = useMedia();
  const grid = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    if (media.status === "idle") void loadMedia();
  }, [media.status]);

  const shown = useMemo(() => filterMedia(media.items, query), [media.items, query]);
  const item = media.items.find((i) => i.file === selected) ?? null;
  const usedOn = item ? (media.usage[item.file] ?? []) : [];
  const uploadsOff = media.status === "off";
  const focusPhoto = (file: string) => requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-file="${file}"]`)?.focus());

  const upload = async (files: File[]) => {
    if (!files.length || busy) return;
    setErrors([]);
    setMessage("");
    const problems: string[] = [];
    let last: MediaItem | null = null;
    for (const [n, file] of files.entries()) {
      setBusy(files.length > 1 ? `Uploading ${n + 1} of ${files.length}…` : `Uploading ${file.name}…`);
      const res = await addPhoto(file);
      if (res.ok) last = res.item;
      else problems.push(res.error);
    }
    setBusy("");
    setErrors(problems);
    if (last) {
      setQuery("");
      setSelected(last.file);
      const count = files.length - problems.length;
      setMessage(`${count === 1 ? `Uploaded ${last.file}` : `Uploaded ${count} photos`}. Add its alt text when you choose it on a page.`);
    }
  };

  const remove = async () => {
    if (!item) return;
    const index = shown.findIndex((i) => i.file === item.file);
    setBusy("Deleting…");
    const res = await removePhoto(item.file);
    setBusy("");
    setConfirmDelete(false);
    if (!res.ok) {
      setErrors([res.error]);
      return;
    }
    setMessage(`Deleted ${item.file}.`);
    const next = shown.filter((i) => i.file !== item.file)[Math.max(0, index - 1)];
    setSelected(next?.file ?? null);
    if (next) focusPhoto(next.file);
    else fileInput.current?.parentElement?.querySelector<HTMLElement>("button")?.focus();
  };

  return (
    <Panel title="Photos">
      <div className="af-media-tools">
        <input type="search" className="af-media-search" placeholder="Search by alt text or name" aria-label="Search photos" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div>
          <button type="button" className="af-panel-link" disabled={uploadsOff || !!busy} onClick={() => fileInput.current?.click()}>
            Upload photos
          </button>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPT}
            multiple
            hidden
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = "";
              void upload(files);
            }}
          />
        </div>
      </div>
      <p className="af-media-status" role="status">
        {busy || message}
      </p>
      {errors.length ? (
        <ul className="af-media-errors" role="alert">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      ) : null}
      {media.status === "loading" || media.status === "idle" ? (
        <p className="af-panel-note">Loading your photos…</p>
      ) : media.status === "off" ? (
        <p className="af-panel-note">The photo library needs saving to be switched on, which works on crust-admin.pages.dev.</p>
      ) : media.status === "error" ? (
        <p className="af-panel-note">
          {media.error}{" "}
          <button type="button" className="af-media-link" onClick={() => void loadMedia(true)}>
            Try again
          </button>
        </p>
      ) : !media.items.length ? (
        <p className="af-panel-note">No photos yet. Upload photos from your Mac or phone; they stay in your site's library and can be used on any page.</p>
      ) : !shown.length ? (
        <p className="af-panel-note">No photos match "{query}".</p>
      ) : (
        <div className="af-media">
          <PhotoGrid
            items={shown}
            selected={selected}
            gridRef={grid}
            onSelect={(file, focus) => {
              setSelected(file);
              setConfirmDelete(false);
              if (focus) focusPhoto(file);
            }}
          />
        </div>
      )}
      {item ? (
        <div className="af-media-details" role="group" aria-label={`Selected photo: ${item.alt || item.file}`}>
          <p className="af-media-name">{item.alt || "No alt text yet"}</p>
          <dl className="af-media-meta">
            <dt>File</dt>
            <dd>{item.file}</dd>
            <dt>Size</dt>
            <dd>
              {item.width} × {item.height} px · {formatBytes(item.bytes)}
            </dd>
            <dt>Used on</dt>
            <dd>{usedOn.length ? usedOn.map((u) => u.title).join(", ") : "No pages yet"}</dd>
          </dl>
          {usedOn.length ? (
            <p className="af-panel-note">To delete this photo, choose another one on {usedOn.length === 1 ? "that page" : "those pages"} first.</p>
          ) : confirmDelete ? (
            <div className="af-media-confirm" role="group" aria-label="Delete this photo?">
              <p>Delete {item.file} from the library? Its history is kept.</p>
              <button type="button" className="af-media-danger" disabled={!!busy} autoFocus onClick={() => void remove()}>
                Delete photo
              </button>
              <button
                type="button"
                className="af-panel-link"
                onClick={() => {
                  setConfirmDelete(false);
                  requestAnimationFrame(() => document.getElementById("af-media-ask-delete")?.focus());
                }}
              >
                Keep it
              </button>
            </div>
          ) : (
            <button type="button" id="af-media-ask-delete" className="af-media-link" onClick={() => setConfirmDelete(true)}>
              Delete from library…
            </button>
          )}
        </div>
      ) : media.items.length ? (
        <p className="af-panel-note">Pick a photo to see its details.</p>
      ) : null}
      <p className="af-panel-note">To put a photo on the page, select a photo and press Choose photo. Alt text is added there.</p>
    </Panel>
  );
}

type SitePlace = "pages" | "blog" | "media" | "header" | "footer" | "shared" | "designs" | "look" | "people" | "settings" | "help";

const usePuck = createUsePuck();

export function railPlugins({ pages, hrefFor, quickEdit, pagesPanel, stylesPanel, siteSettings, hidePages, chromePanel, publish }: RailOptions): Plugin[] {
  const blocks = blocksPlugin();
  /** F099: a picked block's settings, in plain fields, in the sidebar. F109: under the path (page › its sections › it). */
  function SectionSettings() {
    const item = usePuck((s) => s.selectedItem);
    const label = usePuck((s) => (item ? (s.config.components[item.type]?.label ?? item.type) : ""));
    const heading = useRef<HTMLHeadingElement>(null);
    // Opening the settings puts the focus on their name, so the change is heard. Later picks on the canvas keep the
    // focus there (the canvas's own keys keep working); a step in the path refocuses this heading itself.
    // Clicking words on the page starts typing in them: the focus belongs there, or the letters go nowhere.
    useEffect(() => {
      if (!isInlineEditing()) heading.current?.focus();
    }, []);
    return (
      <div className="af-place af-section-settings">
        <SettingsPath />
        <BackToPublish id={(item?.props?.id as string | undefined) ?? null} />
        <h2 className="af-panel-title pd-settings-title" ref={heading} tabIndex={-1}>
          {label} settings
        </h2>
        <InLeftPanel.Provider value={true}>
          <Puck.Fields wrapFields={false} />
        </InLeftPanel.Provider>
      </div>
    );
  }

  function ThisPage() {
    const picked = usePuck((s) => !!s.appState.ui.itemSelector);
    // F140: the page's earlier versions, only where the page has any to show (not for posts or shared sections).
    const hasHistory = useContext(HistoryContext) !== null;
    const [history, setHistory] = useState(false);
    useEffect(() => {
      if (picked) setHistory(false);
    }, [picked]);
    if (picked) return <SectionSettings />;
    if (history && hasHistory) {
      return (
        <HistoryPlace
          onClose={() => {
            setHistory(false);
            requestAnimationFrame(() => document.getElementById(HISTORY_BUTTON)?.focus());
          }}
        />
      );
    }
    return (
      <div className="af-place">
        <div className="hi-head">
          <h2 className="af-panel-title">This page</h2>
          {hasHistory ? (
            <button type="button" id={HISTORY_BUTTON} className="af-panel-link hi-open-button" onClick={() => setHistory(true)}>
              <FrameIcon name="history" size={14} /> History
            </button>
          ) : null}
        </div>
        <button
          type="button"
          className="af-panel-link af-add-section"
          onClick={() => openLayoutGallery(null)}
        >
          <FrameIcon name="add" size={14} /> Add section
        </button>
        <PageDrawing />
        <details className="af-addsec-elements">
          <summary>Add an element</summary>
          {blocks.render?.()}
        </details>
      </div>
    );
  }

  function YourSite() {
    // F117: Layout, Styles and Settings in the site menu open the editor with this list already on their place.
    const [place, setPlace] = useState<SitePlace | null>(() => (wantedPlace() as SitePlace | null) ?? (typeof location === "undefined" ? null : (placeFromHash(location.hash) as SitePlace | null)));
    // F137: another part of the builder can open a place ("Change" in the To replace list).
    useEffect(() => {
      clearWantedPlace();
      const on = (e: Event) => setPlace((e as CustomEvent<SitePlace>).detail);
      window.addEventListener(OPEN_PLACE_EVENT, on);
      return () => window.removeEventListener(OPEN_PLACE_EVENT, on);
    }, []);
    // F110 review: keep keyboard focus when a place opens (its heading) or closes (the row you came from). WCAG 2.4.3.
    const box = useRef<HTMLElement | null>(null);
    const left = useRef<SitePlace | null>(null);
    const opened = useRef(place === null);
    useEffect(() => {
      if (!opened.current) {
        opened.current = true;
        return;
      }
      const root = box.current;
      if (!root) return;
      if (place) {
        const heading = root.querySelector<HTMLElement>("h2");
        if (heading) {
          if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
          heading.focus();
        } else root.querySelector<HTMLElement>(".pd-path-page")?.focus();
      } else if (left.current) root.querySelector<HTMLElement>(`[data-place="${left.current}"]`)?.focus();
    }, [place]);
    const places: { id: SitePlace; label: string; note: string; icon: FrameIconName; skip?: boolean }[] = [
      { id: "pages", label: "Pages", note: "Add, rename and open pages", icon: "pages", skip: hidePages },
      { id: "blog", label: "Blog", note: "Posts and how they look", icon: "blog" },
      { id: "media", label: "Photos", note: "Your photos", icon: "media" },
      { id: "header", label: "Header and menu", note: "The top of every page", icon: "header" },
      { id: "footer", label: "Footer", note: "The bottom of every page", icon: "footer" },
      { id: "shared", label: "Shared sections", note: "Sections shown on several pages", icon: "layers" },
      { id: "designs", label: "Page designs", note: "Posts, the blog and “Page not found”", icon: "layout" },
      { id: "look", label: "Styles", note: "Colours, fonts, buttons and spacing", icon: "brush" },
      // F141: the desktop app is one person on one computer; nobody signs in there.
      { id: "people", label: "People", note: "Who may change words and photos", icon: "people", skip: desktopContent() !== null },
      { id: "settings", label: "Site settings", note: "Name, language, search, where it publishes", icon: "site" },
      { id: "help", label: "Help", note: "Shortcuts and next steps", icon: "help" },
    ];
    if (!place) {
      return (
        <section className="af-panel af-place" aria-label="Your site" ref={box}>
          <h2 className="af-panel-title">Your site</h2>
          <ul className="af-places">
            {places
              .filter((p) => !p.skip)
              .map((p) => (
                <li key={p.id}>
                  <button type="button" className="af-place-link" data-place={p.id} onClick={() => setPlace(p.id)}>
                    <FrameIcon name={p.icon} size={18} />
                    <span>
                      <strong>{p.label}</strong>
                      <small>{p.note}</small>
                    </span>
                    <FrameIcon name="next" size={14} />
                  </button>
                </li>
              ))}
          </ul>
        </section>
      );
    }
    const here = places.find((p) => p.id === place)?.label ?? "";
    // F110: the path (Your site › the place), like a block's settings; the first step goes back.
    const back = (
      <nav className="pd-path" aria-label="Path">
        <ol>
          <li>
            <button type="button" className="pd-path-step pd-path-page" onClick={() => {
                left.current = place;
                setPlace(null);
              }}
              aria-label="Back to Your site"
            >
              <FrameIcon name="back" size={14} />
              Your site
            </button>
          </li>
          <li>
            <span className="pd-path-step pd-path-here" aria-current="location">
              {here}
            </span>
          </li>
        </ol>
      </nav>
    );
    let body: React.ReactNode;
    if (place === "pages") body = pagesPanel ? pagesPanel() : <PagesPanel pages={pages()} hrefFor={hrefFor} />;
    else if (place === "media") body = <MediaPanel />;
    else if (place === "header" || place === "footer")
      body = chromePanel ? (
        chromePanel(place)
      ) : (
        <Panel title={place === "header" ? "Header and menu" : "Footer"}>
          <a className="af-panel-link" href={`#/settings?group=${place}`}>
            Open {place === "header" ? "header and menu" : "footer"} settings
          </a>
        </Panel>
      );
    else if (place === "shared") body = <SharedSectionsPanel from={location.hash && location.hash !== "#" ? location.hash : "#/edit?path=%2F"} />;
    else if (place === "designs") body = <PageDesignsPanel />;
    else if (place === "look")
      body = stylesPanel ? (
        stylesPanel()
      ) : (
        <Panel title="Styles">
          <p className="af-panel-note">Colours, fonts, buttons, spacing and the header and footer, for the whole site.</p>
          <a className="af-panel-link" href="#/settings">
            Open styles
          </a>
          <p className="af-panel-note">To style one section, select it on the page.</p>
        </Panel>
      );
    else if (place === "blog")
      body = (
        <Panel title="Blog">
          <a className="af-panel-link" href="#/posts">
            All posts
          </a>
          <a className="af-panel-link" href="#/design?kind=post">
            Post page design
          </a>
          <a className="af-panel-link" href="#/design?kind=blog">
            Blog page design
          </a>
        </Panel>
      );
    else if (place === "people") body = <PeoplePanel pages={pages()} />;
    else if (place === "settings")
      body = (
        <Panel title="Site settings">
          {siteSettings ? (
            siteSettings()
          ) : (
            <a className="af-panel-link" href="#/settings">
              Site settings
            </a>
          )}
          <a className="af-panel-link" href="#/templates">
            Start from a template
          </a>
          <a className="af-panel-link" href="#/design?kind=notFound">
            “Page not found” design
          </a>
        </Panel>
      );
    else
      body = (
        <Panel title="Help">
          <button type="button" className="af-panel-link" onClick={openKeyboardHelp}>
            Keyboard shortcuts
          </button>
          <NextStepsLink />
          {quickEdit ? (
            <a className="af-panel-link" href={quickEdit}>
              Quick edit (words and photos only)
            </a>
          ) : null}
          <p className="af-panel-note">Changes save on their own. Visitors see them after you press Publish.</p>
          {/* F118: the editor's menu is a narrow rail with no room for Sign out; web only, like the list screens. */}
          {desktopContent() ? null : (
            <a className="af-panel-link" href={SIGN_OUT_URL}>
              Sign out
            </a>
          )}
        </Panel>
      );
    return (
      <div className="af-place" ref={(el) => void (box.current = el)}>
        {back}
        {body}
      </div>
    );
  }

  return [
    // "This page" keeps Puck's block list under the name "this-page" so drag-and-drop from the Add view still works.
    { ...blocks, name: "this-page", label: "This page", icon: <FrameIcon name="layers" size={18} />, render: () => <ThisPage /> },
    { name: "your-site", label: "Your site", icon: <FrameIcon name="site" size={18} />, render: () => <YourSite /> },
    ...(publish ? [{ name: PUBLISH_PLACE, label: "Publish", icon: <FrameIcon name="publish" size={18} />, render: () => <PublishPlace {...publish} /> }] : []),
  ];
}
