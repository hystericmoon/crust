/**
 * F149: the site's photos. A grid with each photo's description and where it is used; press one and its details open
 * beside the grid (on a narrow window in its place): what it shows, where it is used, the part that must stay in view,
 * and Delete, which asks first. Photos without a description are counted at the top, with a way through them.
 */
import { formatBytes, mediaSrc, type MediaItem } from "@crust/blocks";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { FrameIcon } from "../app-frame/icons";
import { useLeaveGuard } from "../leave-guard";
import { CENTRE, FocusPicker, sameFocus, type Focus } from "./FocusPicker";
import { filterMedia } from "./MediaPicker";
import { isLogoShaped } from "./PhotoGrid";
import { ACCEPT } from "./shrink";
import { addPhoto, describePhoto, loadMedia, removePhoto, savePhotoDetails, useMedia } from "./store";
import { usedWords, whereHref } from "./where-used";

export type AddPhotos = () => void;
/** What was changed for a photo and isn't saved yet. */
interface Draft {
  alt?: string;
  focus?: Focus;
}

const nameOf = (i: MediaItem) => i.alt || i.file;
/** From this many photos there is something to search. */
const FIND_FROM = 7;

export function MediaPanel({ addRef, headingRef }: { addRef?: RefObject<AddPhotos | null>; headingRef?: RefObject<HTMLElement | null> }) {
  const media = useMedia();
  const root = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const altInput = useRef<HTMLTextAreaElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [altError, setAltError] = useState(false);
  const [asking, setAsking] = useState(false);
  const [dragging, setDragging] = useState(false);
  // Saves go one after another: two at once would be two versions of the same list.
  const line = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (media.status === "idle") void loadMedia();
  }, [media.status]);

  const shown = useMemo(() => filterMedia(media.items, query), [media.items, query]);
  const missing = media.items.filter((i) => !i.alt);
  const item = media.items.find((i) => i.file === selected) ?? null;
  const usedOn = item ? (media.usage[item.file] ?? []) : [];
  const draft = (item && drafts[item.file]) || {};
  const alt = draft.alt ?? item?.alt ?? "";
  const focus = draft.focus ?? item?.focus ?? CENTRE;
  const altChanged = !!item && alt.trim() !== item.alt;
  const focusChanged = !!item && !sameFocus(focus, item.focus);
  const changed = altChanged || focusChanged;
  const nextMissing = missing.find((i) => i.file !== item?.file);

  const dirty = useRef(false);
  dirty.current = media.items.some((i) => {
    const d = drafts[i.file];
    return !!d && ((d.alt ?? i.alt).trim() !== i.alt || !sameFocus(d.focus ?? i.focus, i.focus));
  });
  const rearm = useLeaveGuard(dirty, setMessage);

  const soon = (fn: () => void) => requestAnimationFrame(fn);
  const card = (file: string) => Array.from(root.current?.querySelectorAll<HTMLElement>("[data-file]") ?? []).find((el) => el.dataset.file === file);
  const change = (d: Draft) => item && setDrafts((all) => ({ ...all, [item.file]: { ...all[item.file], ...d } }));

  /** Saves what changed for the open photo, in one go. An emptied description is never saved. */
  const save = async (): Promise<boolean> => {
    if (!item || !changed) return true;
    const { file } = item;
    const text = alt.trim();
    if (altChanged && !text) return false;
    const job = line.current.then(() => (focusChanged ? savePhotoDetails(file, text, sameFocus(focus, CENTRE) ? null : focus) : describePhoto(file, text)));
    line.current = job.catch(() => {});
    setErrors([]);
    setMessage("Saving…");
    const res = await job;
    if (!res.ok) {
      setMessage("");
      setErrors([`${file}: ${res.error}`]);
      return false;
    }
    // What was typed while it saved stays a change.
    setDrafts((all) => {
      const { [file]: mine, ...rest } = all;
      return mine && (mine.alt ?? text).trim() === text && sameFocus(mine.focus ?? focus, focus) ? rest : all;
    });
    rearm();
    setMessage(focusChanged ? "Saved." : "Description saved.");
    return true;
  };

  const open = (file: string, to: "title" | "description" = "title") => {
    if (file !== item?.file) void save();
    setAsking(false);
    setAltError(false);
    setSelected(file);
    soon(() => {
      const el = to === "description" ? altInput.current : title.current;
      el?.focus({ preventScroll: true });
      // In a narrow window the details take the grid's place: start at their top.
      if (window.matchMedia?.("(max-width: 960px)").matches) window.scrollTo?.(0, 0);
    });
  };
  const close = () => {
    if (!item) return;
    void save();
    setSelected(null);
    setAsking(false);
    soon(() => (card(item.file) ?? headingRef?.current)?.focus());
  };

  const upload = async (files: File[]) => {
    if (!files.length || busy) return;
    void save();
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
    setMessage(`Added ${count === 1 ? last.file : `${count} photos`}. Now say what ${count === 1 ? "it shows" : "they show"}.`);
    setSelected(last.file);
    setAsking(false);
    soon(() => altInput.current?.focus());
  };

  const remove = async () => {
    if (!item) return;
    const { file } = item;
    const at = shown.findIndex((i) => i.file === file);
    const next = shown.filter((i) => i.file !== file)[Math.max(0, at - 1)];
    setBusy("Deleting…");
    const job = line.current.then(() => removePhoto(file));
    line.current = job.catch(() => {});
    const res = await job;
    setBusy("");
    setAsking(false);
    if (!res.ok) {
      setErrors([res.error]);
      soon(() => title.current?.focus());
      return;
    }
    setDrafts(({ [file]: _gone, ...rest }) => rest);
    setSelected(null);
    setMessage(`Deleted ${file}.`);
    soon(() => ((next && card(next.file)) ?? headingRef?.current)?.focus());
  };

  const uploadsOff = media.status === "off";
  const pick = () => fileInput.current?.click();
  useEffect(() => {
    if (addRef) addRef.current = pick;
  });

  return (
    <div
      ref={root}
      className={`ph-body${item ? " is-open" : ""}`}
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
      <div className="ph-notes">
        <p className="ph-status" role="status">
          {busy || message}
        </p>
        {errors.length ? (
          <ul className="mp-errors" role="alert">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="ph-library">
        {media.items.length >= FIND_FROM ? (
          <div className="pg-field">
            <label className="st-field-label" htmlFor="ph-find">
              Find a photo
            </label>
            <input id="ph-find" type="search" className="st-input ph-find" placeholder="What it shows, or its file name" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        ) : null}
        {missing.length ? (
          <div className="pp-sample">
            <p>
              <strong>{missing.length === 1 ? "1 photo has no description." : `${missing.length} photos have no description.`}</strong> People who can’t see {missing.length === 1 ? "it" : "them"} won’t know what{" "}
              {missing.length === 1 ? "it shows" : "they show"}.
            </p>
            <button type="button" className="st-button" onClick={() => open(missing[0]!.file, "description")}>
              {missing.length === 1 ? "Describe it" : "Describe them"}
            </button>
          </div>
        ) : null}
        {media.status === "loading" || media.status === "idle" ? (
          <p className="ph-note">Loading your photos…</p>
        ) : media.status === "off" ? (
          <p className="ph-note">The photo library needs saving to be switched on, which works on crust-admin.pages.dev.</p>
        ) : media.status === "error" ? (
          <p className="ph-note">
            {media.error}{" "}
            <button type="button" className="mp-link" onClick={() => void loadMedia(true)}>
              Try again
            </button>
          </p>
        ) : !media.items.length ? (
          <div className="ph-empty">
            <h2>No photos yet</h2>
            <p>Add photos from your computer or phone. They stay here, ready to use on any page. JPG, PNG or WebP, up to 20 MB each.</p>
            <button type="button" className="st-button" disabled={!!busy} onClick={pick}>
              Add your first photos
            </button>
          </div>
        ) : !shown.length ? (
          <p className="ph-note">No photos match “{query}”.</p>
        ) : (
          <ul className="ph-grid" aria-label={`Photos (${shown.length})`}>
            {shown.map((p) => (
              <li key={p.file}>
                <button type="button" className={isLogoShaped(p) ? "ph-card is-logo" : "ph-card"} data-file={p.file} aria-current={p.file === selected ? "true" : undefined} onClick={() => open(p.file)}>
                  <img src={mediaSrc(p.file)} alt="" loading="lazy" decoding="async" style={p.focus ? { objectPosition: `${p.focus.x}% ${p.focus.y}%` } : undefined} />
                  <span className="ph-name">{nameOf(p)}</span>
                  <span className="ph-used">{usedWords(media.usage[p.file] ?? [])}</span>
                  {p.alt ? null : <span className="pp-tag is-sample">No description</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {item ? (
        <section
          className="ph-details"
          aria-label="Photo details"
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            e.preventDefault();
            if (!asking) return close();
            setAsking(false);
            soon(() => document.getElementById("ph-delete")?.focus());
          }}
        >
          <div className="ph-head">
            <button type="button" className="ph-back" onClick={close}>
              <FrameIcon name="back" />
              All photos
            </button>
            <h2 ref={title} tabIndex={-1}>
              {nameOf(item)}
            </h2>
            <button type="button" className="ph-close" aria-label="Close photo details" onClick={close}>
              <FrameIcon name="close" size={18} />
            </button>
          </div>
          <img className={isLogoShaped(item) ? "ph-large is-logo" : "ph-large"} src={mediaSrc(item.file)} alt="" />
          <div className="mp-field">
            <label className="mp-label" htmlFor="ph-alt">
              What does it show?
            </label>
            <textarea
              ref={altInput}
              id="ph-alt"
              className="mp-input"
              rows={2}
              maxLength={250}
              value={alt}
              aria-invalid={altError && !alt.trim()}
              aria-describedby={altError && !alt.trim() ? "ph-alt-error ph-alt-hint" : "ph-alt-hint"}
              onChange={(e) => change({ alt: e.target.value })}
            />
            {altError && !alt.trim() ? (
              <p id="ph-alt-error" className="mp-error">
                Write a few words about what the photo shows.
              </p>
            ) : null}
            <p id="ph-alt-hint" className="mp-hint">
              Read aloud to people who can’t see the photo. One short sentence is enough.
            </p>
          </div>
          <details className="ph-focus">
            <summary>Choose what stays in view</summary>
            <FocusPicker key={item.file} item={item} focus={focus} onChange={(f) => change({ focus: f })} />
          </details>
          <div className="mp-actions">
            <button
              type="button"
              className="mp-button mp-primary"
              aria-disabled={!changed}
              onClick={() => {
                if (!altChanged || alt.trim()) return void save();
                setAltError(true);
                altInput.current?.focus();
              }}
            >
              Save
            </button>
            {nextMissing ? (
              <button type="button" className="mp-button" onClick={() => open(nextMissing.file, "description")}>
                Next without a description
              </button>
            ) : null}
          </div>
          <div className="ph-where">
            <h3>Where it’s used</h3>
            {usedOn.length ? (
              <ul>
                {usedOn.map((u) => {
                  const href = whereHref(u);
                  return <li key={`${u.path} ${u.title}`}>{href ? <a href={href}>{u.title}</a> : u.title}</li>;
                })}
              </ul>
            ) : (
              <p>Not used yet. To put it on a page, select a photo there and press Choose photo.</p>
            )}
          </div>
          <p className="mp-hint">
            {item.file} · {item.width} × {item.height} px · {formatBytes(item.bytes)}
          </p>
          <div className="mp-delete">
            {usedOn.length ? (
              <p className="mp-hint">You can delete this photo once it’s no longer used. Choose another one in the {usedOn.length === 1 ? "place" : "places"} above first.</p>
            ) : asking ? (
              <div className="mp-confirm" role="group" aria-label="Delete this photo?">
                <p>Delete this photo? You can’t undo this.</p>
                <button type="button" id="ph-delete-yes" className="mp-button mp-danger" disabled={!!busy} onClick={() => void remove()}>
                  Delete photo
                </button>
                <button
                  type="button"
                  className="mp-button"
                  onClick={() => {
                    setAsking(false);
                    soon(() => document.getElementById("ph-delete")?.focus());
                  }}
                >
                  Keep it
                </button>
              </div>
            ) : (
              <button
                type="button"
                id="ph-delete"
                className="mp-button ph-delete"
                onClick={() => {
                  setAsking(true);
                  soon(() => document.getElementById("ph-delete-yes")?.focus());
                }}
              >
                Delete
              </button>
            )}
          </div>
        </section>
      ) : null}
      {dragging ? (
        <div className="mp-dropping" aria-hidden="true">
          Drop photos to add them
        </div>
      ) : null}
    </div>
  );
}
