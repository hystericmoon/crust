/**
 * F147: Publish, in one place. Opened by the top right button on every screen, it drops down under that button: what
 * clients sent, this page's checks (in the page editor), what changed, and the button that puts it live. It replaces
 * the card on the Pages screen and the Publish tab in the editor.
 *
 * Closing it doesn't stop anything: a publish on its way keeps being followed, the button says "Publishing…", and a
 * note says how it ended.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SentToYou } from "../client/SentToYou";
import { FrameIcon } from "../app-frame/icons";
import { closePublish, openPublish, setPublishPlace, usePublishPlace } from "./place";
import "./publish-place.css";

export interface PublishWatch {
  /** Goes up each time the panel is opened: load what changed again. */
  opened: number;
  onBusy: (busy: boolean) => void;
  /** `ok` is null when only the panel itself can say (the desktop app). */
  onEnded: (ok: boolean | null) => void;
}

/** Under the Publish button, its right edge on the button's; phones get the full width (publish-place.css). */
function underButton(dialog: HTMLElement) {
  const button = document.querySelector(".af-publish")?.getBoundingClientRect();
  if (!button?.width) return;
  dialog.style.setProperty("--pb-top", `${Math.round(button.bottom + 8)}px`);
  // Kept on the screen when a narrow window has moved the button to the left.
  const width = document.documentElement.clientWidth;
  const right = Math.min(width - button.right, width - Math.min(440, width - 24) - 12);
  dialog.style.setProperty("--pb-right", `${Math.max(12, Math.round(right))}px`);
}

export function PublishDialog({ panel, onAdded }: { panel: (watch: PublishWatch) => ReactNode; onAdded: () => void }) {
  const { open, focus, page, busy, unsavedSite } = usePublishPlace();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [opened, setOpened] = useState(0);
  // Kept while a publish runs, so closing the panel doesn't lose track of it.
  const [kept, setKept] = useState(false);
  const [ended, setEnded] = useState<boolean | "look" | null>(null);

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (!open) {
      if (el.open) el.close();
      return;
    }
    setEnded(null);
    setOpened((n) => n + 1);
    underButton(el);
    if (!el.open) el.showModal?.();
    const moved = () => underButton(el);
    window.addEventListener("resize", moved);
    // Every link in the panel leads to a screen: it closes behind you, also with the browser's Back.
    window.addEventListener("hashchange", closePublish);
    return () => {
      window.removeEventListener("resize", moved);
      window.removeEventListener("hashchange", closePublish);
    };
  }, [open]);
  // A check's row takes the keyboard itself (PageChecks).
  useEffect(() => {
    if (open && focus === "heading") heading.current?.focus();
  }, [open, focus]);

  const isOpen = useRef(open);
  isOpen.current = open;
  const onBusy = useCallback((now: boolean) => {
    setPublishPlace({ busy: now });
    if (now) setKept(true);
  }, []);
  const onEnded = useCallback((ok: boolean | null) => {
    // The desktop app's result is only in its panel, so that one stays.
    if (ok !== null) setKept(false);
    if (!isOpen.current) setEnded(ok ?? "look");
  }, []);
  const slot = useCallback((el: HTMLElement | null) => setPublishPlace({ slot: el }), []);

  return (
    <>
      <dialog
        ref={dialog}
        className="pb-dialog st"
        aria-labelledby="pb-title"
        // A dialog opened from this one closes by itself; React would pass its event on to here.
        onClose={(e) => {
          if (e.target === e.currentTarget) closePublish();
        }}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          // Outside the panel (the dimmed page), or a link to a screen you're already on.
          if (target === e.currentTarget || target.closest("a[href^='#']")) closePublish();
        }}
      >
        <div className="pb-inside">
          <header className="pb-head">
            <h2 id="pb-title" tabIndex={-1} ref={heading}>
              Publish
            </h2>
            <button type="button" className="pb-close" aria-label="Close Publish" onClick={closePublish}>
              <FrameIcon name="close" size={18} />
            </button>
          </header>
          <div className="pb-body">
            {open ? <SentToYou level={3} open={page ?? undefined} onAdded={onAdded} /> : null}
            <div ref={slot} className="pb-slot" />
            {unsavedSite ? (
              <p className="pb-unsaved">
                <strong>Your changes in Design or Settings aren't saved yet,</strong> so they won't go live. Close this and press Save there first.
              </p>
            ) : null}
            {open || kept || busy ? <div className="pb-panel">{panel({ opened, onBusy, onEnded })}</div> : null}
          </div>
        </div>
      </dialog>
      <div className="pb-ended" role="status">
        {ended !== null ? (
          <>
            <span>{ended === true ? "Published. Your site is live." : ended === "look" ? "Publishing has finished." : "Publishing didn't finish. Your live site hasn't changed."}</span>
            {ended === true ? null : (
              <button type="button" className="pb-fix" onClick={() => openPublish()}>
                See what happened
              </button>
            )}
            <button type="button" className="pb-fix" onClick={() => setEnded(null)}>
              Dismiss
            </button>
          </>
        ) : null}
      </div>
    </>
  );
}
