/**
 * The Pages screen's list beside the chosen page (F091, redrawn in F151 as on https://claude.ai/artifact/NMu6LHGojRbCu1nm5BaLUi).
 * The list: Home, then "In your site's menu" in menu order, then "Not in the menu", with a label only when something is
 * out of the ordinary, and Move up and Move down (menu pages; a row can be dragged too). The chosen page: how it looks,
 * Edit, and a menu with settings, address, duplicate and delete.
 */
import { placeholderSummary, type MenuLink } from "@crust/blocks";
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react";
import type { DeletedPage } from "../api-client";
import { RiArrowDownSLine, RiArrowUpSLine } from "@remixicon/react";
import { designScreenHref } from "../app-frame/SiteNav";
import { Button, ButtonLink } from "../boardui/button";
import { Chip } from "../boardui/chip";
import { cx } from "../boardui/cx";
import { DropdownDivider } from "../boardui/dropdown";
import { SearchField } from "../boardui/search-field";
import { useBrowse } from "../browse/browse";
import { Beside, Detail, inner, link, MenuItem, MenuLinkItem, Problem, Row, Said, type Tag } from "../browse/parts";
import { whenWords } from "../dashboard/figures";
import { DeleteDialog, focusAfterDialog, RenameDialog, type LinkingPage, type PageAction } from "../pages/PageActions";
import { exceptionOf, FIND_FROM, matchesQuery, pageStatus, type PageStatus } from "../pages/list-view";
import type { PageRow } from "../pages/store";
import { PageThumb, usePageDrawing } from "../thumbs/Thumb";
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

  // After a move, the button that was pressed keeps focus, wherever its row went.
  useEffect(() => {
    if (!focusMove.current) return;
    const { path, by } = focusMove.current;
    focusMove.current = null;
    find("data-move", `${by} ${path}`)?.focus();
  });

  const all = rows ?? [];
  const inOrder = groupPages(all.filter((r) => r.path !== "/"), menu);
  const browse = useBrowse("page", rows && [...all.filter((r) => r.path === "/"), ...inOrder.inMenu.map((e) => e.row), ...inOrder.notInMenu].map((r) => r.path));
  const picked = all.find((r) => r.path === browse.picked);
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
        r = null;
      }
      if (!r) browse.remember(to);
      return r;
    });
    return after(action, () =>
      (row.inRepo
        ? `Changed the address of “${row.title}” to ${to}. Once you publish, ${row.path} sends visitors there.`
        : `Changed the address of “${row.title}” to ${to}.`) + relinkedNote(relinked),
    );
  };
  const remove = (row: PageRow) =>
    after(onDelete!(row).then((failed) => (failed || browse.close(), failed)), row.inRepo ? `Deleted “${row.title}”. It leaves the live site the next time you publish.` : `Deleted “${row.title}”.`);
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

  const moreRef = (row: PageRow) => () => find("data-more", row.path) ?? find("data-pick", row.path);

  const tagsOf = (row: PageRow): Tag[] => {
    const status = exceptionOf(row, githubOn, liveKnown);
    return [
      ...(row.placeholders ? [{ text: placeholderSummary(row.placeholders), color: "orange" as const }] : []),
      ...(status ? [{ text: status.label, color: "yellow" as const }] : []),
    ];
  };

  const renderRow = (row: PageRow, entry?: MenuEntry) => {
    const isHome = row.path === "/";
    const name = row.title || row.path;
    const key = entry && !isHome ? `in-${atKey(entry.at)}` : `out-${row.path}`;
    const top = !isHome && entry?.at.length === 1;
    const on = row.path === browse.picked;
    const move = (by: -1 | 1): ReactNode => {
      const atEnd = moveStep(menu, entry!.at, by, isListed) === null;
      return (
        <Button
          variant="ghost"
          iconOnly
          leadingIcon={by < 0 ? RiArrowUpSLine : RiArrowDownSLine}
          data-move={`${by} ${row.path}`}
          aria-label={`Move ${name} ${by < 0 ? "up" : "down"} in the menu`}
          // It stays focusable at the end of the list, so the keyboard keeps its place.
          aria-disabled={atEnd || undefined}
          onClick={() => step(entry!, by)}
        />
      );
    };
    return (
      <Row
        key={row.path}
        id={row.path}
        name={name}
        sub={
          <>
            {breakablePath(row.path)}
            {entry?.under ? ` · in the “${entry.under}” dropdown` : ""}
            {isHome && entry ? " · also in your site’s menu" : ""}
          </>
        }
        tags={tagsOf(row)}
        thumb={<PageThumb row={row} />}
        on={on}
        onPick={() => browse.pick(row.path)}
        onOpen={() => (location.hash = editHref(row.path))}
        // On a wide screen only the chosen row has them, which keeps the list calm; a phone never shows a chosen row.
        trailing={entry && !isHome && canMove ? <span className={cx("flex shrink-0", !on && "lg:hidden")}>{move(-1)}{move(1)}</span> : null}
        item={{
          over: over === key,
          onDragOver: top ? allow(key) : undefined,
          onDragLeave: () => setOver((o) => (o === key ? null : o)),
          onDrop: top ? dropOnMenu(entry!.at) : undefined,
        }}
        drag={{
          draggable: canMove && !isHome && (top || !entry),
          onDragStart: canMove && !isHome ? startDrag(entry ? { kind: "in", at: entry.at } : { kind: "out", row }) : undefined,
          onDragEnd: endDrag,
        }}
      />
    );
  };

  const placeOf = (row: PageRow): string => {
    const entry = row.path === "/" ? homeInMenu : full.inMenu.find((e) => e.row.path === row.path);
    if (!entry) return "Not in the menu";
    if (entry.under) return `In the “${entry.under}” dropdown`;
    return row.path === "/" ? "In the menu" : `${positionOf(full.inMenu, entry.at)} of ${full.inMenu.length}`;
  };
  const moreFor = (row: PageRow) => (choose: (what: () => void) => () => void) => {
    const entry = row.path === "/" ? homeInMenu : full.inMenu.find((e) => e.row.path === row.path);
    return (
      <>
        <MenuLinkItem href={settingsHref(row.path)}>Page settings</MenuLinkItem>
        {canMenu ? entry ? <MenuItem onSelect={choose(() => out(entry))}>Take out of menu</MenuItem> : <MenuItem onSelect={choose(() => add(row))}>Add to menu</MenuItem> : null}
        {canChange(row) ? <MenuItem onSelect={choose(() => setDialog({ kind: "rename", row }))}>Change address</MenuItem> : null}
        {canSave(row) ? <MenuItem busy={busy !== null} onSelect={choose(() => void saveDraft(row))}>Save</MenuItem> : null}
        {onDuplicate ? <MenuItem busy={busy !== null} onSelect={choose(() => void duplicate(row))}>Duplicate</MenuItem> : null}
        {canChange(row) ? (
          <>
            <DropdownDivider />
            <MenuItem danger onSelect={choose(() => setDialog({ kind: "delete", row }))}>Delete</MenuItem>
          </>
        ) : null}
        {row.path === "/" ? <p className="px-2 py-1 text-body-2-medium text-text-secondary">Home always lives at /</p> : null}
      </>
    );
  };

  const closeDialog = () => {
    const row = dialog?.row;
    setDialog(null);
    if (row) focusAfterDialog(moreRef(row));
  };

  const groupTitle = "px-2 text-body-2-medium text-text-secondary";
  const rowList = (key: string) => cx("flex flex-col gap-1 rounded-xl", over === key && "ring-2 ring-border-focus-ring");
  const list = (
    <>
      {showTools ? (
        <>
          <SearchField placeholder="Find a page" value={query} onChange={setQuery} shape="rounded" autoComplete="off" />
          <p className="pg-sr" role="status">
            {query.trim() ? `${shown.length} of ${all.length} pages` : ""}
          </p>
        </>
      ) : null}
      {shown.length === 0 ? (
        <div className="flex flex-col items-start gap-3 p-2 text-body-regular text-text-secondary">
          <p>No pages match “{query.trim()}”.</p>
          <Button variant="secondary" onClick={() => setQuery("")}>Show all pages</Button>
        </div>
      ) : (
        <>
          {home ? (
            <section aria-labelledby={`${id}-home`} className="flex flex-col gap-1.5">
              <h2 id={`${id}-home`} className={groupTitle}>First page visitors see</h2>
              <ul className="flex flex-col">{renderRow(home, homeInMenu)}</ul>
            </section>
          ) : null}
          {groups.inMenu.length || !finding ? (
            <section aria-labelledby={`${id}-in`} className="flex flex-col gap-1.5">
              <h2 id={`${id}-in`} className={groupTitle}>In your site’s menu</h2>
              <ul
                className={rowList("in-end")}
                onDragOver={allow("in-end")}
                onDragLeave={() => setOver((o) => (o === "in-end" ? null : o))}
                onDrop={dropOnMenu(null)}
              >
                {groups.inMenu.map((e) => renderRow(e.row, e))}
                {groups.inMenu.length === 0 ? <li className="p-2 text-body-regular text-text-secondary">No other pages in the menu yet. Choose a page, open its “More” menu and press “Add to menu”.</li> : null}
              </ul>
              {elsewhere.length && !finding ? (
                <p className="px-2 text-body-2-medium text-text-secondary">
                  Also in the menu: {elsewhere.join(", ")}. <a className={link} href={designScreenHref("site-header")}>Change the whole menu in Design</a>
                </p>
              ) : null}
            </section>
          ) : null}
          {groups.notInMenu.length ? (
            <section aria-labelledby={`${id}-out`} className="flex flex-col gap-1.5">
              <h2 id={`${id}-out`} className={groupTitle}>Not in the menu</h2>
              <ul
                className={rowList("out")}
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
  );

  return (
    <div ref={rootRef} className="flex min-w-0 flex-col gap-4">
      {sourceNote ? <p className="px-1 text-body-regular text-text-secondary">{sourceNote}</p> : null}
      {loadError ? <Problem onRetry={onRetry}>{loadError}</Problem> : null}
      <Said>{done}</Said>
      <p className="pg-sr" role="status">
        {moved}
      </p>
      {menuFailure ? <Problem onRetry={() => void saveMenu(menuFailure.menu)}>{menuFailure.message}</Problem> : null}
      {failure ? <Problem>{failure}</Problem> : null}
      {rows === null ? (
        <p role="status" className={cx(inner, "p-4 text-body-regular text-text-secondary")}>Loading pages…</p>
      ) : rows.length === 0 ? (
        <p className={cx(inner, "p-4 text-body-regular text-text-secondary")}>No pages yet. Use “New page” to make the first one.</p>
      ) : (
        <>
          {finding ? null : <SampleBanner rows={all.filter((r) => r.placeholders)} />}
          <Beside
            open={browse.open}
            label="All pages"
            list={list}
            detail={picked ? <PageDetail key={picked.path} row={picked} status={pageStatus(picked, githubOn, liveKnown)} place={placeOf(picked)} more={moreFor(picked)} back={browse.close} heading={browse.heading} /> : null}
          />
        </>
      )}
      {deleted?.length && onRestore ? (
        <RecentlyDeleted
          pages={deleted}
          onRestore={(d) => {
            let note = "";
            const action = onRestore(d).then((r) => {
              if (!r || typeof r === "object") browse.remember(d.path);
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

function PageDetail({ row, status, place, ...rest }: { row: PageRow; status: PageStatus; place: string } & Pick<ComponentProps<typeof Detail>, "more" | "back" | "heading">) {
  const drawing = usePageDrawing(row);
  const quiet = status.key === "saved" || status.key === "builtin";
  return (
    <Detail
      id={row.path}
      kind="page"
      name={row.title || row.path}
      sub={breakablePath(row.path)}
      editHref={editHref(row.path)}
      drawing={drawing}
      facts={[
        ["Status", <Chip key="s" color={status.key === "live" ? "lime" : quiet ? "neutral" : "yellow"}>{status.label}</Chip>],
        ["Place in the menu", place],
        ["Last changed", whenWords(row.lastEdited) || "Not known"],
        ["Sample content", row.placeholders ? placeholderSummary(row.placeholders) : "None left"],
      ]}
      {...rest}
    />
  );
}

/** A template's sample words or photos are left: which page, why it matters, and the way there. */
function SampleBanner({ rows }: { rows: PageRow[] }) {
  const first = rows[0];
  if (!first) return null;
  const more = rows.length - 1;
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-status-orange-background p-4 text-body-regular text-status-orange-text">
      <p className="min-w-0 flex-1 basis-60">
        <strong className="text-body-medium">
          {first.title || first.path}
          {more ? ` and ${more} more ${more === 1 ? "page" : "pages"} still have` : " still has"} sample text or photos.
        </strong>{" "}
        Replace them before visitors see them.
      </p>
      <ButtonLink data-press variant="secondary" href={editHref(first.path)}>
        Show me<span className="pg-sr">: edit {first.title || first.path}</span>
      </ButtonLink>
    </div>
  );
}
