/** F141: the side panel and the note box both sides use. */
import { useEffect, useRef } from "react";
import { clientLimits } from "./edits";
import "./client.css";

export function NoteField({ label, hint, value, onChange }: { label: string; hint: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="cm-field">
      <span>{label}</span>
      <textarea rows={3} maxLength={clientLimits.note} value={value} onChange={(e) => onChange(e.target.value)} />
      <span className="cm-hint">{hint}</span>
    </label>
  );
}

/** A panel from the side, so the page stays in view. */
export function SideDialog({ title, startAt, foot, onClose, children }: { title: string; startAt?: string; foot?: (close: () => void) => React.ReactNode; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal?.();
    if (!startAt) return;
    const part = ref.current?.querySelector<HTMLElement>(`[data-part="${CSS.escape(startAt)}"]`);
    part?.scrollIntoView?.({ block: "center" });
    part?.querySelector<HTMLElement>("input, textarea, [contenteditable], button")?.focus();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} className="cm-dialog cm-side" aria-label={title} onClose={onClose}>
      <div className="cm-dialog-head">
        <h2>{title}</h2>
        <button type="button" className="cm-button" onClick={close}>
          Close
        </button>
      </div>
      <div className="cm-dialog-body qe-main">{children}</div>
      {foot ? <div className="cm-dialog-foot">{foot(close)}</div> : null}
    </dialog>
  );
}
