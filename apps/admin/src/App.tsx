import { checkPost, config, defaultBlog, findChromePlaceholders, keepChromePlaceholder, menuFromPages, migrateChrome, tokensToCss,
  HEADER_V2_CSS, ICONS_CSS, BLOCKS_V3_CSS, INTERACTIVE_CSS, SHOWPIECES_CSS, designNames, isDesignKind, type DesignKind, type BlogSettings, type ChromePlaceholder, type MenuLink, type Page, type Post, type Site, type SiteChrome, type SiteTokens } from "@crust/blocks";
import { Puck, type Data } from "@puckeditor/core";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import siteJson from "../../../content/site.json";
import {
  getPage,
  getStatus,
  listPages,
  listPosts,
  saveContent,
  savePost,
  type ApiResult,
} from "./api-client";
import { choose } from "./browse/browse";
import { KeyboardActionBar, KeyboardCanvas, KeyboardRoot } from "./keyboard/KeyboardEditing";
import { LayoutPhotoWatcher } from "./layouts/photos";
import { LayoutInserters, LayoutsButton } from "./layouts/LayoutGallery";
import { AddGallery } from "./add-gallery/AddGallery";
import "./app-frame/app-frame.css";
import { SiteShell } from "./app-frame/SiteShell";
import { MediaScreen } from "./media/MediaScreen";
import { MyLayoutsProvider } from "./layouts/mine";
import { PageList, editHref } from "./pages/PageList";
import { usePagesData } from "./pages-panel/usePagesData";
import {
  bundledPages,
  fromPuckData,
  getLocalDraft,
  loadPage,
  pageDraftKey,
  type Opened,
  localDrafts,
  mergePageRows,
  removeLocalDraft,
  saveLocalDraft,
  toPuckData,
} from "./pages/store";
import { loadPeople, usePeople } from "./client/people-store";
import { PublishPanel } from "./publish/PublishPanel";
import { PublishDialog, type PublishWatch } from "./publish/PublishDialog";
import { openPublish, setPublishPlace } from "./publish/place";
import { DesktopPublishPanel } from "./publish/DesktopPublishPanel";
import { desktopHosts } from "./publish/hosts";
import { desktopPublisher } from "./desktop/local-publish";
import { usePendingCount } from "./publish/shortcut";
import { SaveStatus, useSaveStatus } from "./save-status";
import { withRichText } from "./rich-text/field";
import { withInlineText } from "./inline-text/InlineText";
import { withLinkedSectionFields } from "./linked/fields";
import { LinkedSectionsProvider } from "./linked/store";
import { SectionEditor } from "./linked/SectionEditor";
export { SIGN_OUT_URL, SignOutLink } from "./sign-out";
import { withItemEditing } from "./items/items";
import { withIconFields } from "./icons/fields";
import "./icons/icons.css";
import { withBlocksV3Fields } from "./blocks-v3/fields";
import "./blocks-v3/blocks-v3.css";
import "./interactive/interactive.css";
import { withInteractiveFields } from "./interactive/fields";
import { withResponsiveEditing } from "./responsive/fields";
import { withPlaceholderEditing } from "./placeholders/fields";
import { announce } from "./keyboard/KeyboardEditing";
import { PlaceholderChecklist, PlaceholderWatcher } from "./placeholders/Checklist";
import { withSectionEditing } from "./sections/editing";
import { withSettingsTabs } from "./tabs/tabs";
import { SiteStyleContext, type SiteStyle } from "./sections/site-style";
import { designScreen, legacySettingsHash, settingsGroup, type DesignGroup, type SettingsGroup } from "./app-frame/SiteNav";
import { bundledLoader, githubLoader } from "./templates/collect";
import { currentSiteNow } from "./templates/current";
import { ThumbsProvider } from "./thumbs/Thumb";
import { TemplateBanner } from "./templates/TemplateBanner";
import { TemplatesScreen } from "./templates/TemplatesScreen";
import { loadSavedTokens, sameTokens, saveTokens } from "./tokens-store";
import { detailsOf, loadSavedAddress, loadSavedChrome, loadSavedDetails, sameChrome, sameDetails, saveAddress, saveChrome, saveDetails, siteToSave } from "./chrome-store";
import { SiteChromeContext, withSiteChrome } from "./chrome-canvas";
import { desktopContent } from "./desktop/content";
import { sitesApi, sitesInvoke } from "./sites/sites";
import { SitesScreen } from "./sites/SitesScreen";
import { AppSettings, TemplatesBrowse } from "./sites/AllSitesViews";
import { withMediaFields } from "./media/fields";
import { MediaPicker } from "./media/MediaPicker";
import { setAppFrame, useAppFrame } from "./app-frame/AppTopBar";
import { EditorBar, EditorFrameContext, PageSwitcher } from "./app-frame/EditorBar";
import { BackLink } from "./app-frame/came-from";
import { railPlugins } from "./app-frame/rail";
import { StylesPanelContext } from "./styles-panel/context";
import { DesignScreen } from "./design/DesignScreen";
import { wordsHref } from "./placeholders/every-page";
import { Dashboard } from "./dashboard/Dashboard";
import { SettingsScreen } from "./settings/SettingsScreen";
import "./page-first/page-first.css";
import { PageFirstContext, PageFirstWatcher, SettingsButton, SettingsPanel, withSettingsLabel } from "./page-first/PageFirst";
import { HistoryContext } from "./history/HistoryPlace";
import { useAutosave, type SavePhase } from "./app-frame/autosave";
import { useOtherTab } from "./app-frame/other-tab";
import { relinkChrome, withoutPage } from "@crust/blocks/links";
import { PAGES_EVENT, type PagesChange } from "./pages/pages-event";
import { DRAFTS_EVENT } from "./publish/drafts-event";
import { MediaFocusProvider } from "./media/FocusPicker";
import { DesignEditor } from "./designs/DesignEditor";
import { BlogContext, withPostEditing } from "./posts/editing";
import { PageUndoWatcher, UndoMessage, installUndoKeys } from "./undo/OneUndo";
import { timeline } from "./undo/timeline";
import { useSiteUndo } from "./undo/useSiteUndo";
import { SeoSiteProvider, withSeoEditing } from "./seo/fields";
import { PostList } from "./posts/PostList";
import { QuickEdit } from "./quick/QuickEdit";
import type { PreviewSite } from "./phone-sheet/PagePreview";
import { prefersQuickEdit } from "./quick/quick";
import { fromPuckData as postFromPuckData, getLocalPost, loadPost, postDraftKey, saveLocalPost, toPuckData as postToPuckData } from "./posts/store";

/** The site's settings: built into the web admin, or from the desktop app's site folder (F055). */
const site = (desktopContent()?.site ?? siteJson) as Site;
/** The builder's blocks: "Replace me" marks (F046), rich text in Text blocks (F042), image fields with the media library (F034), visual Section fields (F025), per-device settings (F029), Content/Style/Advanced tabs (F030). */
const editorConfig = withSiteChrome(withSettingsTabs(withPlaceholderEditing(withResponsiveEditing(withSectionEditing(withItemEditing(withIconFields(withBlocksV3Fields(withInteractiveFields(withMediaFields(withRichText(withLinkedSectionFields(withInlineText(config)))))))))))));
/** Posts (F035): the same blocks, with the post's details and top. */
const postEditorConfig = withSettingsLabel(withPostEditing(editorConfig), "Post settings");
/** Pages also get search and sharing settings (F036). */
const pageEditorConfig = withSettingsLabel(withSeoEditing(editorConfig), "Page settings");

/** Responsive canvas widths for the viewport switcher. */
const viewports = [
  { width: 1280, height: "auto" as const, label: "Desktop", icon: "Monitor" as const },
  { width: 768, height: "auto" as const, label: "Tablet", icon: "Tablet" as const },
  { width: 375, height: "auto" as const, label: "Mobile", icon: "Smartphone" as const },
];

/** F138: numbers the token styles. Puck copies them to the canvas but skips any it has copied before, so styles put back by Undo or Discard never arrived. */
let tokenStyles = 0;
/** Puts the site's design tokens on the page so the canvas uses them. */
function useTokenStyles(css: string) {
  useEffect(() => {
    const style = document.createElement("style");
    style.dataset.crustTokens = String(++tokenStyles);
    style.textContent = css;
    document.head.appendChild(style);
    return () => style.remove();
  }, [css]);
}

export { saveFailed, saveMessage } from "./save-messages";
import { saveFailed, saveMessage } from "./save-messages";

// --- Routing: #/ dashboard · #/pages · #/edit?path=/about · #/settings · #/posts · #/post?slug=x ---

export type Route =
  /** F150: the first screen after signing in. */
  | { name: "dashboard"; focus?: "publish" }
  | { name: "pages" }
  | { name: "edit"; path: string }
  // F035: the Posts screen and one post in the builder.
  | { name: "posts" }
  | { name: "post"; slug: string }
  /** F043: a linked section's own editor; `from` is where Back goes. */
  | { name: "section"; id: string; from: string }
  /** F048: Start from a template. */
  | { name: "templates" }
  /** F082: the post page, blog page or "Page not found" design. */
  | { name: "design"; kind: DesignKind }
  /** F057: the desktop app's Sites screen. */
  | { name: "sites" }
  /** F100: Media, from the site menu. */
  | { name: "media" }
  /** F144: the Design screen, on a row or group, with the keyboard in a field. */
  | { name: "look"; group?: DesignGroup; field?: string }
  /** F143: the Settings screen; `group` is the part an address names. */
  | { name: "settings"; group?: SettingsGroup };

export function parseRoute(hash: string): Route {
  // F117, F143: addresses from before a screen moved lead to its new place.
  hash = legacySettingsHash(hash) ?? hash;
  if (hash.startsWith("#/templates")) return { name: "templates" };
  if (hash.startsWith("#/sites")) return { name: "sites" };
  if (hash.startsWith("#/media")) return { name: "media" };
  if (hash.startsWith("#/settings")) return { name: "settings", group: settingsGroup(hash) };
  if (hash.startsWith("#/posts")) return { name: "posts" };
  if (hash.startsWith("#/post?")) {
    const slug = new URLSearchParams(hash.split("?")[1] ?? "").get("slug");
    if (slug) return { name: "post", slug };
  }
  if (hash.startsWith("#/section?")) {
    const q = new URLSearchParams(hash.split("?").slice(1).join("?"));
    const id = q.get("id");
    const from = q.get("from") ?? "";
    // Back only ever goes to a screen of this app.
    if (id) return { name: "section", id, from: from.startsWith("#/") ? from : "#/pages" };
  }
  if (hash.startsWith("#/design?")) {
    const kind = new URLSearchParams(hash.split("?")[1] ?? "").get("kind");
    if (isDesignKind(kind)) return { name: "design", kind };
  }
  if (hash.startsWith("#/design")) return { name: "look", ...designScreen(hash) };
  if (hash.startsWith("#/edit")) {
    const path = new URLSearchParams(hash.split("?")[1] ?? "").get("path");
    if (path) return { name: "edit", path };
    return { name: "pages" };
  }
  if (hash.startsWith("#/pages")) return { name: "pages" };
  // F024, F147: the first screen, with Publish open.
  if (new URLSearchParams(hash.split("?")[1] ?? "").get("focus") === "publish") return { name: "dashboard", focus: "publish" };
  return { name: "dashboard" };
}

function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const onChange = () => {
      // F117: an old settings address becomes the new one in place (no extra history entry, Back still works).
      const next = legacySettingsHash(location.hash);
      if (next) history.replaceState(null, "", next);
      setRoute(parseRoute(location.hash));
    };
    onChange();
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  useEffect(() => {
    if (route.name === "edit") choose("page", route.path);
    if (route.name === "post") choose("post", route.slug);
  }, [route]);
  return route;
}

/** Pages for menus (F031): GitHub's when saving is on, plus drafts in this browser. */
function usePageOptions(githubOn: boolean | null, active: boolean) {
  const [remote, setRemote] = useState<Parameters<typeof mergePageRows>[0]>(() => bundledPages().map((p) => ({ path: p.path, title: p.title, lastEdited: null })));
  const [pages, setPages] = useState(() => mergePageRows(remote, localDrafts()));
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!active || !githubOn) return;
    void listPages().then((res) => {
      if (res.ok) setRemote(res.pages);
    });
  }, [githubOn, active, version]);
  // A page made, renamed or deleted shows in the menu and page lists at once, not after a reload.
  useEffect(() => {
    const names = (list: { path: string; title: string }[]) => JSON.stringify(list.map((p) => [p.path, p.title]));
    const merge = () => {
      const next = mergePageRows(remote, localDrafts());
      setPages((now) => (names(now) === names(next) ? now : next));
    };
    merge();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(merge, 300);
    };
    const again = (e: Event) => {
      const change = (e as CustomEvent<PagesChange>).detail;
      if (change.kind === "moved") setRemote((list) => list.map((p) => (p.path === change.from ? { ...p, path: change.to } : p)));
      if (change.kind === "deleted") setRemote((list) => list.filter((p) => p.path !== change.path));
      setVersion((v) => v + 1);
    };
    window.addEventListener(DRAFTS_EVENT, soon);
    window.addEventListener(PAGES_EVENT, again);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(DRAFTS_EVENT, soon);
      window.removeEventListener(PAGES_EVENT, again);
    };
  }, [remote]);
  // F111: the same list object until the pages change. A new one on every render rebuilt the sidebar, so a style
  // change sent you back from Styles to the Your site list.
  return useMemo(() => pages.map((p) => ({ path: p.path, title: p.title })), [pages]);
}

/** F100: every screen sits beside the site menu. F147: Publish is one panel over whichever screen it is. */
export function App() {
  const [githubOn, setGithubOn] = useState<boolean | null>(null);
  useEffect(() => {
    void getStatus().then((s) => setGithubOn(s.ok && s.configured));
  }, []);
  // Goes up when Publish changed what is saved or live: the Pages list and the count on the button load again.
  const [round, setRound] = useState(0);
  const onChanged = useCallback(() => setRound((n) => n + 1), []);
  return (
    <>
      <SiteShell>
        <AppScreens githubOn={githubOn} round={round} />
      </SiteShell>
      <PublishDialog onAdded={onChanged} panel={(watch) => (githubOn === null ? <Loading /> : <WhatGoesLive githubOn={githubOn} watch={watch} onChanged={onChanged} />)} />
    </>
  );
}

function AppScreens({ githubOn, round }: { githubOn: boolean | null; round: number }) {
  const route = useRoute();
  const [saved, setSaved] = useState<SiteTokens>(() => loadSavedTokens(site.tokens));
  const [draft, setDraft] = useState<SiteTokens>(saved);
  // F031: header and footer, saved with the tokens in site.json.
  const [chromeName, setChromeName] = useState(() => loadSavedDetails(detailsOf(site)).name);
  const defaultChrome = useMemo(() => migrateChrome({ ...site, name: chromeName }, bundledPages()), [chromeName]);
  const [savedChrome, setSavedChrome] = useState<SiteChrome>(() => loadSavedChrome(defaultChrome));
  const [chromeDraft, setChromeDraft] = useState<SiteChrome>(savedChrome);
  // F044: the site's own address (site.json's baseUrl), saved with the rest of Site settings.
  const [savedAddress, setSavedAddress] = useState(() => loadSavedAddress(site.baseUrl));
  const [addressDraft, setAddressDraft] = useState(savedAddress);
  // F094: the site's name, language and search defaults, saved with the rest of Site settings.
  const [savedDetails, setSavedDetails] = useState(() => loadSavedDetails(detailsOf(site)));
  const [detailsDraft, setDetailsDraft] = useState(savedDetails);
  // F086: counted again after each save, so the top bar's "3 changes not live" keeps up.
  const [saves, setSaves] = useState(0);
  const onSaved = useCallback(() => setSaves((n) => n + 1), []);
  // The builder shows unsaved token edits too, so switching screens loses nothing.
  // F076: the builder always has the header and footer v2 CSS (published pages only when used).
  useTokenStyles(useMemo(() => `${tokensToCss(draft)}\n${HEADER_V2_CSS}\n${ICONS_CSS}\n${BLOCKS_V3_CSS}\n${INTERACTIVE_CSS}\n${SHOWPIECES_CSS}`, [draft]));

  useEffect(() => {
    document.title =
      route.name === "media"
        ? "Photos · cRust"
        : route.name === "settings"
          ? "Settings · cRust"
        : route.name === "look"
          ? "Design · cRust"
        : route.name === "edit"
          ? `Editing ${route.path} · cRust`
          : route.name === "posts"
            ? "Posts · cRust"
            : route.name === "post"
              ? `Editing post /blog/${route.slug} · cRust`
              : route.name === "section"
                ? "Editing a linked section · cRust"
                : route.name === "templates"
                  ? "Start from a template · cRust"
                  : route.name === "design"
                    ? `${designNames[route.kind]} design · cRust`
                    : route.name === "pages"
                      ? "Pages · cRust"
                      : "Dashboard · cRust";
  }, [route]);

  const saveSiteTokens = async (tokens: SiteTokens) => {
    // A new site name goes into the header too, unless the header says something else on purpose.
    const newDefaults = migrateChrome({ ...site, name: detailsDraft.name }, bundledPages());
    const renamed = detailsDraft.name !== savedDetails.name && chromeDraft.header.logo.text === savedDetails.name;
    const chrome = renamed ? { ...chromeDraft, header: { ...chromeDraft.header, logo: { ...chromeDraft.header.logo, text: detailsDraft.name } } } : chromeDraft;
    const address = addressDraft;
    const details = detailsDraft;
    const local = saveTokens(tokens) && saveChrome(chrome) && saveAddress(address) && saveDetails(details);
    // F138: undoing an older header change must not bring the old name back.
    if (renamed) {
      const was = savedDetails.name;
      timeline.mapChrome((c) => (c.header.logo.text === was ? { ...c, header: { ...c.header, logo: { ...c.header.logo, text: details.name } } } : c));
    }
    if (local) {
      setChromeName(details.name);
      setChromeDraft(chrome);
      setSaved(tokens);
      setSavedChrome(chrome);
      setSavedAddress(address);
      setSavedDetails(details);
    }
    const result = await saveContent({ kind: "site", site: siteToSave(site, tokens, chrome, newDefaults, address, details) });
    if (result.ok) {
      setSaved(tokens);
      setSavedChrome(chrome);
      setSavedAddress(address);
      setSavedDetails(details);
      onSaved();
    }
    return saveMessage(result, local, "Site settings");
  };
  const pageOptions = usePageOptions(githubOn, route.name === "edit" || route.name === "pages" || route.name === "dashboard" || route.name === "settings" || route.name === "look");
  // F091: the pages panel's "In the menu" is the header menu. A site whose header was never edited gets its menu
  // from its pages at publish time, so until then every page counts as in the menu.
  const menuIsAutomatic = site.header === undefined && sameChrome(savedChrome, defaultChrome);
  const panelMenu = useMemo(
    () => (menuIsAutomatic ? menuFromPages(pageOptions) : chromeDraft.header.menu),
    [menuIsAutomatic, pageOptions, chromeDraft.header.menu],
  );
  // The header as it will be published: with an automatic menu, that's today's pages.
  const shownChrome = useMemo<SiteChrome>(
    () => (menuIsAutomatic && sameChrome(chromeDraft, savedChrome) ? { ...chromeDraft, header: { ...chromeDraft.header, menu: panelMenu } } : chromeDraft),
    [menuIsAutomatic, chromeDraft, savedChrome, panelMenu],
  );
  // Resolves to a message when the save to the site failed (the change itself is kept in this browser).
  const saveMenu = (menu: MenuLink[]) => {
    const change = (c: SiteChrome) => ({ ...c, header: { ...c.header, menu } });
    siteUndo.record({ chrome: change(chromeDraft) }, { savedNow: true });
    return saveChromeChange(change, "The menu change");
  };
  /** One change to the header or footer, saved on its own: other unsaved changes stay unsaved. */
  const saveChromeChange = async (change: (c: SiteChrome) => SiteChrome, what: string): Promise<string | null> => {
    const next = change(savedChrome);
    setSavedChrome(next);
    setChromeDraft(change);
    saveChrome(next);
    // Like the rest of Site settings: kept in this browser at once, then saved when that is on.
    const res = await saveContent({ kind: "site", site: siteToSave(site, saved, next, defaultChrome, savedAddress, savedDetails) });
    if (res.ok) onSaved();
    return githubOn && !res.ok ? `${what} wasn't saved to your site: ${res.error} It is kept in this browser.` : null;
  };
  // F138: styles, header, footer and menu join the page's own edits in one Undo.
  const siteUndo = useSiteUndo({
    tokens: draft,
    chrome: chromeDraft,
    shownChrome,
    setTokens: setDraft,
    setChrome: setChromeDraft,
    saveChrome: (change) => void saveChromeChange(change, "The undo or redo").then((problem) => problem && announce(problem)),
  });
  // A hand-arranged menu follows its pages: a new address is taken over, a deleted page leaves it.
  const onPagesChange = useRef<(change: PagesChange) => void>(() => undefined);
  onPagesChange.current = (change) => {
    // F138: so do the headers Undo keeps, or taking back a menu change would bring back a dead link.
    timeline.mapChrome((c) =>
      change.kind === "moved" ? relinkChrome(c, change.from, change.to).site : change.kind === "deleted" ? { ...c, header: { ...c.header, menu: withoutPage(c.header.menu, change.path) } } : c,
    );
    if (menuIsAutomatic) return;
    if (change.kind === "moved") {
      const follow = (c: SiteChrome) => relinkChrome(c, change.from, change.to).site;
      setChromeDraft(follow);
      const next = follow(savedChrome);
      if (next === savedChrome) return;
      setSavedChrome(next);
      saveChrome(next);
    } else if (change.kind === "deleted") {
      const without = (menu: MenuLink[]) => withoutPage(menu, change.path);
      const menu = without(savedChrome.header.menu);
      setChromeDraft((c) => ({ ...c, header: { ...c.header, menu: without(c.header.menu) } }));
      // Not an Undo step: Undo doesn't bring the page back, so it must not bring its link back.
      if (JSON.stringify(menu) !== JSON.stringify(savedChrome.header.menu)) void saveChromeChange((c) => ({ ...c, header: { ...c.header, menu: without(c.header.menu) } }), "The menu change");
    }
  };
  useEffect(() => {
    const on = (e: Event) => {
      onPagesChange.current((e as CustomEvent<PagesChange>).detail);
      onSaved();
    };
    window.addEventListener(PAGES_EVENT, on);
    return () => window.removeEventListener(PAGES_EVENT, on);
  }, [onSaved]);
  // F092: what the Design and Settings screens need beside the colours and type.
  const stylesPanelState = (githubOn: boolean) => ({
    site: { name: savedDetails.name, language: savedDetails.language },
    details: detailsDraft,
    onDetailsChange: setDetailsDraft,
    detailsDirty: !sameDetails(savedDetails, detailsDraft),
    chrome: shownChrome,
    onChromeChange: siteUndo.setChrome,
    chromeDirty: !sameChrome(savedChrome, chromeDraft),
    keepSampleWords: (words: ChromePlaceholder) => {
      siteUndo.record({ chrome: keepChromePlaceholder(chromeDraft, words) }, { savedNow: true });
      void saveChromeChange((c) => keepChromePlaceholder(c, words), "Keep as is").then((problem) => problem && announce(problem));
    },
    pages: pageOptions,
    address: addressDraft,
    onAddressChange: setAddressDraft,
    addressDirty: savedAddress !== addressDraft,
    templateLoader: githubOn ? githubLoader : bundledLoader,
    githubOn,
    save: () => saveSiteTokens(draft),
    discard: () => {
      siteUndo.record({ tokens: saved, chrome: savedChrome }, { label: "discarding your changes" });
      setDraft(saved);
      setChromeDraft(savedChrome);
      setAddressDraft(savedAddress);
      setDetailsDraft(savedDetails);
    },
  });
  // F025: the builder edits the same draft as Site settings ("Whole site" mode).
  const siteStyle: SiteStyle = {
    tokens: draft,
    saved,
    setTokens: siteUndo.setTokens,
    dirty: !sameTokens(saved, draft),
    save: () => saveSiteTokens(draft),
    discard: () => {
      siteUndo.record({ tokens: saved }, { label: "discarding your style changes" });
      setDraft(saved);
    },
  };
  // F110 review: the Design and Settings screens keep a draft until Save. Warn before the tab closes or reloads
  // with it unsaved, as the full Site settings screen does.
  const siteDraftUnsaved =
    !sameTokens(saved, draft) || !sameChrome(savedChrome, chromeDraft) || savedAddress !== addressDraft || !sameDetails(savedDetails, detailsDraft);
  useEffect(() => {
    setPublishPlace({ unsavedSite: siteDraftUnsaved });
    if (!siteDraftUnsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [siteDraftUnsaved]);

  // F141: what clients sent shows as a count on Publish, on every screen.
  useEffect(() => {
    if (githubOn && !desktopContent()) void loadPeople();
  }, [githubOn]);
  const pendingCount = usePendingCount(githubOn, `${route.name}:${saves}:${round}`);
  useEffect(() => setAppFrame({ siteName: site.name, desktop: desktopContent() !== null, pending: pendingCount }), [pendingCount]);

  // F147: the old address of Publish (a link in an email, a bookmark) opens the panel over Pages.
  useEffect(() => {
    if (route.name !== "dashboard" || route.focus !== "publish") return;
    history.replaceState(null, "", "#/");
    openPublish();
  }, [route]);

  if (route.name === "sites") {
    const invoke = sitesInvoke();
    // Only the desktop app keeps several sites; the web admin is one site.
    if (invoke) {
      const view = new URLSearchParams(location.hash.split("?")[1] ?? "").get("view");
      if (view === "templates") return <TemplatesBrowse />;
      if (view === "settings") return <AppSettings />;
      return <SitesScreen api={sitesApi(invoke)} />;
    }
  }

  if (route.name === "media") return <MediaScreen />;

  if (route.name === "settings") {
    if (githubOn === null) return <Loading />;
    return (
      <SiteStyleContext.Provider value={siteStyle}>
        <StylesPanelContext.Provider value={stylesPanelState(githubOn)}>
          <SettingsScreen group={route.group} />
        </StylesPanelContext.Provider>
        <MediaPicker />
      </SiteStyleContext.Provider>
    );
  }

  if (route.name === "look") {
    if (githubOn === null) return <Loading />;
    return (
      <SiteStyleContext.Provider value={siteStyle}>
        <StylesPanelContext.Provider value={stylesPanelState(githubOn)}>
          <LinkedSectionsProvider githubOn={githubOn}>
            <DesignScreen group={route.group} field={route.field} loadPage={(path) => loadPage(path, githubOn).then((found) => found && found.value)} />
          </LinkedSectionsProvider>
        </StylesPanelContext.Provider>
        <MediaPicker />
      </SiteStyleContext.Provider>
    );
  }
  if (route.name === "templates") {
    if (githubOn === null) return <Loading />;
    return <TemplatesScreen siteName={site.name} githubOn={githubOn} currentSite={() => currentSiteNow(githubOn, site.language)} startedFrom={site.template} />;
  }

  // The site as it looks now, for drawing pages outside the canvas.
  const preview: PreviewSite = { site: { name: site.name, baseUrl: addressDraft, language: savedDetails.language, header: shownChrome.header, footer: shownChrome.footer }, tokens: draft };

  if (route.name === "posts") {
    if (githubOn === null) return <Loading />;
    return (
      <ThumbsProvider preview={preview} githubOn={githubOn}>
        <PostList siteName={site.name} githubOn={githubOn} language={site.language} />
      </ThumbsProvider>
    );
  }

  if (route.name === "post") {
    if (githubOn === null) return <Loading />;
    return (
      <SiteStyleContext.Provider value={siteStyle}>
        <SiteChromeContext.Provider value={{ chrome: shownChrome, siteName: site.name, path: `/blog/${route.slug}` }}>
          <PostBuilder key={route.slug} slug={route.slug} githubOn={githubOn} onSaved={onSaved} />
          <MediaPicker />
        </SiteChromeContext.Provider>
      </SiteStyleContext.Provider>
    );
  }

  if (route.name === "section") {
    if (githubOn === null) return <Loading />;
    return (
      <SiteStyleContext.Provider value={siteStyle}>
        <SiteChromeContext.Provider value={{ chrome: shownChrome, siteName: site.name, path: "/" }}>
          <LinkedSectionsProvider githubOn={githubOn}>
            <SectionEditor
              key={route.id}
              id={route.id}
              back={route.from}
              githubOn={githubOn}
              config={editorConfig}
              overrides={{ puck: BuilderRoot, iframe: BuilderCanvas, actionBar: KeyboardActionBar }}
            />
          </LinkedSectionsProvider>
          <MediaPicker />
        </SiteChromeContext.Provider>
      </SiteStyleContext.Provider>
    );
  }

  if (route.name === "design") {
    if (githubOn === null) return <Loading />;
    const path = route.kind === "post" ? "/blog/post" : route.kind === "blog" ? "/blog" : "/404";
    return (
      <SiteStyleContext.Provider value={siteStyle}>
        <SiteChromeContext.Provider value={{ chrome: shownChrome, siteName: savedDetails.name, path }}>
          <LinkedSectionsProvider githubOn={githubOn}>
            <DesignEditor
              key={route.kind}
              kind={route.kind}
              githubOn={githubOn}
              language={site.language}
              config={editorConfig}
              overrides={{ puck: BuilderRoot, iframe: BuilderCanvas, actionBar: KeyboardActionBar }}
            />
          </LinkedSectionsProvider>
          <MediaPicker />
        </SiteChromeContext.Provider>
      </SiteStyleContext.Provider>
    );
  }

  if (route.name === "edit") {
    if (githubOn === null) return <Loading />;
    // F038: on a phone, pages open in quick edit (words and photos only).
    if (prefersQuickEdit(window.innerWidth, location.hash)) {
      return (
        <>
          <QuickEditScreen
            key={route.path}
            path={route.path}
            githubOn={githubOn}
            pages={pageOptions}
            siteDescription={savedDetails.seo.description ?? ""}
            preview={preview}
          />
          <MediaPicker />
        </>
      );
    }
    return (
      <SiteStyleContext.Provider value={siteStyle}>
        <SiteChromeContext.Provider value={{ chrome: shownChrome, siteName: site.name, path: route.path }}>
            <StylesPanelContext.Provider value={stylesPanelState(githubOn)}>
              <Builder key={route.path} path={route.path} githubOn={githubOn} onSaved={onSaved} pages={pageOptions} preview={preview} />
            </StylesPanelContext.Provider>
          <MediaPicker />
        </SiteChromeContext.Provider>
      </SiteStyleContext.Provider>
    );
  }

  if (route.name === "dashboard") {
    return (
      <ThumbsProvider preview={preview} githubOn={githubOn}>
        <Dashboard siteName={savedDetails.name} address={savedAddress ?? ""} githubOn={githubOn} round={round} menu={panelMenu} />
      </ThumbsProvider>
    );
  }

  // Around the list from the start: a wrapper added later would build the whole screen a second time.
  return (
    <ThumbsProvider preview={preview} githubOn={githubOn}>
      <Pages githubOn={githubOn} round={round} menu={panelMenu} onMenuChange={saveMenu} />
    </ThumbsProvider>
  );
}

function Loading() {
  return (
    <p className="crust-loading" role="status">
      Loading…
    </p>
  );
}

function Pages({ githubOn, round, menu, onMenuChange }: { githubOn: boolean | null; round: number; menu: MenuLink[]; onMenuChange: (menu: MenuLink[]) => Promise<string | null> }) {
  const { rows: markedRows, plainRows: rows, error, changes, deleted, reload, rename, restore, saveDraft, findLinks, remove, duplicate } = usePagesData(githubOn);

  // Publish saved, added or put something live.
  const seen = useRef(round);
  useEffect(() => {
    if (seen.current !== round) reload();
    seen.current = round;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  return (
    <PageList
      siteName={site.name}
      allSites={desktopContent() !== null}
      rows={markedRows}
      menu={menu}
      onMenuChange={onMenuChange}
      onDuplicate={duplicate}
      loadError={error}
      onRetry={reload}
      sourceNote={
        error
          ? "Showing the pages in this browser for now."
          : githubOn
          ? ""
          : "Saving isn't switched on yet, so this lists the pages built into the app plus drafts kept in this browser. Renaming and deleting those pages switches on with it."
      }
      githubOn={githubOn === true}
      onRename={rename}
      onDelete={remove}
      findLinks={findLinks}
      deleted={githubOn ? deleted : null}
      onRestore={restore}
      onSaveDraft={saveDraft}
      liveKnown={githubOn === true && changes !== null}
      onCreate={(page) => {
        removeLocalDraft(page.path); // an old copy of a deleted page at this address doesn't make this one old
        saveLocalDraft(page, false);
        location.hash = editHref(page.path);
      }}
      notice={<TemplateBanner githubOn={githubOn} />}
    />
  );
}

/** F137: a template's sample words left in the saved header and footer, for Publish. */
function samplesOnEveryPage() {
  const left = findChromePlaceholders(loadSavedChrome(migrateChrome(site, bundledPages())));
  return left.length ? { href: wordsHref(left[0]!.part, left[0]!.path), count: left.length } : undefined;
}

/** What Publish holds on every screen: where the site goes, what changed, and the button. */
function WhatGoesLive({ githubOn, watch, onChanged }: { githubOn: boolean; watch: PublishWatch; onChanged: () => void }) {
  const desktop = desktopPublisher();
  if (desktop) return <DesktopPublishPanel publisher={desktop} siteUrl={loadSavedAddress(site.baseUrl)} hosts={desktopHosts()} onBusy={watch.onBusy} onEnded={watch.onEnded} />;
  return <WebPublish githubOn={githubOn} watch={watch} onChanged={onChanged} />;
}

function WebPublish({ githubOn, watch, onChanged }: { githubOn: boolean; watch: PublishWatch; onChanged: () => void }) {
  const { plainRows: rows, changes, drafts, saveAllDrafts, reload } = usePagesData(githubOn);
  // Read again when the panel is opened again, and when a save or a client's change alters what is waiting (F141).
  const sent = usePeople().requests.length;
  const { pending } = useAppFrame();
  const waiting = `${watch.opened} ${sent} ${pending}`;
  const counted = useRef(waiting);
  useEffect(() => {
    if (counted.current !== waiting) reload();
    counted.current = waiting;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);
  return (
    <PublishPanel
      githubOn={githubOn}
      siteUrl={loadSavedAddress(site.baseUrl)}
      changes={changes}
      titles={new Map((rows ?? []).map((r) => [r.path, r.title]))}
      drafts={drafts.map((r) => ({ path: r.path, title: r.title }))}
      everyPage={samplesOnEveryPage()}
      placeholders={(rows ?? []).filter((r) => r.placeholders).map((r) => ({ path: r.path, title: r.title, count: r.placeholders! }))}
      onSaveDrafts={async () => {
        const failed = await saveAllDrafts();
        onChanged();
        return failed;
      }}
      onFinished={(ok) => {
        reload();
        onChanged();
        watch.onEnded(ok);
      }}
      onBusy={watch.onBusy}
    />
  );
}

/** overrides.puck: keyboard editing plus the add-section gallery (F026, F112). */
function BuilderRoot({ children }: { children: ReactNode }) {
  return (
    <KeyboardRoot>
      {children}
      <AddGallery />
      <PlaceholderWatcher />
      <LayoutPhotoWatcher />
      <PageFirstWatcher />
      <PageUndoWatcher />
      <UndoMessage />
    </KeyboardRoot>
  );
}

/** overrides.iframe: the canvas, with the "+" buttons between sections (F026). */
function BuilderCanvas({ children, document }: { children: ReactNode; document?: Document }) {
  useEffect(() => (document ? installUndoKeys(document) : undefined), [document]);
  return (
    <KeyboardCanvas document={document}>
      {children}
      <LayoutInserters document={document} />
    </KeyboardCanvas>
  );
}

/** F086: what a save ended in, for the top bar. */
function phaseOf(result: ApiResult<unknown>): SavePhase {
  if (result.ok) return "saved";
  return saveFailed(result) ? "failed" : "local";
}

/** Changes a save never reached last time: a page that's new is saved now; otherwise the person decides, as the site's version may be newer. */
function useUnsavedFromLastTime<T>(opened: Opened<T> | null | undefined, noun: "page" | "post", current: () => T | undefined, autosave: ReturnType<typeof useAutosave<T>>, status: ReturnType<typeof useSaveStatus>) {
  useEffect(() => {
    if (!opened?.unsaved) return;
    const save = () => autosave.retry(current() ?? opened.value);
    if (opened.unsaved === "new") save();
    else status.show(`This ${noun} has changes from last time that aren't saved to your site yet.`, true, save, { retryLabel: "Save them now" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened]);
}

function Builder({ path, githubOn, onSaved, pages, preview }: { preview: PreviewSite; path: string; githubOn: boolean; onSaved: () => void; pages: { path: string; title: string }[] }) {
  const [opened, setOpened] = useState<Opened<Page> | null | undefined>(undefined);
  const page = opened && opened.value;
  // Goes up when the page is replaced by the version from another tab.
  const [version, setVersion] = useState(0);
  const status = useSaveStatus();
  const pageHistory = useMemo(() => ({ path, preview }), [path, preview]);

  useEffect(() => {
    void loadPage(path, githubOn).then(setOpened);
  }, [path, githubOn]);

  // F086: changes save on their own (grouped), so "Save draft" is gone.
  const save = useCallback(
    async (next: Page): Promise<SavePhase> => {
      const local = saveLocalDraft(next, false);
      const result = await saveContent({ kind: "page", page: next });
      if (result.ok) {
        saveLocalDraft(next, true);
        onSaved();
      }
      // F069: a failed save stays on screen with "Try again".
      if (saveFailed(result)) status.show(saveMessage(result, local, "Page"), true, () => autosave.retry(next));
      else status.clear();
      return phaseOf(result);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onSaved, status.show, status.clear],
  );
  const autosave = useAutosave<Page>(save, (p) => JSON.stringify(p), page ?? null, opened?.unsaved ? "failed" : "saved");
  useUnsavedFromLastTime(opened, "page", () => getLocalDraft(path)?.page, autosave, status);
  const otherTab = useOtherTab<Page>({
    storageKey: pageDraftKey(path),
    read: () => {
      const d = getLocalDraft(path);
      return d && { value: d.page, saved: d.savedToGitHub };
    },
    githubOn,
    autosave,
    status,
    apply: (value) => {
      setOpened({ value });
      setVersion((v) => v + 1);
    },
    noun: "page",
  });
  const plugins = useMemo(() => railPlugins(), []);

  if (page === undefined) return <Loading />;
  if (page === null) {
    return (
      <div className="st">
        <main className="pg">
          <h1 className="st-title">There's no page at {path}</h1>
          <p>
            <a href="#/pages">Back to pages</a>
          </p>
        </main>
      </div>
    );
  }

  return (
    <SeoSiteProvider value={{ baseUrl: loadSavedAddress(site.baseUrl), siteName: site.name, path }}>
      <LinkedSectionsProvider githubOn={githubOn}>
      <MyLayoutsProvider githubOn={githubOn}>
        <PageFirstContext.Provider value={{ site: site.name, settingsLabel: "Page settings", home: path === "/" }}>
        <HistoryContext.Provider value={pageHistory}>
        <EditorFrameContext.Provider
          value={{ where: (
            <>
              <BackLink />
              <PageSwitcher current={path} pages={pages} hrefFor={editHref} />
              <SettingsButton />
            </>
          ), heading: `Editing ${page.title || path}`, devices: viewports, publishPage: { path, siteDescription: loadSavedDetails(detailsOf(site)).seo.description ?? "" }, quickEdit: `#/edit?path=${encodeURIComponent(path)}&mode=quick`, phase: githubOn ? autosave.phase : autosave.phase === "saved" ? "local" : autosave.phase }}
        >
          <Puck
            key={version}
            config={pageEditorConfig}
            data={toPuckData(page)}
            viewports={viewports}
            ui={{ rightSideBarVisible: false, plugin: { current: "this-page" }, previewMode: new URLSearchParams(location.hash.split("?")[1] ?? "").get("view") === "1" ? "interactive" : "edit" }}
            headerTitle={page.title || path}
            plugins={plugins}
            overrides={{
              header: EditorBar,
              fields: SettingsPanel,
              puck: BuilderRoot,
              iframe: BuilderCanvas,
              actionBar: KeyboardActionBar,
            }}
            onPublish={(data) => autosave.retry(fromPuckData(path, data))}
            // Keep every edit in this browser at once, so leaving the page never loses work;
            // the save to GitHub (or the computer) follows when the editing pauses.
            onChange={(data) => {
              const next = fromPuckData(path, data);
              otherTab.latest(next);
              saveLocalDraft(next, false);
              if (!otherTab.paused() && autosave.schedule(next) && githubOn) saveLocalDraft(next, true);
            }}
          />
        </EditorFrameContext.Provider>
        </HistoryContext.Provider>
        </PageFirstContext.Provider>
        <SaveStatus note={status.note} onDismiss={status.clear} />
      </MyLayoutsProvider>
      </LinkedSectionsProvider>
    </SeoSiteProvider>
  );
}

/** One post in the builder (F035). Like Builder, with the post's details in the page settings. */
function PostBuilder({ slug, githubOn, onSaved }: { slug: string; githubOn: boolean; onSaved: () => void }) {
  const [opened, setOpened] = useState<Opened<Post> | null | undefined>(undefined);
  const post = opened && opened.value;
  const [version, setVersion] = useState(0);
  const [blog, setBlog] = useState<BlogSettings>(defaultBlog);
  const status = useSaveStatus();

  useEffect(() => {
    void loadPost(slug, githubOn).then(setOpened);
    if (githubOn) void listPosts().then((res) => res.ok && setBlog(res.blog));
  }, [slug, githubOn]);

  const save = useCallback(
    async (next: Post): Promise<SavePhase> => {
      const problems = checkPost(next);
      const local = saveLocalPost(next, false);
      if (problems.length) {
        // Said once per new problem, not on every pause in typing.
        status.show(`Kept in this browser, not saved yet: ${problems.join(" ")}`);
        return "held";
      }
      const result = await savePost(next);
      if (result.ok) {
        saveLocalPost(next, true);
        onSaved();
      }
      if (saveFailed(result)) status.show(saveMessage(result, local, "Post"), true, () => autosave.retry(next));
      else status.clear();
      return phaseOf(result);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onSaved, status.show, status.clear],
  );
  const autosave = useAutosave<Post>(save, (p) => JSON.stringify(p), post ?? null, opened?.unsaved ? "failed" : "saved");
  useUnsavedFromLastTime(opened, "post", () => getLocalPost(slug)?.post, autosave, status);
  const otherTab = useOtherTab<Post>({
    storageKey: postDraftKey(slug),
    read: () => {
      const d = getLocalPost(slug);
      return d && { value: d.post, saved: d.savedToGitHub };
    },
    githubOn,
    autosave,
    status,
    apply: (value) => {
      setOpened({ value });
      setVersion((v) => v + 1);
    },
    noun: "post",
  });
  const plugins = useMemo(() => railPlugins("post"), []);

  if (post === undefined) return <Loading />;
  if (post === null) {
    return (
      <div className="st">
        <main className="pg">
          <h1 className="st-title">There's no post at /blog/{slug}</h1>
          <p>
            <a href="#/posts">Back to posts</a>
          </p>
        </main>
      </div>
    );
  }

  return (
    <BlogContext.Provider value={{ blog, language: site.language }}>
      <LinkedSectionsProvider githubOn={githubOn}>
      <MyLayoutsProvider githubOn={githubOn}>
        <PageFirstContext.Provider value={{ site: site.name, settingsLabel: "Post settings", home: false }}>
        <EditorFrameContext.Provider
          value={{
            where: (
              <>
              <BackLink />
              <span className="af-editing">{post.title || "Untitled post"}</span>
              <SettingsButton />
              </>
            ),
            heading: `Editing post: ${post.title || "Untitled post"}`,
            devices: viewports,
            phase: githubOn ? autosave.phase : autosave.phase === "saved" ? "local" : autosave.phase,
          }}
        >
          <Puck
            key={version}
            config={postEditorConfig}
            data={postToPuckData(post)}
            viewports={viewports}
            ui={{ rightSideBarVisible: false, plugin: { current: "this-page" } }}
            headerTitle={post.title || "Untitled post"}
            plugins={plugins}
            overrides={{
              header: EditorBar,
              fields: SettingsPanel,
              puck: BuilderRoot,
              iframe: BuilderCanvas,
              actionBar: KeyboardActionBar,
            }}
            onPublish={(data) => autosave.retry(postFromPuckData(slug, data))}
            onChange={(data) => {
              const next = postFromPuckData(slug, data);
              otherTab.latest(next);
              saveLocalPost(next, false);
              if (!otherTab.paused() && autosave.schedule(next) && githubOn) saveLocalPost(next, true);
            }}
          />
        </EditorFrameContext.Provider>
        </PageFirstContext.Provider>
        <SaveStatus note={status.note} onDismiss={status.clear} />
      </MyLayoutsProvider>
      </LinkedSectionsProvider>
    </BlogContext.Provider>
  );
}

/** Quick edit for one page (F038). */
function QuickEditScreen({ path, githubOn, pages, preview, siteDescription }: { path: string; githubOn: boolean; pages: { path: string; title: string }[]; preview: PreviewSite; siteDescription: string }) {
  const [page, setPage] = useState<Page | null | undefined>(undefined);
  useEffect(() => {
    void loadPage(path, githubOn).then((found) => setPage(found && found.value));
  }, [path, githubOn]);
  if (page === undefined) return <Loading />;
  if (page === null) {
    return (
      <div className="st">
        <main className="pg">
          <h1 className="st-title">There's no page at {path}</h1>
          <p>
            <a href="#/pages">Back to pages</a>
          </p>
        </main>
      </div>
    );
  }
  return (
    <LinkedSectionsProvider githubOn={githubOn}>
      <QuickEdit page={page} githubOn={githubOn} saveMessage={saveMessage} pages={pages} preview={preview} siteDescription={siteDescription} />
    </LinkedSectionsProvider>
  );
}
