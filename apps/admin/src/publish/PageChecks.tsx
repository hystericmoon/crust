/**
 * F147 (before that F112, the sidebar's Publish tab): what the page open in the editor adds to Publish: its checks, a
 * problem first, each with Fix, and the page itself, so what a client sent goes on it there too.
 *
 * Fix closes the panel and goes to the problem: a photo's description or sample content selects its block, the summary
 * for search opens the page's settings. Both have "Back to Publish" at the top.
 */
import { blockName, findPlaceholders } from "@crust/blocks";
import { createUsePuck, useGetPuck } from "@puckeditor/core";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { applyEdits } from "../client/edits";
import { FrameIcon } from "../app-frame/icons";
import { focusWhenDrawn, visible } from "../app-frame/open-place";
import { setStudioFull } from "../app-frame/studio";
import { announce, select } from "../keyboard/KeyboardEditing";
import { fromPuckData, toPuckData } from "../pages/store";
import { timeline } from "../undo/timeline";
import { setPanelMode } from "../page-first/store";
import { useEveryPage } from "../placeholders/every-page";
import { pageChecks, plural, type Check } from "./checks";
import { closePublish, openPublish, PAGE_SETTINGS, setPublishPlace, usePublishPlace } from "./place";

const usePuck = createUsePuck();
type GetPuck = ReturnType<typeof useGetPuck>;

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
    setPublishPlace({ fixOrigin: { key: check.key, id: PAGE_SETTINGS } });
    setPanelMode("page");
    // The page's own description field (Puck may draw a hidden copy for small screens: take the one on screen).
    focusWhenDrawn(() => visible('textarea[name="description"], input[name="description"]'));
    announce("Page settings are open beside the page. Write the summary for search; Back to Publish is at the top.");
    return;
  }
  setPublishPlace({ fixOrigin: { key: check.key, id: fix.id } });
  // Its settings are in the sidebar, which Full-size preview hides.
  setStudioFull(false);
  getPuck().dispatch({ type: "setUi", ui: { leftSideBarVisible: true }, recordHistory: false });
  select(getPuck, fix.id);
  // The keyboard goes to the field to fill in when it is drawn (a list item's field may be folded away: then the
  // settings' heading keeps it, which names the block).
  if (fix.field) focusWhenDrawn(() => {
    const box = document.querySelector<HTMLElement>(".af-section-settings");
    return box ? fieldIn(box, fix.field!, fix.list) : null;
  });
  announce(`${check.title}. ${check.detail.split(".")[0]}. Its settings are open; Back to Publish is at the top.`);
}

/** At the top of a block's or the page's settings after a Fix: back to the check it came from. */
export function BackToPublish({ id }: { id: string | null }) {
  const { fixOrigin } = usePublishPlace();
  if (!fixOrigin || fixOrigin.id !== id) return null;
  return (
    <button type="button" className="af-panel-link pb-back" onClick={() => openPublish(fixOrigin.key)}>
      <FrameIcon name="back" size={14} />
      Back to Publish
    </button>
  );
}

export interface PublishPage {
  path: string;
  /** The site's default summary for search (F094), which fills in for a page with none. */
  siteDescription?: string;
}

/** In the page editor's top bar: draws the checks inside the open Publish panel. */
export function PublishThisPage({ path, siteDescription }: PublishPage) {
  const { open, slot } = usePublishPlace();
  const getPuck = useGetPuck();
  const puck = useRef(getPuck);
  puck.current = getPuck;
  useEffect(() => {
    const page = {
      path,
      // On top of the page as it is here, so changes you're in the middle of stay. One Undo step.
      apply: (edits: Parameters<typeof applyEdits>[1]) => {
        const next = toPuckData(applyEdits(fromPuckData(path, puck.current().appState.data), edits));
        timeline.namePage("changes a client sent", "Added what a client sent");
        puck.current().dispatch({ type: "setData", data: { ...next, zones: next.zones ?? {} }, recordHistory: true });
      },
    };
    setPublishPlace({ page });
    return () => setPublishPlace({ page: null, fixOrigin: null });
  }, [path]);
  return open && slot ? createPortal(<PageChecks siteDescription={siteDescription} />, slot) : null;
}

export function PageChecks({ siteDescription = "" }: { siteDescription?: string }) {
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
  const todo = checks.filter((c) => !c.ok);
  const passed = checks.filter((c) => c.ok);
  const box = useRef<HTMLElement>(null);
  const { focus } = usePublishPlace();

  // Back from a Fix: on its Fix again while it still fails; on the summary line once it passes, which says what is left.
  useLayoutEffect(() => {
    if (!focus || focus === "heading") return;
    afterPaint(() => {
      const target = box.current?.querySelector<HTMLElement>(`[data-check="${CSS.escape(focus)}"] .pb-fix`) ?? box.current?.querySelector<HTMLElement>(".pb-summary");
      target?.focus();
      target?.scrollIntoView({ block: "nearest" });
    });
  }, [focus]);

  const row = (c: Check) => (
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
        <button
          type="button"
          className="pb-fix"
          aria-label={c.fixLabel}
          onClick={() => {
            closePublish();
            if (c.fix!.kind === "everyPage") everyPage.change(c.fix!.item);
            else runFix(getPuck, c);
          }}
        >
          Fix
        </button>
      ) : null}
    </li>
  );

  return (
    <section className="pb-checks" aria-labelledby="pb-checks-h" ref={box}>
      <h3 id="pb-checks-h" className="pb-sub">
        This page
      </h3>
      <p className={todo.length ? "pb-summary is-todo" : "pb-summary is-ready"} tabIndex={-1}>
        {todo.length ? `${plural(todo.length, "thing")} to fix before publishing.` : "This page is ready to publish."}
      </p>
      {todo.length ? <ul className="pb-list">{todo.map(row)}</ul> : null}
      {passed.length ? (
        <details className="pb-passed">
          <summary>{passed.length === 1 ? "1 check passes" : `${passed.length} checks pass`}</summary>
          <ul className="pb-list">{passed.map(row)}</ul>
        </details>
      ) : null}
    </section>
  );
}
