/**
 * F112 (part B): Publish in the sidebar (Sidebar studio). The yellow Publish button opens it instead of leaving the
 * builder. From the top: where the site goes, this page's checks (a problem first, each with Fix), then what changed
 * and the Publish button (the same panel as the pages screen, so publishing itself is not rebuilt).
 *
 * Fix jumps to the problem: a photo's description or sample content selects its block (its settings open with
 * "Back to Publish" at the top); the page's summary opens the page's settings beside the canvas, while Publish stays
 * in the sidebar and its check turns to a pass as you type.
 */
import { blockName, findPlaceholders } from "@crust/blocks";
import { createUsePuck, useGetPuck } from "@puckeditor/core";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { applyEdits } from "../client/edits";
import { SentToYou } from "../client/SentToYou";
import { FrameIcon } from "../app-frame/icons";
import { focusWhenDrawn, visible } from "../app-frame/open-place";
import { setStudioFull } from "../app-frame/studio";
import { announce, select } from "../keyboard/KeyboardEditing";
import { fromPuckData, toPuckData } from "../pages/store";
import { timeline } from "../undo/timeline";
import { setPanelMode } from "../page-first/store";
import { useEveryPage } from "../placeholders/every-page";
import { pageChecks, plural, type Check } from "./checks";
import { fixOrigin, setFixOrigin, takePublishFocus, usePublishStore, wantPublishFocus } from "./store";
import "./publish-sidebar.css";

const usePuck = createUsePuck();
type GetPuck = ReturnType<typeof useGetPuck>;

/** The Puck plugin's name: the sidebar's third tab. */
export const PUBLISH_PLACE = "publish";

/** Shows Publish in the sidebar (bringing the sidebar back from Full-size preview), with the keyboard on `focus`. */
export function openPublish(getPuck: GetPuck, focus = "heading") {
  setStudioFull(false);
  setFixOrigin(null);
  wantPublishFocus(focus);
  getPuck().dispatch({ type: "setUi", ui: { plugin: { current: PUBLISH_PLACE }, leftSideBarVisible: true, itemSelector: null }, recordHistory: false });
}

/** A field in the open settings, by name ("imageAlt", or "items[1].imageAlt" in a list); null when not drawn. */
function fieldIn(root: ParentNode, field: string, list?: { field: string; index: number }): HTMLElement | null {
  const names = list ? [`${list.field}[${list.index}].${field}`, `${list.field}.${list.index}.${field}`] : [field];
  for (const name of names) {
    const el = root.querySelector<HTMLElement>(`input[name="${CSS.escape(name)}"], textarea[name="${CSS.escape(name)}"]`);
    if (el) return el;
  }
  return null;
}

/** Runs `fn` once React and Puck have drawn the next screen. */
const afterPaint = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

function runFix(getPuck: GetPuck, check: Check) {
  const fix = check.fix;
  if (!fix || fix.kind === "everyPage") return;
  if (fix.kind === "page") {
    // The page's settings open beside the canvas; Publish stays in the sidebar.
    setPanelMode("page");
    // The page's own description field (Puck may draw a hidden copy for small screens: take the one on screen).
    focusWhenDrawn(() => visible('textarea[name="description"], input[name="description"]'));
    announce("Page settings are open beside the page. Write the summary for search; Publish stays in the sidebar.");
    return;
  }
  setFixOrigin({ key: check.key, id: fix.id });
  // Selecting the block brings its settings into the sidebar (PageFirstWatcher switches to This page).
  select(getPuck, fix.id);
  // Its settings open in the sidebar; the keyboard goes to the field to fill in when it is drawn (a list item's
  // field may be folded away: then the settings' heading keeps it, which names the block).
  if (fix.field) focusWhenDrawn(() => {
    const box = document.querySelector<HTMLElement>(".af-section-settings");
    return box ? fieldIn(box, fix.field!, fix.list) : null;
  });
  announce(`${check.title}. ${check.detail.split(".")[0]}. Its settings are open; Back to Publish is at the top.`);
}

/** At the top of a block's settings after a Fix: back to the check it came from. */
export function BackToPublish({ id }: { id: string | null }) {
  usePublishStore();
  const getPuck = useGetPuck();
  const from = fixOrigin();
  if (!from || from.id !== id) return null;
  return (
    <button type="button" className="af-panel-link pb-back" onClick={() => openPublish(getPuck, from.key)}>
      <FrameIcon name="back" size={14} />
      Back to Publish
    </button>
  );
}

export interface PublishPlaceProps {
  /** Where it goes, what changed and the Publish button: the app's own panel (the web's or the desktop app's). */
  panel: () => ReactNode;
  /** The site's default summary for search (F094), which fills in for a page with none. */
  siteDescription?: string;
  /** F141: the page being edited, so what a client sent goes on it here too; not given for posts. */
  path?: string;
  /** F141: a client's changes were added: the count of changes waiting is out of date. */
  onAdded?: () => void;
}

export function PublishPlace({ panel, siteDescription = "", path, onAdded }: PublishPlaceProps) {
  const getPuck = useGetPuck();
  const content = usePuck((s) => s.appState.data.content);
  const description = usePuck((s) => {
    const d = (s.appState.data.root?.props as Record<string, unknown> | undefined)?.description;
    return typeof d === "string" ? d : "";
  });
  const everyPage = useEveryPage();
  const checks = useMemo(
    () => pageChecks({ content, description, siteDescription, nameOf: blockName, placeholders: findPlaceholders(content), everyPage: everyPage.items }),
    [content, description, siteDescription, everyPage.items],
  );
  const problems = checks.filter((c) => !c.ok).length;
  const box = useRef<HTMLDivElement>(null);
  const tick = usePublishStore();

  // The keyboard lands where it was asked to: the heading (the Publish button), or the check a Fix came from (its
  // Fix again while it still fails; the summary line once it passes, which says what is left).
  useLayoutEffect(() => {
    const want = takePublishFocus();
    if (!want) return;
    afterPaint(() => {
      const root = box.current;
      if (!root) return;
      const row = want === "heading" ? null : root.querySelector<HTMLElement>(`[data-check="${CSS.escape(want)}"] .pb-fix`);
      const target = row ?? root.querySelector<HTMLElement>(want === "heading" ? "h2" : ".pb-summary");
      target?.focus();
      target?.scrollIntoView({ block: "nearest" });
    });
  }, [tick]);

  return (
    <div className="af-place pb-place" ref={box}>
      <h2 className="af-panel-title" tabIndex={-1}>
        Publish
      </h2>
      <SentToYou
        level={3}
        onAdded={onAdded}
        open={
          path === undefined
            ? undefined
            : {
                path,
                // On top of the page as it is here, so changes you're in the middle of stay. One Undo step.
                apply: (edits) => {
                  const next = toPuckData(applyEdits(fromPuckData(path, getPuck().appState.data), edits));
                  timeline.namePage("changes a client sent", "Added what a client sent");
                  getPuck().dispatch({ type: "setData", data: { ...next, zones: next.zones ?? {} }, recordHistory: true });
                },
              }
        }
      />
      <section className="pb-checks" aria-labelledby="pb-checks-h">
        <h3 id="pb-checks-h" className="pb-sub">
          Checks on this page
        </h3>
        <p className={problems ? "pb-summary is-todo" : "pb-summary is-ready"} tabIndex={-1}>
          {problems ? `${plural(problems, "thing")} to fix before publishing.` : "This page is ready to publish."}
        </p>
        <ul className="pb-list">
          {checks.map((c) => (
            <li key={c.key} className={c.ok ? "pb-check is-ok" : "pb-check is-todo"} data-check={c.key}>
              <span className="pb-mark" aria-hidden="true">
                {c.ok ? "✓" : "!"}
              </span>
              <span className="pb-text">
                <strong>
                  {c.title}
                  <span className="af-sr">{c.ok ? ": passes." : ": to fix."}</span>
                </strong>
                <small>{c.detail}</small>
              </span>
              {c.fix ? (
                <button type="button" className="pb-fix" aria-label={c.fixLabel} onClick={() => (c.fix!.kind === "everyPage" ? everyPage.change(c.fix!.item) : runFix(getPuck, c))}>
                  Fix
                </button>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="af-panel-note">Publishing checks every page again; another page's problems show there.</p>
      </section>
      <div className="pb-panel">{panel()}</div>
    </div>
  );
}
