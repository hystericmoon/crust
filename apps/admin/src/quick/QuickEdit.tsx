/**
 * Phone quick edit (F038): the page's words, button labels and photos as a
 * simple form, then Save, or Save and publish. No layout editing; a link
 * opens the full builder. F114: the form lives in a bottom sheet over a live
 * picture of the page, beside a Pages tab and a Publish tab with this page's checks.
 */
import { blockName, findPlaceholders, type Page, type RichText, type SiteChrome } from "@crust/blocks";
import type { Data } from "@puckeditor/core";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { saveContent, startPublish, type ApiResult } from "../api-client";
import { ImageField } from "../media/ImageField";
import { fromPuckData, saveLocalDraft, toPuckData } from "../pages/store";
import { RichTextEditor } from "../rich-text/RichTextEditor";
import { applyQuickEdit, quickGroups, type QuickField } from "./quick";
import { FrameIcon } from "../app-frame/icons";
import { ThemeToggle } from "../app-theme/ThemeToggle";
import { PagePreview, type PreviewSite } from "../phone-sheet/PagePreview";
import { PhoneSheet } from "../phone-sheet/PhoneSheet";
import { sizeForTab, type SheetSize, type SheetTab } from "../phone-sheet/sheet";
import { applyEdits } from "../client/edits";
import { SentToYou } from "../client/SentToYou";
import { sentWords, usePeople } from "../client/people-store";
import { PagesTab, PublishTab } from "../phone-sheet/Tabs";
import { placeHref } from "../app-frame/SiteNav";
import { PhoneHistory } from "../history/PhoneHistory";
import { useLinkedSections } from "../linked/store";
import { everyPageItems } from "../placeholders/every-page";
import { sectionEditorHref } from "../linked/fields";
import { pageChecks, type Check } from "../publish-sidebar/checks";

export const fullBuilderHref = (path: string) => `#/edit?path=${encodeURIComponent(path)}&mode=full`;
/** A205: the page as visitors will see it, in the builder's Preview (opens already in preview). */
export const viewPageHref = (path: string) => `${fullBuilderHref(path)}&view=1`;

interface Props {
  page: Page;
  githubOn: boolean;
  /** Same wording as the builder's Save draft (App.saveMessage). */
  saveMessage: (result: ApiResult<unknown>, savedLocally: boolean, what: string) => string;
  /** F114: the pages for the Pages tab, and what draws the page behind the sheet (both optional: without them the tab lists only this page and there is no picture). */
  pages?: { path: string; title: string }[];
  preview?: PreviewSite;
  /** The site's default summary for search (F094), which fills in for a page with none. */
  siteDescription?: string;
}

/** `part` tells same-named fields apart for screen readers ("Heading, part 4"). */
function TextInput({ field, part, onChange }: { field: QuickField; part: number; onChange: (v: string) => void }) {
  const id = useId();
  // Starts with the visible label, so voice control ("click Heading") still works.
  const name = `${field.label}, part ${part}`;
  return (
    <div className="qe-field">
      <label className="qe-label" htmlFor={id}>
        {field.label}
      </label>
      {field.kind === "textarea" ? (
        <textarea id={id} aria-label={name} className="qe-input" rows={Math.min(8, Math.max(3, Math.ceil(field.value.length / 40)))} value={field.value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} aria-label={name} className="qe-input" value={field.value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

export function QuickEdit({ page: initial, githubOn, saveMessage, pages, preview, siteDescription = "" }: Props) {
  const [data, setData] = useState<Data>(() => toPuckData(initial));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState("");
  const [tab, setTab] = useState<SheetTab>("edit");
  const [size, setSize] = useState<SheetSize>("half");
  // F140: the words before a version was brought back, for its Undo; gone with the next change.
  const [before, setBefore] = useState<{ data: Data; dirty: boolean; saved: boolean } | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyHost, setHistoryHost] = useState<HTMLElement | null>(null);
  const historyButton = useRef<HTMLButtonElement>(null);
  const groups = useMemo(() => quickGroups(data), [data]);
  const page = fromPuckData(initial.path, data);
  const root = (data.root.props ?? {}) as { title?: string; description?: string };

  // Every change is kept in this browser right away, like the builder.
  useEffect(() => {
    if (dirty) saveLocalDraft(page, false);
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (field: QuickField, value: string | RichText, extra?: Record<string, string>) => {
    setData((d) => applyQuickEdit(d, field, value, extra));
    setBefore(null);
    setDirty(true);
    setSaved(false);
  };
  const setRoot = (key: "title" | "description", value: string) => {
    setData((d) => ({ ...d, root: { ...d.root, props: { ...(d.root.props ?? {}), [key]: value } } }));
    setBefore(null);
    setDirty(true);
    setSaved(false);
  };

  const closeHistory = () => {
    setHistoryOpen(false);
    requestAnimationFrame(() => historyButton.current?.focus());
  };
  const bringBack = (version: Page, time: string) => {
    setBefore({ data, dirty, saved });
    setData(toPuckData(version));
    setDirty(true);
    setSaved(false);
    setStatus("");
    closeHistory();
    // Said once Edit is back on screen, so a screen reader hears it.
    setTimeout(() => setStatus(`Brought back: ${time}. Save to keep it.`), 100);
  };
  const undoBringBack = () => {
    if (!before) return;
    setData(before.data);
    // Kept in this browser as it was, too: the version had already taken its place there.
    saveLocalDraft(fromPuckData(initial.path, before.data), !before.dirty);
    setDirty(before.dirty);
    setSaved(before.saved);
    setBefore(null);
    setStatus("Undone. The page is as it was.");
    historyButton.current?.focus();
  };

  const save = async (): Promise<boolean> => {
    if (!page.title.trim()) {
      setStatus("The page needs a title before it can be saved.");
      document.getElementById("qe-title")?.focus();
      return false;
    }
    setBusy(true);
    setBefore(null);
    setStatus("Saving…");
    const local = saveLocalDraft(page, false);
    const result = await saveContent({ kind: "page", page });
    if (result.ok) {
      saveLocalDraft(page, true);
      setDirty(false);
      setSaved(true);
    }
    setStatus(saveMessage(result, local, "Page"));
    setBusy(false);
    return result.ok;
  };

  const saveAndPublish = async () => {
    if (!(await save())) return;
    setBusy(true);
    setStatus("Saved. Starting publish…");
    const res = await startPublish();
    setStatus(
      res.ok
        ? "Saved and publishing. The live site updates in about 2 to 3 minutes; see progress on the Pages screen."
        : `Saved, but publishing didn't start: ${res.error} Try Publish on the Pages screen.`,
    );
    setBusy(false);
  };

  // F141: "Add and publish", once the client's changes are on the page here too.
  const sent = usePeople().requests.length;
  const [publishAdded, setPublishAdded] = useState(false);
  useEffect(() => {
    if (!publishAdded) return;
    setPublishAdded(false);
    if (todo) setStatus("Added. Fix what’s listed here first, then publish.");
    else void saveAndPublish();
  }, [publishAdded]); // eslint-disable-line react-hooks/exhaustive-deps
  const addSent = (edits: Parameters<typeof applyEdits>[1]) => {
    const next = applyEdits(page, edits);
    setData(toPuckData(next));
    setBefore(null);
    if (!dirty) saveLocalDraft(next, true);
  };

  // F137: sample words in the header and footer stop publishing too.
  const { get: sectionOf } = useLinkedSections();
  const { header, footer } = preview?.site ?? {};
  const everyPage = useMemo(() => (header && footer ? everyPageItems({ header, footer } as SiteChrome, sectionOf) : []), [header, footer, sectionOf]);
  const checks = useMemo(
    () => pageChecks({ content: data.content, description: root.description ?? "", siteDescription, nameOf: blockName, placeholders: findPlaceholders(data.content), everyPage }),
    [data.content, root.description, siteDescription, everyPage],
  );
  const todo = checks.filter((c) => !c.ok).length;

  /** Fix: back to Edit, with the keyboard in the field the check is about. */
  const fix = (check: Check) => {
    const to = check.fix;
    if (!to) return;
    setHistoryOpen(false);
    if (to.kind === "everyPage") {
      // The header and footer are edited in the full builder. Changes here are already kept in this browser.
      location.hash = to.item.section ? sectionEditorHref(to.item.section) : placeHref(to.item.words!.part, initial.path);
      return;
    }
    setTab("edit");
    setSize((s) => sizeForTab(s));
    const find = (): HTMLElement | null => {
      if (to.kind === "page") return document.getElementById("qe-description");
      for (const [gi, g] of groups.entries()) {
        if (g.blockId !== to.id) continue;
        const box = document.getElementById(`qe-g${gi}`)?.parentElement;
        const empty = [...(box?.querySelectorAll<HTMLInputElement>("input, textarea") ?? [])].find((el) => !el.value && /alt/i.test(el.getAttribute("aria-label") ?? el.labels?.[0]?.textContent ?? ""));
        return empty ?? box?.querySelector<HTMLElement>("input, textarea, button") ?? null;
      }
      return null;
    };
    let tries = 0;
    const go = () => {
      const el = find();
      if (el) {
        // Scroll the sheet's own panel, not the window behind it (which is a fixed screen).
        el.focus({ preventScroll: true });
        const panel = el.closest<HTMLElement>(".ps-panel");
        if (panel) panel.scrollTop += el.getBoundingClientRect().top - panel.getBoundingClientRect().top - panel.clientHeight / 3;
      } else if (++tries < 20) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  };

  const showHistory = historyOpen && tab === "edit" && !!preview;
  const statusText = status || (dirty ? "Changes are kept in this browser. Save to keep them for good." : "");
  const editPanel = (
    <div className="ps-tab-body qe-main">
      <p className="qe-intro">
        Change the words and photos on <strong>{page.title || initial.path}</strong> ({initial.path}). To move, add or remove blocks, use the{" "}
        <a href={fullBuilderHref(initial.path)}>full builder</a>, best on a computer.
      </p>
      {preview ? (
        <button type="button" ref={historyButton} className="qe-button hi-phone-open" disabled={busy} onClick={() => setHistoryOpen(true)}>
          <FrameIcon name="history" size={16} /> History
        </button>
      ) : null}
      <section className="qe-group" aria-labelledby="qe-page-h">
        <h2 id="qe-page-h" className="qe-group-title">
          Page
        </h2>
        <div className="qe-field">
          <label className="qe-label" htmlFor="qe-title">
            Page title
          </label>
          <input id="qe-title" className="qe-input" value={root.title ?? ""} onChange={(e) => setRoot("title", e.target.value)} />
        </div>
        <div className="qe-field">
          <label className="qe-label" htmlFor="qe-description">
            Description (shown in search results)
          </label>
          <textarea id="qe-description" className="qe-input" rows={3} value={root.description ?? ""} onChange={(e) => setRoot("description", e.target.value)} />
        </div>
      </section>

      {groups.length === 0 ? <p className="qe-intro">This page has no words or photos to change yet.</p> : null}
      {groups.map((g, gi) => (
        <section key={`${g.blockId}-${gi}`} className="qe-group" aria-labelledby={`qe-g${gi}`}>
          <h2 id={`qe-g${gi}`} className="qe-group-title">
            <span className="qe-part">{gi + 1}</span> {g.title}
            {g.hint ? <span className="qe-hint"> · “{g.hint}”</span> : null}
          </h2>
          {g.fields.map((f) =>
            f.kind === "image" ? (
              <ImageField
                key={f.id}
                label={f.label}
                // F069: the picker names the block ("For: Photo, Gallery, section 6"), not "part 6".
                context={`${g.title}, section ${gi + 1}`}
                value={f.value}
                onChange={(v) => change(f, v)}
                onPick={(src, alt) => change(f, src, f.altKey ? { [f.altKey]: alt } : undefined)}
              />
            ) : f.kind === "rich" ? (
              <div key={f.id} className="qe-field">
                <RichTextEditor label={f.label} labelSuffix={`, part ${gi + 1}`} value={f.rich} onChange={(v) => change(f, v)} />
              </div>
            ) : (
              <TextInput key={f.id} field={f} part={gi + 1} onChange={(v) => change(f, v)} />
            ),
          )}
        </section>
      ))}
      <div className="ps-foot">
        <p className="ps-status qe-status" role="status" aria-live="polite">
          {statusText}
        </p>
        <div className="qe-actions">
          {before ? (
            <button type="button" className="qe-button" onClick={undoBringBack}>
              Undo
            </button>
          ) : null}
          {saved ? (
            <a className="qe-button" href={viewPageHref(initial.path)}>
              View this page
            </a>
          ) : null}
          <button type="button" className={githubOn ? "qe-button" : "qe-button qe-primary"} disabled={busy} onClick={() => void save()}>
            Save
          </button>
          {githubOn ? (
            <button type="button" className="qe-button qe-primary" disabled={busy} onClick={() => void saveAndPublish()}>
              Save and publish
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );

  return (
    <div className="qe">
      <header className="qe-bar">
        <a className="qe-back" href="#/">
          <span aria-hidden="true">← </span>Pages
        </a>
        <h1 className="af-sr">Quick edit</h1>
        <p className="qe-name" aria-hidden="true">
          {page.title || initial.path}
        </p>
        <button
          type="button"
          className="qe-publish"
          onClick={() => {
            setTab("publish");
            setSize((s) => sizeForTab(s));
          }}
        >
          Publish
          {todo ? (
            <span className="ps-badge" aria-hidden="true">
              {todo}
            </span>
          ) : null}
          {todo ? <span className="af-sr">, {todo} to fix</span> : null}
          {sent ? (
            <span className="ps-badge" aria-hidden="true">
              {sent} sent
            </span>
          ) : null}
          {sent ? <span className="af-sr">, {sentWords(sent)}</span> : null}
        </button>
        <ThemeToggle />
      </header>

      <main className="qe-body">
        {showHistory ? <div className="ps-preview" ref={setHistoryHost} /> : preview ? <PagePreview preview={preview} page={page} /> : <div className="ps-preview" />}

        <PhoneSheet tab={tab} onTab={setTab} size={size} onSize={setSize} todo={{ publish: todo }}>
          {showHistory ? (
            <PhoneHistory page={page} preview={preview} host={historyHost} onClose={closeHistory} onBringBack={bringBack} />
          ) : tab === "edit" ? (
            editPanel
          ) : tab === "pages" ? (
            <PagesTab pages={pages && pages.length ? pages : [{ path: initial.path, title: page.title }]} current={initial.path} fullBuilder={fullBuilderHref(initial.path)} />
          ) : (
            <>
            {githubOn ? <div className="ps-tab-body"><SentToYou open={{ path: initial.path, apply: addSent }} onPublish={() => setPublishAdded(true)} /></div> : null}
            <PublishTab checks={checks} githubOn={githubOn} busy={busy} onPublish={() => void saveAndPublish()} onFix={fix} status={statusText} />
            </>
          )}
        </PhoneSheet>
      </main>
    </div>
  );
}
