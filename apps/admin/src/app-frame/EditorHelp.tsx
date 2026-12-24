/** F146: Help in the editor's toolbar: what was in the "Your site" list and is about editing. Opens over the page, like the menu's Help. */
import { useEffect, useId, useRef, useState } from "react";
import { openKeyboardHelp } from "../keyboard/KeyboardHelp";
import { NextStepsLink } from "../page-first/PageFirst";
import { FrameIcon } from "./icons";

export function EditorHelp({ quickEdit }: { quickEdit?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => {
    // Back to the button first: what opens next (the shortcuts) returns the focus there when it closes.
    button.current?.focus();
    setOpen(false);
  };
  // Closes on a press or a move of the focus elsewhere; the page itself is a frame, which only blurs this window.
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const blurred = () => setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    window.addEventListener("blur", blurred);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
      window.removeEventListener("blur", blurred);
    };
  }, [open]);
  return (
    <div
      className="af-help"
      ref={box}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.stopPropagation();
        close();
      }}
    >
      <button ref={button} type="button" className="af-icon-button" aria-label="Help" title="Help" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <FrameIcon name="help" />
      </button>
      <div id={id} className="af-help-panel" hidden={!open}>
        <p>Changes save on their own. Visitors see them after you press Publish.</p>
        <button
          type="button"
          className="af-panel-link"
          onClick={() => {
            close();
            openKeyboardHelp();
          }}
        >
          Keyboard shortcuts
        </button>
        <NextStepsLink onOpen={close} />
        {quickEdit ? (
          <a className="af-panel-link" href={quickEdit}>
            Quick edit: words and photos
          </a>
        ) : null}
      </div>
    </div>
  );
}
