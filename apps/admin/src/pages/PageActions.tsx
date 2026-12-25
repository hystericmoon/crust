/**
 * Rename and delete for one page (F015). Each opens a modal <dialog>: the
 * browser traps focus inside it and Esc closes it. Focus starts on the
 * address field (rename) or on "Keep page" (delete), the least risky choice.
 */
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "../boardui/button";
import { Input } from "../boardui/input";
import type { Kind } from "../browse/browse";
import { Before } from "../browse/parts";
import { checkAddress, toPath } from "./new-page";
import type { PageRow } from "./store";

/** Resolves to null when it worked, or a plain-language problem to show. */
export type PageAction = Promise<string | null>;

/** Another page whose buttons or card links point at a page (F018). */
export interface LinkingPage {
  path: string;
  title: string;
  count: number;
}

/**
 * While a modal dialog is open the rest of the page can't take focus, so
 * focus moves only after React has removed (and closed) the dialog.
 */
export function focusAfterDialog(target: () => HTMLElement | null) {
  setTimeout(() => target()?.focus(), 0);
}

/** A native modal dialog: the browser traps focus inside and Esc closes it. Shared with the Publish panel (F022). */
export function Dialog({
  labelledBy,
  describedBy,
  onClose,
  children,
}: {
  labelledBy: string;
  describedBy?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // F069 (WCAG 2.4.3): the button that opened the dialog, read while rendering,
  // before anything inside the dialog takes focus.
  const [opener] = useState(() => (typeof document === "undefined" ? null : document.activeElement));
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal?.();
    return () => {
      dialog?.close?.();
      // React removes the dialog before the browser can hand focus back, so it
      // would land on <body>. Return it to the opener, unless the screen has
      // already moved focus somewhere on purpose (a heading after a rename).
      focusAfterDialog(() => {
        const now = document.activeElement;
        const lost = !now || now === document.body;
        return lost && opener instanceof HTMLElement && opener.isConnected ? opener : null;
      });
    };
  }, [opener]);
  return (
    <dialog
      ref={ref}
      className="pg-dialog"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      // Esc: the browser fires "cancel"; let React own the closing.
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}

export function RenameDialog({
  row,
  otherPaths,
  onRename,
  findLinks,
  onClose,
  onDone,
}: {
  row: PageRow;
  otherPaths: string[];
  onRename: (row: PageRow, to: string) => PageAction;
  findLinks?: (row: PageRow) => Promise<LinkingPage[] | null>;
  onClose: () => void;
  onDone: () => void;
}) {
  const id = useId();
  const [address, setAddress] = useState(row.path.slice(1));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [links, setLinks] = useState<LinkingPage[] | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  // Asked once, when the dialog opens.
  const ask = useRef(() => findLinks?.(row));
  useEffect(() => {
    let live = true;
    void ask.current()?.then((found) => live && setLinks(found));
    return () => {
      live = false;
    };
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const to = toPath(address);
    const problem = to === row.path ? "That's already this page's address." : checkAddress(address, otherPaths);
    if (problem) {
      setError(problem);
      inputRef.current?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    const failed = await onRename(row, to);
    setBusy(false);
    if (!failed) return onDone();
    setError(failed);
    inputRef.current?.focus();
  };

  return (
    <Dialog labelledBy={`${id}-h`} onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
        <h2 id={`${id}-h`} className="text-title-3-semibold text-text-primary wrap-anywhere">New address for “{row.title}”</h2>
        <Input
          ref={inputRef}
          label="New address"
          leadingAddon={<Before>/</Before>}
          value={address}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck="false"
          validationBehavior="aria"
          isInvalid={!!error}
          errorMessage={<span role="alert">{error}</span>}
          aria-describedby={links?.length ? `${id}-links` : undefined}
          hint={
            row.inRepo
              ? `Links to ${row.path} from other websites keep working: after you publish, visitors who go there are sent to the new address.`
              : "This page is only in this browser so far, so nothing else changes."
          }
          onChange={(next) => {
            setAddress(next);
            if (error) setError(null);
          }}
        />
        {links?.length ? (
          <p id={`${id}-links`} className="text-body-regular text-text-secondary">
            Links elsewhere on your site are updated to the new address too:{" "}
            {links.map((l) => `${l.title} (${l.count === 1 ? "1 link" : `${l.count} links`})`).join(", ")}.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" aria-disabled={busy || undefined}>{busy ? "Changing…" : "Change address"}</Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Dialog>
  );
}

export function DeleteDialog({ row, onDelete, onClose, onDone }: { row: PageRow; onDelete: (row: PageRow) => PageAction; onClose: () => void; onDone: () => void }) {
  return (
    <ConfirmDelete kind="page" name={row.title} onDelete={() => onDelete(row)} onClose={onClose} onDone={onDone}>
      {row.inRepo ? (
        <p>
          The page is removed now, and from the live site the next time you publish. Links to {row.path} will
          stop working. You can bring it back from “Recently deleted” on this screen.
        </p>
      ) : (
        <p>This page is only in this browser, so deleting it removes it for good.</p>
      )}
      {row.inRepo && row.localChanges ? <p>Changes you haven't saved yet are deleted too.</p> : null}
    </ConfirmDelete>
  );
}

/** Asks before deleting a page, a post or a photo, and says what it means. */
export function ConfirmDelete({ kind, name, onDelete, onClose, onDone, children }: { kind: Kind; name: string; onDelete: () => PageAction; onClose: () => void; onDone: () => void; children: ReactNode }) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);

  useEffect(() => keepRef.current?.focus(), []);

  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const failed = await onDelete();
    setBusy(false);
    if (!failed) return onDone();
    setError(failed);
  };

  return (
    <Dialog labelledBy={`${id}-h`} describedBy={`${id}-body`} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <h2 id={`${id}-h`} className="text-title-3-semibold text-text-primary wrap-anywhere">Delete “{name}”?</h2>
        <div className="flex flex-col gap-2 text-body-regular text-text-secondary" id={`${id}-body`}>{children}</div>
        {error ? <p className="text-body-medium text-text-error-primary" role="alert">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button ref={keepRef} variant="secondary" onClick={onClose}>{`Keep ${kind}`}</Button>
          <Button variant="danger" onClick={confirm} aria-disabled={busy || undefined}>{busy ? "Deleting…" : `Delete ${kind}`}</Button>
        </div>
      </div>
    </Dialog>
  );
}
