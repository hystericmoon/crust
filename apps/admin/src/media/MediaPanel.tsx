/**
 * F149, F152: the site's photos. A grid beside the chosen photo's details (below 1024px one at a time, as Pages and
 * Posts). "No description" works as a to-do list: saving one description opens the next photo that needs one.
 */
import { mediaSrc, type MediaItem } from "@crust/blocks";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Button } from "../boardui/button";
import { Chip } from "../boardui/chip";
import { cx } from "../boardui/cx";
import { SearchField } from "../boardui/search-field";
import { SegmentedControl, SegmentedControlItem } from "../boardui/segmented-control";
import { useBrowse } from "../browse/browse";
import { inner, panel, Problem, Said } from "../browse/parts";
import { useLeaveGuard } from "../leave-guard";
import { ConfirmDelete } from "../pages/PageActions";
import { inTab, showFrom, tabsFor, type Show } from "./filters";
import { CENTRE, sameFocus, type Focus } from "./FocusPicker";
import { filterMedia } from "./MediaPicker";
import { PhotoDetail, whole } from "./PhotoDetail";
import { ACCEPT } from "./shrink";
import { addPhoto, describePhoto, loadMedia, removePhoto, savePhotoDetails, useMedia } from "./store";
import { usedWords } from "./where-used";

export type AddPhotos = () => void;
/** What was changed for a photo and isn't saved yet. */
interface Draft {
  alt?: string;
  focus?: Focus;
}

const nameOf = (i: MediaItem) => i.alt || i.file;
/** From this many photos there is something to search. */
const FIND_FROM = 7;
const note = cx(inner, "p-4 text-body-regular text-text-secondary");

export function MediaPanel({ addRef, headingRef }: { addRef?: RefObject<AddPhotos | null>; headingRef?: RefObject<HTMLElement | null> }) {
  const media = useMedia();
  const root = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const altInput = useRef<HTMLTextAreaElement>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Show>(() => showFrom(location.hash));
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [busy, setBusy] = useState("");
  /** Above the grid: what was added or deleted. */
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  /** Beside the Save button. */
  const [said, setSaid] = useState("");
  const [saveError, setSaveError] = useState("");
  const [altError, setAltError] = useState(false);
  const [deleting, setDeleting] = useState<MediaItem | null>(null);
  const [dragging, setDragging] = useState(false);
  // Saves go one after another: two at once would be two versions of the same list.
  const line = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (media.status === "idle") void loadMedia();
  }, [media.status]);

  const { items, usage } = media;
  const loaded = media.status === "ready" || items.length > 0;
  const tabs = useMemo(() => tabsFor(items, usage), [items, usage]);
  // A tab that ran empty is gone: the last description written leads back to all photos.
  const show = tabs.some((t) => t.id === tab) ? tab : "all";
  const showFind = items.length >= FIND_FROM;
  const shown = useMemo(() => filterMedia(inTab(show, items, usage), showFind ? query : ""), [show, items, usage, query, showFind]);
  const elsewhere = shown.length ? 0 : filterMedia(items, query).length;
  // Arriving at the to-do list, the first photo in it is the chosen one.
  const arriving = useRef(show !== "all" || tab !== "all");
  const browse = useBrowse("photo", loaded ? items.map((i) => i.file) : null);
  const { picked, open: detailOpen } = browse;
  const current = useRef(picked);
  current.current = picked;

  useEffect(() => {
    if (!arriving.current || !loaded) return;
    arriving.current = false;
    if (shown[0] && !shown.some((i) => i.file === current.current)) browse.remember(shown[0].file);
  });

  const item = items.find((i) => i.file === picked) ?? null;
  const draft = (item && drafts[item.file]) || {};
  const alt = draft.alt ?? item?.alt ?? "";
  const focus = draft.focus ?? item?.focus ?? CENTRE;
  const altChanged = !!item && alt.trim() !== item.alt;
  const focusChanged = !!item && !sameFocus(focus, item.focus);
  const changed = altChanged || focusChanged;
  const missing = items.filter((i) => !i.alt);
  /** In the to-do list: the one after this, or the first again. */
  const after = shown.slice(shown.findIndex((i) => i.file === picked) + 1);
  const next = show === "missing" ? ([...after, ...shown].find((i) => i.file !== picked) ?? null) : null;

  const dirty = useRef(false);
  dirty.current = items.some((i) => {
    const d = drafts[i.file];
    return !!d && ((d.alt ?? i.alt).trim() !== i.alt || !sameFocus(d.focus ?? i.focus, i.focus));
  });
  const rearm = useLeaveGuard(dirty, setMessage);

  // After React has drawn it, and after `browse` has moved the focus itself.
  const soon = (fn: () => void) => requestAnimationFrame(() => setTimeout(fn, 0));
  const card = (file: string | null) => Array.from(root.current?.querySelectorAll<HTMLElement>("[data-pick]") ?? []).find((el) => el.dataset.pick === file);
  const change = (d: Draft) => item && setDrafts((all) => ({ ...all, [item.file]: { ...all[item.file], ...d } }));

  /** Saves what changed for the chosen photo, in one go. An emptied description is never saved. */
  const save = async (): Promise<{ ok: boolean; error?: string }> => {
    if (!item || !changed) return { ok: true };
    const { file } = item;
    const text = alt.trim();
    if (altChanged && !text) return { ok: false };
    const job = line.current.then(() => (focusChanged ? savePhotoDetails(file, text, sameFocus(focus, CENTRE) ? null : focus) : describePhoto(file, text)));
    line.current = job.catch(() => {});
    const res = await job;
    if (!res.ok) return res;
    // What was typed while it saved stays a change.
    setDrafts((all) => {
      const { [file]: mine, ...rest } = all;
      return mine && (mine.alt ?? text).trim() === text && sameFocus(mine.focus ?? focus, focus) ? rest : all;
    });
    rearm();
    return { ok: true };
  };
  /** On the way to something else: what was typed is saved, and only a problem is worth a word. */
  const saveQuietly = () => {
    const file = item?.file;
    void save().then((res) => res.error && setErrors([`${file}: ${res.error}`]));
  };
  const saveNow = async () => {
    if (!item) return;
    if (altChanged && !alt.trim()) {
      setAltError(true);
      altInput.current?.focus();
      return;
    }
    const { file } = item;
    const left = missing.filter((i) => i.file !== file).length;
    const described = altChanged && !item.alt;
    setMessage("");
    setErrors([]);
    setSaveError("");
    setSaid("Saving…");
    const res = await save();
    if (current.current !== file) return setSaid("");
    if (!res.ok) {
      setSaid("");
      setSaveError(res.error ?? "");
      return;
    }
    if (described && next) go(next.file, "description");
    setSaid(!described ? "Saved." : !left ? "Saved. Every photo has a description." : left === 1 ? "Saved. 1 more photo needs a description." : `Saved. ${left} more photos need a description.`);
  };

  const clear = () => {
    setAltError(false);
    setSaid("");
    setSaveError("");
  };
  const go = (file: string, to: "title" | "description" = "title") => {
    clear();
    browse.pick(file);
    // The keyboard goes along: with many photos the details are far from the one pressed.
    soon(() => {
      (to === "description" ? altInput.current : browse.heading.current)?.focus({ preventScroll: true });
      if (window.matchMedia?.("(max-width: 1023px)").matches) window.scrollTo?.(0, 0);
    });
  };
  const open = (file: string) => {
    if (file !== picked) saveQuietly();
    setErrors([]);
    setMessage("");
    go(file);
  };
  // Also when the browser's Back closes the details.
  const wasOpen = useRef(detailOpen);
  useEffect(() => {
    if (wasOpen.current && !detailOpen) saveQuietly();
    wasOpen.current = detailOpen;
  });
  const escape = () => {
    if (detailOpen) return browse.close();
    saveQuietly();
    (card(picked) ?? headingRef?.current)?.focus();
  };
  const showTab = (to: Show) => {
    setTab(to);
    const list = filterMedia(inTab(to, items, usage), showFind ? query : "");
    if (!list[0] || list.some((i) => i.file === picked)) return;
    saveQuietly();
    clear();
    browse.remember(list[0].file);
  };

  const upload = async (files: File[]) => {
    if (!files.length || busy) return;
    saveQuietly();
    clear();
    setErrors([]);
    setMessage("");
    const problems: string[] = [];
    let last: MediaItem | null = null;
    for (const [n, file] of files.entries()) {
      setBusy(files.length > 1 ? `Adding ${n + 1} of ${files.length}…` : `Adding ${file.name}…`);
      const job = line.current.then(() => addPhoto(file));
      line.current = job.catch(() => {});
      const res = await job;
      if (res.ok) last = res.item;
      else problems.push(res.error);
    }
    setBusy("");
    setErrors(problems);
    if (!last) return;
    const count = files.length - problems.length;
    setQuery("");
    // Several at once: the to-do list leads from one to the next.
    setTab(count > 1 ? "missing" : "all");
    setMessage(`Added ${count === 1 ? last.file : `${count} photos`}. Now say what ${count === 1 ? "it shows" : "they show"}.`);
    go(last.file, "description");
  };

  /** Gives the problem, or null when it is gone. */
  const remove = async (gone: MediaItem): Promise<string | null> => {
    const { file } = gone;
    const at = shown.findIndex((i) => i.file === file);
    const near = shown.filter((i) => i.file !== file)[Math.max(0, at - 1)];
    const job = line.current.then(() => removePhoto(file));
    line.current = job.catch(() => {});
    const res = await job;
    if (!res.ok) return res.error;
    setDrafts(({ [file]: _gone, ...rest }) => rest);
    clear();
    setErrors([]);
    setMessage(`Deleted ${file}.`);
    if (near) browse.remember(near.file);
    if (detailOpen) browse.close();
    soon(() => ((near && card(near.file)) ?? headingRef?.current)?.focus());
    return null;
  };

  const uploadsOff = media.status === "off";
  const pick = () => fileInput.current?.click();
  useEffect(() => {
    if (addRef) addRef.current = pick;
  });

  return (
    <div
      ref={root}
      className="flex min-h-[70dvh] flex-col gap-4"
      onDragOver={(e) => {
        if (uploadsOff || !e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setDragging(false);
      }}
      onDrop={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(false);
        if (!uploadsOff) void upload([...e.dataTransfer.files]);
      }}
    >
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
      {errors.map((err) => <Problem key={err}>{err}</Problem>)}
      <Said>{busy || message}</Said>
      {media.status === "error" ? (
        <Problem onRetry={() => void loadMedia(true)}>{media.error}</Problem>
      ) : media.status === "off" ? (
        <p className={note}>The photo library needs saving to be switched on, which works on crust-admin.hahostudio.id.</p>
      ) : !loaded ? (
        <p role="status" className={note}>Loading your photos…</p>
      ) : !items.length ? (
        <div className={cx(inner, "flex flex-col items-start gap-3 p-5")}>
          <h2 className="text-title-3-semibold text-text-primary">No photos yet</h2>
          <p className="max-w-lg text-body-regular text-text-secondary">Add photos from your computer or phone. They stay here, ready to use on any page. JPG, PNG or WebP, up to 20 MB each.</p>
          <Button disabled={!!busy} onClick={pick}>Add your first photos</Button>
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div role="region" aria-label="All photos" className={cx(panel, "min-w-0 flex-col gap-3", detailOpen ? "hidden lg:flex" : "flex")}>
            {showFind ? <SearchField placeholder="Find a photo" value={query} onChange={setQuery} shape="rounded" autoComplete="off" /> : null}
            {tabs.length > 1 ? (
              // Four tabs are wider than a phone: they scroll sideways.
              <div className="-m-1 overflow-x-auto p-1">
                <SegmentedControl aria-label="Show" selectedKeys={[show]} onSelectionChange={(k) => showTab([...k][0] as Show)} className="[&>button]:whitespace-nowrap">
                  {tabs.map((t) => <SegmentedControlItem key={t.id} id={t.id}>{t.label}</SegmentedControlItem>)}
                </SegmentedControl>
              </div>
            ) : null}
            {show === "missing" ? (
              <p className="px-2 text-body-regular text-text-secondary">People who can’t see these photos don’t know what they show. Describe one, and the next one opens.</p>
            ) : null}
            <p className="pg-sr" role="status">{showFind && query.trim() ? `${shown.length} of ${items.length} photos` : ""}</p>
            {shown.length ? (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(168px,44%),1fr))] gap-2" aria-label={`Photos (${shown.length})`}>
                {shown.map((p) => (
                  <li key={p.file} data-item={p.file} className="grid">
                    <button
                      type="button"
                      data-pick={p.file}
                      aria-current={p.file === picked || undefined}
                      onClick={() => open(p.file)}
                      className={cx(
                        inner,
                        "flex min-w-0 cursor-pointer flex-col items-start gap-0.5 p-1.5 text-start outline-none hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2",
                        p.file === picked && "lg:outline-solid lg:outline-2 lg:outline-border-focus-ring",
                      )}
                    >
                      <img
                        src={mediaSrc(p.file)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className={cx("mb-1 aspect-[4/3] w-full rounded-lg", whole(p) ? "bg-neutral-200 object-contain p-[12%]" : "bg-background-tertiary-default object-cover")}
                        style={p.focus ? { objectPosition: `${p.focus.x}% ${p.focus.y}%` } : undefined}
                      />
                      <span className="line-clamp-2 max-w-full px-1.5 text-body-medium text-text-primary wrap-anywhere">{nameOf(p)}</span>
                      <span className="max-w-full px-1.5 pb-1 text-body-2-medium text-text-secondary wrap-anywhere">{usedWords(usage[p.file] ?? [])}</span>
                      {p.alt ? null : <span className="px-1.5 pb-1"><Chip data-tag variant="caption" color="yellow">No description</Chip></span>}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-start gap-3 p-2 text-body-regular text-text-secondary">
                {/* The search looks in the open tab only: say so when the photo is in another one. */}
                <p>{elsewhere ? `No photos here match “${query.trim()}”, but ${elsewhere === 1 ? "1 other photo does" : `${elsewhere} other photos do`}.` : `No photos match “${query.trim()}”.`}</p>
                <Button variant="secondary" onClick={() => { if (!elsewhere) setQuery(""); setTab("all"); }}>{elsewhere ? `Show ${elsewhere === 1 ? "it" : "them"}` : "Show all photos"}</Button>
              </div>
            )}
          </div>
          <div className={cx("min-w-0 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-32px)] lg:overflow-y-auto lg:rounded-2xl", !detailOpen && "max-lg:hidden")}>
            {item ? (
              // No key: the line that says what was saved has to outlive the photo to be read aloud.
              <PhotoDetail
                item={item}
                uses={usage[item.file] ?? []}
                alt={alt}
                focus={focus}
                changed={changed}
                emptied={altError && !alt.trim()}
                goesOn={!!next && !item.alt}
                said={said}
                error={saveError}
                heading={browse.heading}
                field={altInput}
                onAlt={(text) => change({ alt: text })}
                onFocus={(f) => change({ focus: f })}
                onSave={() => void saveNow()}
                onDelete={() => setDeleting(item)}
                onBack={browse.close}
                onEscape={escape}
              />
            ) : null}
          </div>
        </div>
      )}
      {deleting ? (
        <ConfirmDelete kind="photo" name={nameOf(deleting)} onDelete={() => remove(deleting)} onClose={() => setDeleting(null)} onDone={() => setDeleting(null)}>
          <p>No page uses it. You can’t undo this.</p>
        </ConfirmDelete>
      ) : null}
      {dragging ? (
        <div aria-hidden className="pointer-events-none fixed inset-3 z-20 grid place-items-center rounded-2xl border-3 border-dashed border-border-focus-ring bg-background-inner-default/90 text-title-3-semibold text-text-primary">
          Drop photos to add them
        </div>
      ) : null}
    </div>
  );
}
