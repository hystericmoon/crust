/**
 * The list on the Pages screen (F091, redrawn in F148 as on https://claude.ai/artifact/QacXLBECMEUHf8jd9hA33e):
 * Home, then "In your site's menu" in menu order, then "Not in the menu". Each row: a small picture of the page, its
 * name and address, a label only when something is out of the ordinary, Move up and Move down (menu pages; a row can
 * be dragged too), Edit, and a menu with settings, address, duplicate and delete.
 */
import { placeholderSummary, type MenuLink } from "@crust/blocks";
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import type { DeletedPage } from "../api-client";
import { FrameIcon } from "../app-frame/icons";
import { designScreenHref } from "../app-frame/SiteNav";
import { DeleteDialog, focusAfterDialog, RenameDialog, type LinkingPage, type PageAction } from "../pages/PageActions";
import { exceptionOf, FIND_FROM, matchesQuery } from "../pages/list-view";
import type { PageRow } from "../pages/store";
import { PageThumb } from "../thumbs/Thumb";
import { breakablePath, editHref, relinkedNote, settingsHref } from "./format";
import { addPage, atKey, groupPages, moveBefore, moveStep, otherLinks, positionOf, sameAt, takeOut, type MenuEntry, type MenuPath } from "./model";
import { RecentlyDeleted } from "./RecentlyDeleted";

export interface PagesPanelProps {
  /** The screen's heading: focus goes there after a page is changed or gone. */
  headingRef?: RefObject<HTMLElement | null>;
  /** null while loading. */
  rows: PageRow[] | null;
  /** The header menu; the pages it links to are "In the menu". */
  menu: MenuLink[];
  /** Saves a changed menu. Without it the panel only shows the groups. */
  onMenuChange?: (menu: MenuLink[]) => void | Promise<string | null | void>;
  sourceNote?: string;
  loadError?: string;
  onRetry?: () => void;
  githubOn?: boolean;
  liveKnown?: boolean;
  onRename?: (row: PageRow, to: string) => Promise<string | null | { relinked: LinkingPage[] }>;
  onDelete?: (row: PageRow) => PageAction;
  findLinks?: (row: PageRow) => Promise<LinkingPage[] | null>;
  onSaveDraft?: (row: PageRow) => PageAction;
  onDuplicate?: (row: PageRow) => PageAction;
  deleted?: DeletedPage[] | null;
  onRestore?: (page: DeletedPage) => Promise<string | null | { redirectNote: string }>;
}

type Drag = { kind: "in"; at: MenuPath } | { kind: "out"; row: PageRow };

export function PagesPanel({
  headingRef,
  rows,
  menu,
  onMenuChange,
  sourceNote,
  loadError,
  onRetry,
  githubOn = false,
  liveKnown = false,
  onRename,
  onDelete,
  findLinks,
  onSaveDraft,
  onDuplicate,
  deleted,
  onRestore,
}: PagesPanelProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [done, setDone] = useState("");
  const [failure, setFailure] = useState("");
  const [moved, setMoved] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ kind: "rename" | "delete"; row: PageRow } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const focusMove = useRef<{ path: string; by: -1 | 1 } | null>(null);

  const find = (attr: string, value: string) =>
    Array.from(rootRef.current?.querySelectorAll<HTMLElement>(`[${attr}]`) ?? []).find((el) => el.getAttribute(attr) === value) ?? null;

  // Let the confirmation go after a while; screen readers have already heard it.
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(""), 10_000);
    return () => clearTimeout(t);
  }, [done]);

  // A menu closes on a click elsewhere.
  useEffect(() => {
    if (open === null) return;
    const away = (e: MouseEvent) => {
      if (!(e.target instanceof Node) || !find("data-item", open)?.contains(e.target)) setOpen(null);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  // After a move, the button that was pressed keeps focus, wherever its row went.
  useEffect(() => {
    if (!focusMove.current) return;
    const { path, by } = focusMove.current;
    focusMove.current = null;
    find("data-move", `${by} ${path}`)?.focus();
  });

  const all = rows ?? [];
  // Home has a group of its own, so the other pages move past it, as they do past links that are not pages.
  const isListed = (href: string) => href !== "/" && all.some((r) => r.path === href);
  const listed = (m: MenuLink[], from = all) => groupPages(from.filter((r) => r.path !== "/"), m);
  const full = listed(menu);
  const homeInMenu = groupPages(all, menu).inMenu.find((e) => e.row.path === "/");
  const showTools = all.length >= FIND_FROM;
  const shown = showTools && query.trim() ? all.filter((r) => matchesQuery(r, query)) : all;
  const finding = showTools && !!query.trim();
  const groups = listed(menu, shown);
  const home = shown.find((r) => r.path === "/");
  const elsewhere = otherLinks(menu, all.map((r) => r.path));
  const canMenu = !!onMenuChange;
  // While finding, a move would jump over pages that are not shown.
  const canMove = canMenu && !finding;
  const canChange = (row: PageRow) => row.path !== "/" && (githubOn || !row.inRepo) && !!onRename && !!onDelete;
  const canSave = (row: PageRow) => githubOn && row.localChanges && !!onSaveDraft;

  // A menu change shows at once; if saving it to the site fails, say so and offer "Try again" for that change.
  const [menuFailure, setMenuFailure] = useState<{ message: string; menu: MenuLink[] } | null>(null);
  const saveMenu = async (next: MenuLink[]) => {
    setMenuFailure(null);
    const failed = await onMenuChange!(next);
    if (typeof failed === "string") setMenuFailure({ message: failed, menu: next });
  };
  const commit = (next: MenuLink[] | null, said: string, used?: { path: string; by: -1 | 1 }) => {
    if (!next) return false;
    void saveMenu(next);
    setMoved(said);
    if (used) focusMove.current = used;
    return true;
  };
  const placeSaid = (menuNext: MenuLink[], row: PageRow) => {
    const g = listed(menuNext).inMenu;
    return `Position ${positionOf(g, g.find((x) => x.row.path === row.path)?.at ?? [0])} of ${g.length} in the list.`;
  };

  const step = (entry: MenuEntry, by: -1 | 1) => {
    const next = moveStep(menu, entry.at, by, isListed);
    if (!next) {
      setMoved(`${entry.row.title} is already ${by < 0 ? "first" : "last"} in ${entry.under ? `“${entry.under}”` : "the list"}.`);
      return;
    }
    commit(next, `Moved ${entry.row.title} ${by < 0 ? "up" : "down"}. ${placeSaid(next, entry.row)}`, { path: entry.row.path, by });
  };
  const add = (row: PageRow, before: MenuPath | null = null) => {
    const next = addPage(menu, row, before);
    if (!next) {
      setMoved(`The menu is full. Take a page out first to add ${row.title}.`);
      return;
    }
    commit(next, `Added ${row.title} to the menu.${row.path === "/" ? "" : ` ${placeSaid(next, row)}`}`);
    focusAfterDialog(moreRef(row));
  };
  const out = (entry: MenuEntry) => {
    commit(takeOut(menu, entry.at), `Took ${entry.row.title} out of the menu.`);
    focusAfterDialog(moreRef(entry.row));
  };

  // --- drag and drop (the keyboard has Move up, Move down, and Add to menu and Take out of menu in each row's menu) ---
  const startDrag = (d: Drag) => (e: React.DragEvent) => {
    drag.current = d;
    e.dataTransfer?.setData("text/plain", d.kind === "in" ? atKey(d.at) : d.row.path);
    if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
  };
  const endDrag = () => {
    drag.current = null;
    setOver(null);
  };
  const allow = (key: string) => (e: React.DragEvent) => {
    if (!drag.current || !canMove) return;
    e.preventDefault();
    setOver(key);
  };
  const dropOnMenu = (before: MenuPath | null) => (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const d = drag.current;
    endDrag();
    if (!d || !canMove) return;
    if (d.kind === "in") {
      const next = moveBefore(menu, d.at, before);
      const row = full.inMenu.find((x) => sameAt(x.at, d.at))?.row;
      if (next && row) commit(next, `Moved ${row.title}. ${placeSaid(next, row)}`);
    } else add(d.row, before);
  };
  const dropOut = (e: React.DragEvent) => {
    e.preventDefault();
    const d = drag.current;
    endDrag();
    if (!d || !canMove || d.kind !== "in") return;
    const entry = full.inMenu.find((x) => sameAt(x.at, d.at));
    if (entry) out(entry);
  };

  // --- changes that go through the screen's handlers ---
  const after = (action: PageAction, message: string | (() => string)): PageAction =>
    action.then((failed) => {
      if (!failed) {
        setDone(typeof message === "string" ? message : message());
        focusAfterDialog(() => headingRef?.current ?? null);
      }
      return failed;
    });
  const rename = (row: PageRow, to: string) => {
    let relinked: LinkingPage[] = [];
    const action = onRename!(row, to).then((r) => {
      if (r && typeof r === "object") {
        relinked = r.relinked;
        return null;
      }
      return r;
    });
    return after(action, () =>
      (row.inRepo
        ? `Changed the address of “${row.title}” to ${to}. Once you publish, ${row.path} sends visitors there.`
        : `Changed the address of “${row.title}” to ${to}.`) + relinkedNote(relinked),
    );
  };
  const remove = (row: PageRow) =>
    after(onDelete!(row), row.inRepo ? `Deleted “${row.title}”. It leaves the live site the next time you publish.` : `Deleted “${row.title}”.`);
  const run = async (key: string, action: PageAction | undefined) => {
    if (busy || !action) return;
    setBusy(key);
    setFailure("");
    const failed = await action;
    setBusy(null);
    if (failed) setFailure(failed);
  };
  const saveDraft = (row: PageRow) =>
    run(row.path, after(onSaveDraft!(row), `Saved “${row.title}”. Visitors see it after you publish.`));
  const duplicate = (row: PageRow) =>
    run(row.path, after(onDuplicate!(row), `Made a copy of “${row.title}”. It is in “Not in the menu”, only in this browser until you save it.`));

  const moreRef = (row: PageRow) => () => find("data-more", row.path);

  const renderRow = (row: PageRow, entry?: MenuEntry) => {
    const status = exceptionOf(row, githubOn, liveKnown);
    const isHome = row.path === "/";
    const name = row.title || row.path;
    const key = entry && !isHome ? `in-${atKey(entry.at)}` : `out-${row.path}`;
    const menuId = `${id}-m-${row.path}`;
    const isOpen = open === row.path;
    const top = !isHome && entry?.at.length === 1;
    const choose = (fn: () => void) => () => {
      setOpen(null);
      fn();
    };
    const move = (by: -1 | 1): ReactNode => (
      <button
        type="button"
        className="pp-move"
        data-move={`${by} ${row.path}`}
        aria-label={`Move ${name} ${by < 0 ? "up" : "down"} in the menu`}
        // It stays focusable at the end of the list, so the keyboard keeps its place.
        aria-disabled={moveStep(menu, entry!.at, by, isListed) === null || undefined}
        onClick={() => step(entry!, by)}
      >
        <FrameIcon name={by < 0 ? "up" : "down"} size={20} />
      </button>
    );
    return (
      <li
        key={row.path}
        className={`pp-item${over === key ? " is-over" : ""}`}
        data-item={row.path}
        onDragOver={top ? allow(key) : undefined}
        onDragLeave={() => setOver((o) => (o === key ? null : o))}
        onDrop={top ? dropOnMenu(entry!.at) : undefined}
      >
        <div
          className="pp-row"
          draggable={canMove && !isHome && (top || !entry)}
          onDragStart={canMove && !isHome ? startDrag(entry ? { kind: "in", at: entry.at } : { kind: "out", row }) : undefined}
          onDragEnd={endDrag}
        >
          <PageThumb row={row} />
          <span className="pp-name">
            <a href={editHref(row.path)} draggable={false}>
              {name}
            </a>
            <small>
              {breakablePath(row.path)}
              {entry?.under ? ` · in the “${entry.under}” dropdown` : ""}
              {isHome && entry ? " · also in your site’s menu" : ""}
            </small>
          </span>
          {row.placeholders || status ? (
            <span className="pp-tags">
              {row.placeholders ? <span className="pp-tag is-sample">{placeholderSummary(row.placeholders)}</span> : null}
              {status ? <span className={`pp-tag is-${status.key}`}>{status.label}</span> : null}
            </span>
          ) : null}
          {entry && !isHome && canMove ? (
            <span className="pp-moves">
              {move(-1)}
              {move(1)}
            </span>
          ) : null}
          <a className="st-button pp-edit" href={editHref(row.path)} aria-label={`Edit ${name}`} draggable={false}>
            Edit
          </a>
          <button
            type="button"
            className="pp-more"
            data-more={row.path}
            aria-label={`More for ${name}`}
            aria-expanded={isOpen}
            aria-controls={isOpen ? menuId : undefined}
            onClick={() => setOpen(isOpen ? null : row.path)}
            // The keyboard is still here right after opening, so Escape has to work here too.
            onKeyDown={(e) => {
              if (e.key === "Escape" && isOpen) setOpen(null);
            }}
          >
            <FrameIcon name="more" size={20} />
          </button>
        </div>
        {isOpen ? (
          <ul
            className="pp-menu"
            id={menuId}
            aria-label={`${row.title}`}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                setOpen(null);
                moreRef(row)()?.focus();
              }
            }}
          >
            <li>
              <a href={settingsHref(row.path)}>Page settings</a>
            </li>
            {canMenu ? (
              <li>
                {entry ? (
                  <button type="button" onClick={choose(() => out(entry))}>
                    Take out of menu
                  </button>
                ) : (
                  <button type="button" onClick={choose(() => add(row))}>
                    Add to menu
                  </button>
                )}
              </li>
            ) : null}
            {canChange(row) ? (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(null);
                    setDialog({ kind: "rename", row });
                  }}
                >
                  Change address
                </button>
              </li>
            ) : null}
            {canSave(row) ? (
              <li>
                <button type="button" aria-disabled={busy !== null || undefined} onClick={choose(() => void saveDraft(row))}>
                  {busy === row.path ? "Saving…" : "Save"}
                </button>
              </li>
            ) : null}
            {onDuplicate ? (
              <li>
                <button type="button" aria-disabled={busy !== null || undefined} onClick={choose(() => void duplicate(row))}>
                  Duplicate
                </button>
              </li>
            ) : null}
            {canChange(row) ? (
              <li>
                <button
                  type="button"
                  className="pp-danger"
                  onClick={() => {
                    setOpen(null);
                    setDialog({ kind: "delete", row });
                  }}
                >
                  Delete
                </button>
              </li>
            ) : null}
            {row.path === "/" ? <li className="pp-note">Home always lives at /</li> : null}
          </ul>
        ) : null}
      </li>
    );
  };

  const closeDialog = () => {
    const row = dialog?.row;
    setDialog(null);
    if (row) focusAfterDialog(moreRef(row));
  };

  return (
    <div ref={rootRef} className="pp">
      {sourceNote ? <p className="st-lede pp-lede">{sourceNote}</p> : null}
      {loadError ? (
        <div className="pg-load-error">
          <p className="st-error" role="alert">
            {loadError}
          </p>
          {onRetry ? (
            <button type="button" className="st-button pg-small" onClick={onRetry}>
              Try again
            </button>
          ) : null}
        </div>
      ) : null}
      <p className="st-status-inline" role="status">
        {done}
      </p>
      <p className="pg-sr" role="status">
        {moved}
      </p>
      {menuFailure ? (
        <div className="pg-load-error">
          <p className="st-error" role="alert">
            {menuFailure.message}
          </p>
          <button type="button" className="st-button pg-small" onClick={() => void saveMenu(menuFailure.menu)}>
            Try again
          </button>
        </div>
      ) : null}
      {failure ? (
        <p className="st-error" role="alert">
          {failure}
        </p>
      ) : null}
      {rows === null ? (
        <p role="status">Loading pages…</p>
      ) : rows.length === 0 ? (
        <p>No pages yet. Use "New page" to make the first one.</p>
      ) : (
        <>
          {showTools ? (
            <div className="pp-find">
              <label className="st-field-label" htmlFor={`${id}-find`}>
                Find a page
              </label>
              <input
                id={`${id}-find`}
                className="st-input"
                type="search"
                value={query}
                placeholder="Title or address"
                autoComplete="off"
                onChange={(e) => setQuery(e.target.value)}
              />
              <p className="pg-sr" role="status">
                {query.trim() ? `${shown.length} of ${all.length} pages` : ""}
              </p>
            </div>
          ) : null}
          {finding ? null : <SampleBanner rows={all.filter((r) => r.placeholders)} />}
          {shown.length === 0 ? (
            <div className="pg-no-match">
              <p>No pages match “{query.trim()}”.</p>
              <button type="button" className="st-button pg-small" onClick={() => setQuery("")}>
                Clear search
              </button>
            </div>
          ) : (
            <>
              {home ? (
                <section aria-labelledby={`${id}-home`} className="pp-group">
                  <h2 id={`${id}-home`} className="pp-group-title">
                    First page visitors see
                  </h2>
                  <ul className="pp-list">{renderRow(home, homeInMenu)}</ul>
                </section>
              ) : null}
              {groups.inMenu.length || !finding ? (
                <section aria-labelledby={`${id}-in`} className="pp-group">
                  <h2 id={`${id}-in`} className="pp-group-title">
                    In your site’s menu
                  </h2>
                  <ul
                    className={`pp-list${over === "in-end" ? " is-over" : ""}`}
                    onDragOver={allow("in-end")}
                    onDragLeave={() => setOver((o) => (o === "in-end" ? null : o))}
                    onDrop={dropOnMenu(null)}
                  >
                    {groups.inMenu.map((e) => renderRow(e.row, e))}
                    {groups.inMenu.length === 0 ? <li className="pp-empty">No other pages in the menu yet. Open a page’s “⋯” and choose “Add to menu”.</li> : null}
                  </ul>
                  {elsewhere.length && !finding ? (
                    <p className="pp-also">
                      Also in the menu: {elsewhere.join(", ")}. <a href={designScreenHref("site-header")}>Change the whole menu in Design</a>
                    </p>
                  ) : null}
                </section>
              ) : null}
              {groups.notInMenu.length ? (
                <section aria-labelledby={`${id}-out`} className="pp-group">
                  <h2 id={`${id}-out`} className="pp-group-title">
                    Not in the menu
                  </h2>
                  <ul
                    className={`pp-list${over === "out" ? " is-over" : ""}`}
                    onDragOver={allow("out")}
                    onDragLeave={() => setOver((o) => (o === "out" ? null : o))}
                    onDrop={dropOut}
                  >
                    {groups.notInMenu.map((r) => renderRow(r))}
                  </ul>
                </section>
              ) : null}
            </>
          )}
        </>
      )}
      {deleted?.length && onRestore ? (
        <RecentlyDeleted
          pages={deleted}
          onRestore={(d) => {
            let note = "";
            const action = onRestore(d).then((r) => {
              if (r && typeof r === "object") {
                note = r.redirectNote;
                return null;
              }
              return r;
            });
            return after(action, () => `Restored “${d.title}” at ${d.path}. It goes live again the next time you publish.${note}`);
          }}
        />
      ) : null}
      {dialog?.kind === "rename" ? (
        <RenameDialog
          row={dialog.row}
          otherPaths={all.filter((r) => r.path !== dialog.row.path).map((r) => r.path)}
          onRename={rename}
          findLinks={findLinks}
          onClose={closeDialog}
          onDone={() => setDialog(null)}
        />
      ) : null}
      {dialog?.kind === "delete" ? <DeleteDialog row={dialog.row} onDelete={remove} onClose={closeDialog} onDone={() => setDialog(null)} /> : null}
    </div>
  );
}

/** A template's sample words or photos are left: which page, why it matters, and the way there. */
function SampleBanner({ rows }: { rows: PageRow[] }) {
  const first = rows[0];
  if (!first) return null;
  const more = rows.length - 1;
  return (
    <div className="pp-sample">
      <p>
        <strong>
          {first.title || first.path}
          {more ? ` and ${more} more ${more === 1 ? "page" : "pages"} still have` : " still has"} sample text or photos.
        </strong>{" "}
        Replace them before visitors see them.
      </p>
      <a className="st-button" href={editHref(first.path)}>
        Show me<span className="pg-sr">: edit {first.title || first.path}</span>
      </a>
    </div>
  );
}
