/**
 * F112 (part A): one gallery to add a section from, as drawn for Sidebar studio.
 * - Opened from "Add section" at the top of This page, the "+" spots on the canvas and the Layouts button.
 * - Layouts, Mine (your saved layouts) and Linked as tabs; what kind of section as one radio list beside the
 *   pictures (one Tab stop, arrows move), and a search.
 * - "Put it": after the selected section (the default when one is selected), at the top, or at the bottom.
 * - After Add: one Undo removes it; the sidebar shows the page drawing with the keyboard on the new section's box,
 *   the box outlined on the canvas, and the screen reader hears what was added and where.
 * The cards, the saving and the insert planning are the F098 gallery's own (layouts/), not rebuilt.
 */
import { layoutCategories, sectionLayouts, type LayoutCategory } from "@crust/blocks";
import { createUsePuck, useGetPuck, type ComponentData, type Config, type Data } from "@puckeditor/core";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { announce, focusBlock, select } from "../keyboard/KeyboardEditing";
import { useInSectionEditor, useLinkedSections } from "../linked/store";
import { clearReturn, returnToBox } from "../page-drawing/return";
import { RadioGroup } from "../sections/controls";
import { SiteStyleContext } from "../sections/site-style";
import { DesignKindContext } from "../designs/context";
import { ItemGrid, SavePage } from "../layouts/LayoutGallery";
import { describeInsertion, filterLayouts, planLayoutInsert, registerGalleryOpener, type LayoutItem, type LayoutKind } from "../layouts/library";
import { useMyLayouts } from "../layouts/mine";
import { landedWords, placeIndex, placeOptions, startPlacement, type Place, type Placement } from "./place";
import "./add-gallery.css";

const usePuck = createUsePuck();

type Tab = "layouts" | "mine" | "linked";
/** The kind filter: every section, one topic, or whole pages (starting designs in a design). */
type Show = "All" | LayoutCategory | "page";
/** Mine's own filter: what you saved. */
type MineShow = "all" | "section" | "page";

const countIn = (c: LayoutCategory) => sectionLayouts.filter((l) => l.category === c).length;

/** The keyboard on the new section's box in the page drawing; the canvas when the drawing isn't there. */
function focusNewSection(getPuck: ReturnType<typeof useGetPuck>, id: string) {
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const row = document.querySelector<HTMLElement>(`.pd-tree [data-key="${CSS.escape(id)}"]`);
      if (row) {
        // Its focus handler makes it the drawing's current box and outlines it on the canvas, scrolled into view.
        row.focus();
        return;
      }
      // No drawing on screen (a page design without one, a test): select it on the canvas instead (F098).
      clearReturn();
      select(getPuck, id);
      focusBlock(id);
    }),
  );
}

/** Puts the chosen layout on the page as one undoable step, then shows and says where it landed. */
export function addToPage(getPuck: ReturnType<typeof useGetPuck>, item: LayoutItem, index: number, tokens?: Parameters<typeof planLayoutInsert>[3]): boolean {
  const puck = getPuck();
  const before = (puck.appState.data as Data).content as ComponentData[];
  const plan = planLayoutInsert(puck.appState.data as Data, item, index, tokens);
  if (!plan) return false;
  puck.dispatch({ type: "setData", data: plan.data, recordHistory: true });
  // The drawing comes back (settings close, This page shows) with the keyboard on the new box.
  returnToBox(plan.firstId);
  puck.dispatch({ type: "setUi", ui: { itemSelector: null, plugin: { current: "this-page" }, leftSideBarVisible: true } });
  focusNewSection(getPuck, plan.firstId);
  const where = item.kind === "design" ? "" : landedWords(puck.config as Config, before, plan.index);
  announce(`${plan.announcement}${where ? ` It is ${where}.` : ""} Enter opens its settings.`);
  return true;
}

export function AddGallery() {
  const getPuck = useGetPuck();
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement>({ place: "bottom", anchor: null });
  const [tab, setTab] = useState<Tab>("layouts");
  const [show, setShow] = useState<Show>("All");
  const [mineShow, setMineShow] = useState<MineShow>("all");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<LayoutItem | null>(null);

  // "The selected section": the one selected on the page, else the last box visited in the page drawing (choosing
  // a box opens its settings, and Escape comes back to the drawing, so the drawing never shows a selection itself).
  const selectedId = usePuck((s) => (s.selectedItem?.props?.id as string | undefined) ?? null);
  const visited = useRef<string | null>(null);
  useEffect(() => {
    if (selectedId) visited.current = selectedId;
  }, [selectedId]);
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const row = e.target instanceof Element ? e.target.closest(".pd-tree [data-key]") : null;
      // A column's box is "<block id>:<slot>"; its section is the block's.
      if (row) visited.current = (row.getAttribute("data-key") ?? "").split(":")[0] || null;
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, []);

  useEffect(
    () =>
      registerGalleryOpener((at) => {
        const puck = getPuck();
        const content = (puck.appState.data as Data).content as ComponentData[];
        const selected = (puck.selectedItem?.props.id as string | undefined) ?? visited.current;
        setPlacement(startPlacement(content, at, selected));
        setQuery("");
        setPicked(null);
        setOpen(true);
        const el = dialog.current;
        if (el && !el.open) el.showModal();
        // Straight to the search box: type "pricing" and Tab on to the pictures.
        requestAnimationFrame(() => search.current?.focus());
      }),
    [getPuck],
  );

  const mine = useMyLayouts();
  const linked = useLinkedSections();
  // A linked section can't hold another one, so its own editor doesn't offer them.
  const linkedOn = !useInSectionEditor();
  // F082: in a post, blog or "Page not found" design, whole pages are its starting designs.
  const design = useContext(DesignKindContext);
  const siteStyle = useContext(SiteStyleContext);
  const activeTab: Tab = tab === "linked" && !linkedOn ? "layouts" : tab;
  const kind: LayoutKind = activeTab === "mine" ? "mine" : activeTab === "linked" ? "linked" : show === "page" ? "page" : "section";
  const category: LayoutCategory | "All" = show === "page" ? "All" : show;
  const items = useMemo(() => {
    const all = filterLayouts(kind, category, query, mine.layouts ?? [], linked.sections ?? [], design);
    if (kind !== "mine" || mineShow === "all") return all;
    return all.filter((i) => i.kind === "mine" && (i.layout.kind === "page") === (mineShow === "page"));
  }, [kind, category, query, mine.layouts, linked.sections, design, mineShow]);
  const pagesCount = useMemo(() => filterLayouts("page", "All", "", [], [], design).length, [design]);
  const mineCount = mine.layouts?.filter((l) => l.kind !== "element").length ?? 0;
  const linkedCount = linked.sections?.length ?? 0;

  const content = open ? ((getPuck().appState.data as Data).content as ComponentData[]) : [];
  const cfg = open ? (getPuck().config as Config) : undefined;
  const index = placeIndex(content, placement);
  const replaces = picked?.kind === "design" || (kind === "page" && !!design);
  const where = !open || !cfg ? "" : replaces ? "A starting design replaces the whole design. Undo brings it back." : describeInsertion(cfg, content, index);

  const close = () => dialog.current?.close();
  const choose = (next: () => void) => {
    next();
    setPicked(null);
  };
  const add = () => {
    if (!picked) return;
    close();
    addToPage(getPuck, picked, index, siteStyle?.tokens);
  };

  const noun = kind === "page" ? (design ? "starting design" : "page layout") : kind === "linked" ? "linked section" : kind === "mine" ? "layout" : "section";
  const addWords = !picked ? "Add section" : picked.kind === "design" ? "Use this design" : picked.kind === "page" || (picked.kind === "mine" && picked.layout.kind === "page") ? "Add these sections" : "Add section";

  const showOptions = [
    { value: "All" as Show, label: `All sections (${sectionLayouts.length})` },
    ...layoutCategories.map((c) => ({ value: c as Show, label: `${c} (${countIn(c)})` })),
    { value: "page" as Show, label: `${design ? "Starting designs" : "Whole pages"} (${pagesCount})` },
  ];

  let body: React.ReactNode;
  if (kind === "linked" && linked.loadError) {
    body = (
      <div className="lg-empty" role="alert">
        <p>{linked.loadError}</p>
        <button type="button" className="lg-close" onClick={linked.reload}>
          Try again
        </button>
      </div>
    );
  } else if (kind === "linked" && linked.sections === null) body = <p className="lg-empty">Loading your linked sections…</p>;
  else if (kind === "linked" && linkedCount === 0) {
    body = (
      <div className="lg-empty">
        <p>
          <strong>No linked sections yet.</strong> Select a section on the page and choose <strong>Make linked</strong> on its toolbar. Then
          add it to other pages from here.
        </p>
      </div>
    );
  } else if (kind === "mine" && mine.loadError) {
    body = (
      <div className="lg-empty" role="alert">
        <p>{mine.loadError}</p>
        <button type="button" className="lg-close" onClick={mine.reload}>
          Try again
        </button>
      </div>
    );
  } else if (kind === "mine" && mine.layouts === null) body = <p className="lg-empty">Loading your layouts…</p>;
  else if (kind === "mine" && mineCount === 0) {
    body = (
      <div className="lg-empty">
        <p>
          <strong>Nothing saved yet.</strong> Select a section on the page and choose <strong>Save as layout</strong> on its toolbar, or save
          this whole page above.
        </p>
      </div>
    );
  } else if (items.length) body = <ItemGrid items={items} kind={kind === "mine" && mineShow === "section" ? "section" : kind} onPick={setPicked} picked={picked} />;
  else {
    body = (
      <div className="lg-empty">
        <p>
          No {kind === "mine" ? "saved layouts" : "layouts"} match {query ? `“${query}”` : "this filter"}
          {kind === "section" && category !== "All" ? ` in ${category}` : ""}.
        </p>
        <button
          type="button"
          className="lg-close"
          onClick={() => {
            setQuery("");
            setShow("All");
            setMineShow("all");
            search.current?.focus();
          }}
        >
          Show all
        </button>
      </div>
    );
  }

  const options = cfg ? placeOptions(cfg, content, placement.anchor) : [];

  return (
    <dialog ref={dialog} className="ag-dialog" aria-labelledby="ag-title" aria-describedby="ag-where" onClose={() => setOpen(false)}>
      {open ? (
        <div className={activeTab === "linked" ? "ag-box is-linked" : "ag-box"}>
          <header className="ag-head">
            <div className="ag-head-text">
              <h2 id="ag-title">Add a section</h2>
              <p id="ag-where" className="ag-where">
                {where}
              </p>
            </div>
            <RadioGroup<Tab>
              label="Where to choose from"
              className="lg-kind ag-tabs"
              optionClass="lg-kind-option"
              value={activeTab}
              onChange={(v) => choose(() => setTab(v))}
              options={[
                { value: "layouts", label: "Layouts" },
                { value: "mine", label: mineCount ? `Mine (${mineCount})` : "Mine" },
                ...(linkedOn ? [{ value: "linked" as const, label: linkedCount ? `Linked (${linkedCount})` : "Linked" }] : []),
              ]}
            />
            <label className="ag-search">
              <span className="af-sr">Search layouts</span>
              <input ref={search} type="search" value={query} placeholder="Search: pricing, team, questions…" onChange={(e) => setQuery(e.target.value)} />
            </label>
            <button type="button" className="lg-close" onClick={close}>
              Close
            </button>
          </header>
          {activeTab === "linked" ? null : (
            <section className="ag-side" aria-labelledby="ag-side-title">
              <h3 id="ag-side-title" className="ag-side-title">
                {activeTab === "mine" ? "What you saved" : "Kind"}
              </h3>
              {activeTab === "mine" ? (
                <RadioGroup<MineShow>
                  label="What you saved"
                  className="ag-filter"
                  optionClass="ag-filter-option"
                  value={mineShow}
                  onChange={(v) => choose(() => setMineShow(v))}
                  options={[
                    { value: "all", label: "Everything" },
                    { value: "section", label: "Sections" },
                    { value: "page", label: "Whole pages" },
                  ]}
                />
              ) : (
                <RadioGroup<Show> label="Kind of section" className="ag-filter" optionClass="ag-filter-option" value={show} onChange={(v) => choose(() => setShow(v))} options={showOptions} />
              )}
            </section>
          )}
          <section className="ag-main" aria-label={activeTab === "mine" ? "Your saved layouts" : activeTab === "linked" ? "Linked sections" : "Layouts"}>
            {activeTab === "mine" ? (
              <p className="lg-side-note">
                Sections and pages you saved, kept in {mine.where}. They're copies: renaming or deleting one never changes your pages.
              </p>
            ) : activeTab === "linked" ? (
              <p className="lg-side-note">
                Sections shown on many pages, kept in {linked.where}. Adding one adds a link: edit it once and every page that shows it changes.
              </p>
            ) : kind === "page" ? (
              <p className="lg-side-note">
                {design
                  ? "Each one is a whole design to start from, in your site's colours and fonts. Change anything after."
                  : "A whole page adds all its sections at once. Change or remove any of them after."}
              </p>
            ) : null}
            {kind === "mine" ? <SavePage onSaved={() => setQuery("")} /> : null}
            <p className="lg-count" role="status">
              {items.length ? `${items.length} ${noun}${items.length === 1 ? "" : "s"}${kind === "section" && category !== "All" ? ` in ${category}` : ""}` : ""}
            </p>
            {body}
          </section>
          <footer className="ag-foot">
            {replaces ? (
              <p className="ag-foot-note">It replaces the whole design. Undo brings it back.</p>
            ) : content.length === 0 ? (
              <p className="ag-foot-note">It goes on this empty page.</p>
            ) : (
              <div className="ag-place">
                <span className="ag-place-label" aria-hidden="true">
                  Put it
                </span>
                <RadioGroup<Place>
                  label="Put it"
                  className="ag-place-options"
                  optionClass="ag-place-option"
                  value={placement.place}
                  onChange={(place) => setPlacement((p) => ({ ...p, place }))}
                  options={options.map((o) => ({
                    value: o.value,
                    label: o.label,
                    content: (
                      <>
                        <span className="ag-dot" aria-hidden="true" />
                        {o.label}
                      </>
                    ),
                  }))}
                />
              </div>
            )}
            <p className="ag-foot-pick" role="status">
              {picked ? `Chosen: ${picked.layout.name}` : "Choose a layout above."}
            </p>
            <button type="button" className="ag-add" disabled={!picked} onClick={add}>
              {addWords}
            </button>
          </footer>
        </div>
      ) : null}
    </dialog>
  );
}

