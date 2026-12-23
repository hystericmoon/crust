/** F141: a client changes a photo: upload one, or pick one from the site, and say what it shows. Nothing here renames or deletes photos. */
import { mediaFileOf, mediaSrc } from "@crust/blocks";
import { useEffect, useId, useRef, useState } from "react";
import { PhotoGrid } from "../media/PhotoGrid";
import { ACCEPT } from "../media/shrink";
import { addPhoto, loadMedia, useMedia } from "../media/store";

export interface PhotoAsk {
  label: string;
  src: string;
  /** null: this photo has no description of its own on the page. */
  alt: string | null;
}

export function PhotoDialog({ ask, onUse, onClose }: { ask: PhotoAsk; onUse: (src: string, alt: string | null) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const altBox = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const media = useMedia();
  const [file, setFile] = useState(() => mediaFileOf(ask.src));
  const [alt, setAlt] = useState(ask.alt ?? "");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const [problem, setProblem] = useState("");
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal?.();
    void loadMedia();
  }, []);

  const pick = (next: string, words: string) => {
    setFile(next);
    setMissing(false);
    // The words belong to the photo: another photo brings its own.
    setAlt(next === mediaFileOf(ask.src) ? (ask.alt ?? "") : words);
  };
  const upload = async (chosen: File | undefined) => {
    if (!chosen || busy) return;
    setBusy(true);
    setProblem("");
    setSaid(`Uploading ${chosen.name}…`);
    const res = await addPhoto(chosen);
    setBusy(false);
    if (!res.ok) {
      setSaid("");
      setProblem(res.error);
      return;
    }
    pick(res.item.file, "");
    setSaid(ask.alt === null ? "Uploaded." : "Uploaded. Now say what it shows.");
    requestAnimationFrame(() => altBox.current?.focus());
  };
  const use = () => {
    if (!file) return;
    if (ask.alt !== null && !alt.trim()) {
      setMissing(true);
      altBox.current?.focus();
      return;
    }
    onUse(mediaSrc(file), ask.alt === null ? null : alt.trim());
    dialog.current?.close();
  };

  return (
    <dialog ref={dialog} className="cm-dialog cm-photo-dialog" aria-labelledby={`${id}-t`} onClose={onClose}>
      <div className="cm-dialog-head">
        <h2 id={`${id}-t`}>Change photo</h2>
        <button type="button" className="cm-button" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </div>
      <div className="cm-dialog-body">
        <div className="cm-row">
          <button type="button" className="cm-button" disabled={busy} onClick={() => input.current?.click()}>
            Upload a photo
          </button>
          <span className="cm-hint">JPG, PNG or WebP, up to 20 MB</span>
          <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => {
            const chosen = e.target.files?.[0];
            e.target.value = "";
            void upload(chosen);
          }} />
        </div>
        <p className="cm-said" role="status">{said}</p>
        {problem ? <p className="cm-problem" role="alert">{problem}</p> : null}
        {media.status === "loading" || media.status === "idle" ? <p className="cm-hint">Loading the photos…</p> : null}
        {media.status === "error" || media.status === "off" ? (
          <p className="cm-hint">
            {media.error}{" "}
            <button type="button" className="cm-link" onClick={() => void loadMedia(true)}>
              Try again
            </button>
          </p>
        ) : null}
        {media.items.length ? (
          <PhotoGrid
            items={media.items}
            selected={file}
            gridRef={grid}
            onSelect={(f, focus) => {
              pick(f, media.items.find((i) => i.file === f)?.alt ?? "");
              if (focus) requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-file="${CSS.escape(f)}"]`)?.focus());
            }}
          />
        ) : null}
      </div>
      <div className="cm-dialog-foot">
        {ask.alt === null ? null : (
          <div className="cm-field">
            <label htmlFor={`${id}-alt`}>What does the photo show?</label>
            <textarea ref={altBox} id={`${id}-alt`} rows={2} maxLength={250} value={alt} aria-invalid={missing} aria-describedby={`${id}-hint`} onChange={(e) => {
              setAlt(e.target.value);
              setMissing(false);
            }} />
            <p id={`${id}-hint`} className={missing ? "cm-problem" : "cm-hint"}>
              {missing ? "Write a few words about the photo first. " : ""}Read aloud to people who can’t see it, e.g. “Fresh loaves on a wooden table”.
            </p>
          </div>
        )}
        <button type="button" className="cm-button cm-primary" disabled={!file || busy} onClick={use}>
          Use this photo
        </button>
      </div>
    </dialog>
  );
}
