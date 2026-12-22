/**
 * F087 Page first (take A of design/f087-page-first-v1.html): the page
 * fills the canvas at fit width, and the right panel follows what you
 * pick. With nothing picked there's no panel, unless you asked for the
 * page's settings or a new site's "Next steps" list is open.
 */
import { isStarterDescription } from "../desktop/desktop";
import { findPlaceholders, type Placeholder } from "@crust/blocks";
import { createUsePuck, useGetPuck, type Config } from "@puckeditor/core";
import { createContext, useContext, useEffect, useId, useMemo, useRef, type ReactNode } from "react";
import { FrameIcon } from "../app-frame/icons";
import { useEveryPage } from "../placeholders/every-page";
import { focusBlock, select } from "../keyboard/KeyboardEditing";
import { placeFromHash } from "../app-frame/SiteNav";
import {
  fitWidth,
  isDesktopWidth,
  panelMode,
  setPanelMode,
  setStepDone,
  showNextSteps,
  skipNextSteps,
  startNextSteps,
  takeArrival,
  useNextSteps,
  usePanelMode,
  type StepId,
} from "./store";

const usePuck = createUsePuck();

export interface PageFirstInfo {
  /** Which site's Next steps list (kept per site). */
  site: string;
  /** "Page settings" or "Post settings". */
  settingsLabel: string;
  /** F136: the Home page is open; the checklist's words and photos are about that page. */
  home?: boolean;
}

export const PageFirstContext = createContext<PageFirstInfo>({ site: "", settingsLabel: "Page settings" });

/** The right panel's heading with nothing selected says whose settings these are. */
export function withSettingsLabel<C extends Config>(config: C, label: string): C {
  return { ...config, root: { ...config.root, label } } as C;
}

/** Puck's canvas frame (its content box is the room the page has). */
function canvasFrame(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[class*="_PuckCanvas-inner_"]');
}

function contentWidth(el: HTMLElement): number {
  const s = getComputedStyle(el);
  return el.clientWidth - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0);
}

/**
 * Inside Puck; renders nothing. Keeps Desktop at fit width, shows the
 * right panel while something is selected (or asked for), and opens a new
 * site's Next steps.
 */
export function PageFirstWatcher() {
  const { site } = useContext(PageFirstContext);
  const selected = usePuck((s) => s.appState.ui.itemSelector);
  const width = usePuck((s) => s.appState.ui.viewports.current.width);
  const getPuck = useGetPuck();
  const mode = usePanelMode();

  // A new site opens with its Next steps; otherwise nothing is open.
  useEffect(() => {
    // F091: "Page settings" in the Pages panel opens a page with its settings showing.
    setPanelMode(/[?&]settings=1\b/.test(location.hash) ? "page" : site && startNextSteps(site).show ? "next" : null);
    return () => setPanelMode(null);
  }, [site]);

  // Layout, Styles and Settings open the editor on their place. On a phone Puck closes the panel as it starts, right
  // after this effect, so the panel opens again once that is done.
  useEffect(() => {
    if (!placeFromHash(location.hash) || window.matchMedia?.("(min-width: 638px)").matches) return;
    const timer = setTimeout(() => getPuck().dispatch({ type: "setUi", ui: { leftSideBarVisible: true }, recordHistory: false }), 0);
    return () => clearTimeout(timer);
  }, [getPuck]);

  // Picking something shows its settings; page settings make way for it.
  useEffect(() => {
    if (selected && panelMode() === "page") setPanelMode(null);
  }, [selected]);

  useEffect(() => {
    // F099: a picked section's settings show in the left panel; the right one is for the page's settings and Next steps.
    const want = mode !== null;
    const puck = getPuck();
    if (puck.appState.ui.rightSideBarVisible !== want) puck.dispatch({ type: "setUi", ui: { rightSideBarVisible: want }, recordHistory: false });
  }, [selected, mode, getPuck]);

  // Picking a section brings its settings up in the left panel, whichever place was open.
  useEffect(() => {
    if (!selected) return;
    const puck = getPuck();
    if (puck.appState.ui.plugin.current !== "this-page" || !puck.appState.ui.leftSideBarVisible)
      puck.dispatch({ type: "setUi", ui: { plugin: { current: "this-page" }, leftSideBarVisible: true }, recordHistory: false });
  }, [selected, getPuck]);

  // Fit width: on Desktop the page is as wide as the canvas (at least a desktop), so it shows at 100%.
  useEffect(() => {
    if (!isDesktopWidth(width)) return;
    const frame = canvasFrame();
    if (!frame) return;
    const fit = () => {
      const puck = getPuck();
      const { viewports } = puck.appState.ui;
      if (!isDesktopWidth(viewports.current.width)) return;
      const w = fitWidth(contentWidth(frame));
      if (w === viewports.current.width) return;
      puck.dispatch({ type: "setUi", ui: { viewports: { ...viewports, current: { ...viewports.current, width: w } } }, recordHistory: false });
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [width, getPuck]);

  return null;
}

/** Beside the page switcher: the page's title, description and search settings, in the right panel. */
export function SettingsButton() {
  const { settingsLabel } = useContext(PageFirstContext);
  const mode = usePanelMode();
  const selected = usePuck((s) => s.appState.ui.itemSelector);
  const getPuck = useGetPuck();
  const on = mode === "page" && !selected;
  return (
    <button
      type="button"
      className="af-icon-button"
      aria-pressed={on}
      aria-label={settingsLabel}
      title={settingsLabel}
      onClick={() => {
        if (on) return setPanelMode(null);
        getPuck().dispatch({ type: "setUi", ui: { itemSelector: null }, recordHistory: false });
        setPanelMode("page");
      }}
    >
      <FrameIcon name="sliders" />
    </button>
  );
}

/** The top bar's panel button: with nothing selected it opens or closes the page's settings. */
export function usePanelToggle(): { shown: boolean; toggle: () => void } {
  const shown = usePuck((s) => s.appState.ui.rightSideBarVisible);
  const selected = usePuck((s) => s.appState.ui.itemSelector);
  const getPuck = useGetPuck();
  return {
    shown,
    toggle: () => {
      if (!selected) return setPanelMode(shown ? null : "page");
      getPuck().dispatch({ type: "setUi", ui: { rightSideBarVisible: !shown }, recordHistory: false });
    },
  };
}

/** Help panel: brings Next steps back after Skip. */
export function NextStepsLink() {
  const { site } = useContext(PageFirstContext);
  const getPuck = useGetPuck();
  return (
    <button
      type="button"
      className="af-panel-link"
      onClick={() => {
        showNextSteps(site);
        getPuck().dispatch({ type: "setUi", ui: { itemSelector: null }, recordHistory: false });
        setPanelMode("next");
      }}
    >
      Next steps for a new site
    </button>
  );
}

interface Step {
  id: StepId;
  label: string;
  hint: string;
  action?: { label: string; run: () => void };
}

/**
 * F136: what is left of the template on the page, as the checklist's three
 * steps: the headline (the first heading), the photos, and everything else.
 */
export function leftToReplace(content: unknown): Record<"headline" | "photos" | "details", { count: number; first: Placeholder | null }> {
  const left = { headline: { count: 0, first: null }, photos: { count: 0, first: null }, details: { count: 0, first: null } } as ReturnType<typeof leftToReplace>;
  const headline = firstHeading(content);
  for (const p of findPlaceholders(content))
    for (const f of p.fields) {
      const step = left[f.kind === "photo" || f.field === "images" ? "photos" : p.id === headline && f.field === "text" ? "headline" : "details"];
      step.count++;
      step.first ??= p;
    }
  return left;
}

/** The id of the page's main heading. */
function firstHeading(v: unknown): string | null {
  if (Array.isArray(v)) {
    for (const x of v) {
      const id = firstHeading(x);
      if (id) return id;
    }
    return null;
  }
  const b = v as { type?: unknown; props?: Record<string, unknown> } | null;
  if (!b || typeof b !== "object" || !b.props) return null;
  if (b.type === "Heading" && b.props.level === "h1") return String(b.props.id);
  return firstHeading(Object.values(b.props).filter(Array.isArray));
}

function NextSteps() {
  const { site, settingsLabel, home = true } = useContext(PageFirstContext);
  const state = useNextSteps(site);
  const content = usePuck((s) => s.appState.data.content);
  const description = usePuck((s) => (s.appState.data.root?.props as { description?: string } | undefined)?.description);
  const width = usePuck((s) => s.appState.ui.viewports.current.width);
  const getPuck = useGetPuck();
  const id = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // F136: from the guided start, focus lands on this list (Puck keeps a second, hidden copy of its panel).
  useEffect(() => {
    const timer = setTimeout(() => {
      const heading = headingRef.current;
      if (heading && (heading.checkVisibility?.() ?? true) && takeArrival()) heading.focus();
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Counted like the "To replace" list: words and photos still to change.
  const left = useMemo(() => leftToReplace(content), [content]);
  // F137: details in the header, top bar and footer are on every page, this one too.
  const every = useEveryPage();
  // Steps tick themselves when the work is visibly done.
  const clear = (["headline", "photos", "details"] as const).filter((k) => left[k].count === 0 && (k !== "details" || every.count === 0)).join();
  useEffect(() => {
    if (home) for (const k of clear.split(",").filter(Boolean)) setStepDone(site, k as StepId, true);
  }, [clear, home, site]);
  useEffect(() => {
    if (description?.trim() && !isStarterDescription(description)) setStepDone(site, "page", true);
  }, [description, site]);
  useEffect(() => {
    if (width === 375) setStepDone(site, "phone", true);
  }, [width, site]);

  const remaining = (k: keyof typeof left, what: string) => (!home ? `${what} This is about your Home page.` : left[k].count ? `${what} ${left[k].count} left on this page.` : what);
  const show = (k: keyof typeof left, label: string): Step["action"] => {
    const first = left[k].first;
    if (!home || !first) return undefined;
    return {
      label,
      run: () => {
        select(getPuck, first.id);
        focusBlock(first.id);
      },
    };
  };
  const steps: Step[] = [
    { id: "headline", label: "Change the headline", hint: "The first words visitors read. Click them on the page and type.", action: show("headline", "Show the headline") },
    { id: "photos", label: "Swap the photos", hint: remaining("photos", "Pick a photo on the page, then choose your own."), action: show("photos", "Show the next photo") },
    {
      id: "details",
      label: "Check the details",
      hint: `${remaining("details", "Names, prices, times and other sample words.")}${every.count ? ` ${every.count} on every page, in the header or footer.` : ""}`,
      action: every.items[0] ? { label: "Change the next one", run: () => every.change(every.items[0]!) } : show("details", "Show the next one"),
    },
    {
      id: "page",
      label: "Describe the page for search",
      hint: "A sentence people see under the page's name in search results.",
      action: { label: settingsLabel, run: () => setPanelMode("page") },
    },
    {
      id: "phone",
      label: "See it on a phone",
      hint: "Most visitors will.",
      action: {
        label: "Switch to phone width",
        run: () => {
          const puck = getPuck();
          const { viewports } = puck.appState.ui;
          puck.dispatch({ type: "setUi", ui: { viewports: { ...viewports, current: { width: 375, height: "auto" } } }, recordHistory: false });
        },
      },
    },
    { id: "publish", label: "Publish when you're ready", hint: "Publish is at the top right. Visitors see nothing until then." },
  ];
  const doneCount = steps.filter((s) => state.done.includes(s.id)).length;

  return (
    <section className="pf-next" aria-labelledby={`${id}-h`}>
      <div className="pf-next-head">
        <h2 id={`${id}-h`} ref={headingRef} tabIndex={-1} className="pf-next-title">
          Next steps
        </h2>
        <button
          type="button"
          className="af-button pf-skip"
          onClick={() => {
            skipNextSteps(site);
            setPanelMode(null);
          }}
        >
          Skip
        </button>
      </div>
      <p className="pf-next-count" aria-live="polite">
        {doneCount === steps.length ? "All done. Skip closes this list." : `${doneCount + 1} of ${steps.length + 1} done`}
      </p>
      <ul className="pf-steps">
        {/* F136: the guided start is the first thing done, so nobody starts at nothing. */}
        <li className="pf-step" data-done>
          <span className="pf-made" aria-hidden="true">
            ✓
          </span>
          <div>
            <span className="pf-step-made">
              <span className="pg-sr">Done: </span>Make your site
            </span>
          </div>
        </li>
        {steps.map((s) => {
          const done = state.done.includes(s.id);
          return (
            <li key={s.id} className="pf-step" data-done={done || undefined}>
              <input id={`${id}-${s.id}`} type="checkbox" checked={done} onChange={(e) => setStepDone(site, s.id, e.target.checked)} />
              <div>
                <label htmlFor={`${id}-${s.id}`}>{s.label}</label>
                <p className="pf-step-hint">{s.hint}</p>
                {s.action && !done ? (
                  <button type="button" className="af-panel-link pf-step-action" onClick={s.action.run}>
                    {s.action.label}
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="pf-step-hint">You can bring this list back from Help.</p>
    </section>
  );
}

/** True around the picked section's settings in the left panel (F099). */
export const InLeftPanel = createContext(false);

/**
 * overrides.fields: Next steps fill the right panel while that list is open.
 * F136: also with something picked, whose settings are in the left panel, so
 * the list stays in view while you work through it.
 */
export function SettingsPanel({ children }: { children: ReactNode }) {
  const mode = usePanelMode();
  const inLeft = useContext(InLeftPanel);
  if (!inLeft && mode === "next") return <NextSteps />;
  return <>{children}</>;
}
