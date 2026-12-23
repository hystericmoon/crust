/**
 * F141: a client's page. On a computer they type on the page itself; on a phone a sheet with the same parts lies over a
 * live picture of it. Either way nothing leaves this browser until they press Send, and where a change stands is always
 * said in words.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ThemeToggle } from "../app-theme/ThemeToggle";
import { PagePreview } from "../phone-sheet/PagePreview";
import { PhoneSheet } from "../phone-sheet/PhoneSheet";
import { sizeForTab, type SheetSize, type SheetTab } from "../phone-sheet/sheet";
import { SignOutLink } from "../sign-out";
import { sendChanges, takeBack, type ClientPageRow, type ClientRequest, type ClientWork } from "./api";
import { stateWords, type Me } from "./ClientApp";
import { ThenNow } from "./Changes";
import { ClientSurface, type SurfaceHandle } from "./ClientSurface";
import { keepDraft, readDraft, startingDraft, withEdit } from "./draft";
import { applyEdits, clientFields, clientLimits, sameValue, type ClientEdit, type ClientField, type ClientValue } from "./edits";
import { PartsForm } from "./PartsForm";
import { PhotoDialog, type PhotoAsk } from "./PhotoDialog";
import { partName, readyPage } from "./surface";

const PHONE = 760;
const TABS: { id: SheetTab; label: string }[] = [
  { id: "edit", label: "Edit" },
  { id: "publish", label: "Send" },
];

function usePhone() {
  const [phone, setPhone] = useState(() => window.innerWidth <= PHONE);
  useEffect(() => {
    const at = () => setPhone(window.innerWidth <= PHONE);
    window.addEventListener("resize", at);
    return () => window.removeEventListener("resize", at);
  }, []);
  return phone;
}

const sameEdits = (a: readonly ClientEdit[], b: readonly ClientEdit[]) => a.length === b.length && a.every((e) => sameValue(b.find((o) => o.id === e.id)?.now, e.now));
const count = (n: number) => (n === 1 ? "1 change" : `${n} changes`);

export function ClientPage({ person, work, many, pages, hrefOf }: { person: Me; work: ClientWork; many: boolean; pages: ClientPageRow[]; hrefOf: (path: string) => string }) {
  const { page, site, sections } = work;
  const phone = usePhone();
  const [request, setRequest] = useState<ClientRequest | null>(work.request);
  // Sent changes stay on the page while the designer looks, so the client sees their own words.
  const [draft, setDraft] = useState(() => startingDraft(work, readDraft(person.id, page.path)));
  const [kept, setKept] = useState(true);
  const [said, setSaid] = useState("");
  const [sending, setSending] = useState(false);
  const [listAt, setListAt] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [photo, setPhoto] = useState<{ field: ClientField; ask: PhotoAsk; from: HTMLElement } | null>(null);
  const [tab, setTab] = useState<SheetTab>("edit");
  const [size, setSize] = useState<SheetSize>("half");
  const surface = useRef<SurfaceHandle>(null);

  const fields = useMemo(() => clientFields(page), [page]);
  const preview = useMemo(() => {
    const { tokens, ...rest } = site;
    return { site: rest, tokens };
  }, [site]);
  const ready = useMemo(() => (phone ? null : readyPage(preview, page, sections, fields)), [phone, preview, page, sections, fields]);
  const values = useMemo(() => new Map<string, ClientValue>([...fields.map((f): [string, ClientValue] => [f.id, f.value]), ...draft.edits.map((e): [string, ClientValue] => [e.id, e.now])]), [fields, draft.edits]);
  const valueOf = useCallback((id: string) => values.get(id) ?? "", [values]);
  const drawnPage = useMemo(() => (phone ? applyEdits(page, draft.edits) : page), [phone, page, draft.edits]);

  const waiting = request?.state === "sent";
  const asSent = !!request && (waiting || request.state === "returned") && sameEdits(draft.edits, request.edits) && draft.note === request.note;
  const unsent = !asSent && (draft.edits.length > 0 || !!draft.note.trim() || waiting);

  // Read through a ref: a photo and its description change in the same moment.
  const latest = useRef(draft);
  latest.current = draft;
  const setKeptDraft = (next: typeof draft) => {
    latest.current = next;
    setDraft(next);
    setKept(keepDraft(person.id, page.path, next));
  };
  const change = (field: ClientField, value: ClientValue) => {
    const edits = withEdit(latest.current.edits, field, value);
    if (JSON.stringify(edits) !== JSON.stringify(latest.current.edits)) setKeptDraft({ ...latest.current, edits });
  };
  const askPhoto = (field: ClientField, from: HTMLElement) =>
    setPhoto({ field, from, ask: { label: partName(field), src: String(valueOf(field.id)), alt: field.altId ? String(valueOf(field.altId)) : null } });
  const usePhoto = (src: string, alt: string | null) => {
    if (!photo) return;
    change(photo.field, src);
    const altField = fields.find((f) => f.id === photo.field.altId);
    if (altField && alt !== null) change(altField, alt);
    setSaid("Photo changed. Only you see this until you send it.");
  };

  const send = async () => {
    setSending(true);
    setSaid("Sending…");
    const edits = draft.edits.map((e) => (typeof e.now === "string" ? { ...e, now: e.now.trim() } : e));
    const res = await sendChanges(page.path, edits, draft.note.trim());
    setSending(false);
    if (!res.ok) {
      setSaid(res.error);
      return false;
    }
    setRequest(res.request);
    setDraft({ edits: res.request.edits, note: res.request.note });
    keepDraft(person.id, page.path, null);
    setSaid("Sent. Your designer sees it the next time they open Crust.");
    return true;
  };
  const back = async () => {
    setSending(true);
    const res = await takeBack(page.path);
    setSending(false);
    if (!res.ok) return setSaid(res.error);
    setRequest(null);
    setKeptDraft(draft);
    setSaid("Taken back. Only you see your changes now.");
  };

  const n = draft.edits.length;
  const stands = !kept
    ? "This browser can’t keep what you type. Send before you close the page."
    : unsent
      ? waiting
        ? "Changed since you sent it. Only you see the new part."
        : `${n ? count(n) : "A note"} · Only you see this`
      : request
        ? stateWords[request.state]
        : "Nothing changed yet";

  const sendPanel = (
    <SendPanel
      fields={fields}
      edits={draft.edits}
      note={draft.note}
      busy={sending}
      waiting={waiting}
      unsent={unsent}
      onNote={(note) => setKeptDraft({ ...draft, note })}
      onPutBack={(e) => {
        setKeptDraft({ ...draft, edits: draft.edits.filter((o) => o.id !== e.id) });
        setSaid("Put back to how it was.");
      }}
      onTakeBack={() => void back()}
    />
  );
  const returned = request?.state === "returned" ? <Returned reply={request.reply} /> : null;
  const photoDialog = photo ? (
    <PhotoDialog
      ask={photo.ask}
      onUse={usePhoto}
      onClose={() => {
        const { from } = photo;
        setPhoto(null);
        requestAnimationFrame(() => {
          from.ownerDocument.defaultView?.focus();
          from.focus();
        });
      }}
    />
  ) : null;
  const locked = "Colours, layout, buttons and the menu are looked after by your designer. Want a change? Write it in the note when you send.";

  if (phone)
    return (
      <div className="qe cm-phone">
        <header className="qe-bar">
          {many ? (
            <a className="qe-back" href="#/">
              <span aria-hidden="true">← </span>Pages
            </a>
          ) : null}
          <h1 className="qe-name">{page.title || page.path}</h1>
          <button
            type="button"
            className="qe-publish"
            onClick={() => {
              setTab("publish");
              setSize(sizeForTab);
            }}
          >
            Send
            {n && unsent ? (
              <>
                <span className="ps-badge" aria-hidden="true">
                  {n}
                </span>
                <span className="af-sr">, {count(n)}</span>
              </>
            ) : null}
          </button>
          <ThemeToggle />
        </header>
        <main className="qe-body">
          <PagePreview preview={preview} page={drawnPage} sections={sections} />
          <PhoneSheet tab={tab} onTab={setTab} size={size} onSize={setSize} tabs={TABS}>
            <div className="ps-tab-body qe-main">
              {returned}
              {tab === "edit" ? (
                <>
                  {fields.length ? <PartsForm fields={fields} valueOf={valueOf} onChange={change} onPhoto={askPhoto} /> : <p className="qe-intro">This page has no words or photos for you to change.</p>}
                  <p className="qe-intro">{locked}</p>
                </>
              ) : (
                <>
                  <h2 className="ps-h">Send to your designer</h2>
                  {sendPanel}
                  <SignOutLink className="cm-link" />
                </>
              )}
              <div className="ps-foot">
                <p className="ps-status qe-status" role="status">
                  {said || stands}
                </p>
                <div className="qe-actions">
                  {tab === "edit" ? (
                    <button type="button" className="qe-button qe-primary" onClick={() => setTab("publish")}>
                      Look and send
                    </button>
                  ) : (
                    <button type="button" className="ps-primary" disabled={sending || !unsent} onClick={() => void send()}>
                      {waiting ? "Send again" : "Send to designer"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </PhoneSheet>
        </main>
        {photoDialog}
      </div>
    );

  return (
    <div className="cm">
      <header className="cm-bar">
        {many ? (
          <a className="cm-link" href="#/">
            <span aria-hidden="true">← </span>All my pages
          </a>
        ) : null}
        <h1 className="cm-where">
          {site.name}: {page.title || page.path}
        </h1>
        <span className={`cm-stand${unsent ? " is-unsent" : ""}`} role="status">
          {stands}
        </span>
        <span className="af-grow" />
        <button
          type="button"
          className="cm-button"
          onClick={() => {
            if (!surface.current?.next()) setSaid("There’s nothing on this page for you to change.");
          }}
        >
          Next part to change
        </button>
        <button type="button" className="cm-button" onClick={() => setListAt("")}>
          All parts in a list
        </button>
        <button type="button" className="cm-button cm-sun" onClick={() => setAsking(true)}>
          {waiting ? "What you sent" : "Send to designer"}
        </button>
        <SignOutLink className="cm-link" />
        <ThemeToggle />
      </header>
      {returned}
      <main className="cm-main">
        {ready?.html ? (
          <ClientSurface
            ref={surface}
            html={ready.html}
            title={`Your page: ${page.title || page.path}`}
            fields={fields}
            valueOf={valueOf}
            onChange={change}
            onPhoto={askPhoto}
            onList={setListAt}
            onSay={setSaid}
          />
        ) : (
          <div className="cm-note-screen">
            <p>The page can’t be drawn right now. You can still change it in the list.</p>
            <button type="button" className="cm-button" onClick={() => setListAt("")}>
              Open the list
            </button>
          </div>
        )}
      </main>
      <p className="cm-saybar" role="status">
        {said || "Dashed parts are yours: press one and type. Everything else is looked after by your designer."}
      </p>
      {listAt !== null ? (
        <SideDialog title="All parts in a list" startAt={listAt} onClose={() => setListAt(null)}>
          <PartsForm fields={fields} valueOf={valueOf} onChange={change} onPhoto={askPhoto} />
          <p className="cm-hint">{locked}</p>
        </SideDialog>
      ) : null}
      {asking ? (
        <SideDialog
          title={waiting ? "What you sent" : "Send to your designer"}
          onClose={() => setAsking(false)}
          foot={(close) => (
            <>
              <p className="cm-said" role="status">
                {said}
              </p>
              <button type="button" className="cm-button cm-sun" disabled={sending || !unsent} onClick={() => void send().then((ok) => ok && close())}>
                {waiting ? "Send again" : "Send to designer"}
              </button>
            </>
          )}
        >
          {sendPanel}
        </SideDialog>
      ) : null}
      {photoDialog}
    </div>
  );
}

function Returned({ reply }: { reply: string }) {
  return (
    <section className="cm-returned" aria-label="A note from your designer">
      <strong>Your designer sent this back{reply ? ":" : "."}</strong> {reply ? <span className="cm-words">{reply}</span> : null}
      <span className="cm-hint"> Your changes are still here. Go on with them and send again.</span>
    </section>
  );
}

function SendPanel({ fields, edits, note, busy, waiting, unsent, onNote, onPutBack, onTakeBack }: { fields: ClientField[]; edits: ClientEdit[]; note: string; busy: boolean; waiting: boolean; unsent: boolean; onNote: (note: string) => void; onPutBack: (edit: ClientEdit) => void; onTakeBack: () => void }) {
  return (
    <>
      {waiting ? (
        <div className="cm-row">
          <p className="cm-hint">{unsent ? "Sending again replaces what you sent before." : "Your designer has this and hasn’t decided yet."}</p>
          <button type="button" className="cm-button" disabled={busy} onClick={onTakeBack}>
            Take it back
          </button>
        </div>
      ) : (
        <p className="cm-hint">Your designer sees each change next to what was there, then puts it live or sends it back with a note.</p>
      )}
      {edits.length ? (
        <ul className="cm-changes">
          {edits.map((e) => {
            const field = fields.find((f) => f.id === e.id);
            const name = field ? partName(field) : "A part of the page";
            return (
              <li key={e.id} className="cm-change">
                <div className="cm-row">
                  <strong>{name}</strong>
                  <button type="button" className="cm-link" disabled={busy} onClick={() => onPutBack(e)}>
                    Put back<span className="af-sr">: {name}</span>
                  </button>
                </div>
                <ThenNow kind={field?.kind} was={field?.value ?? e.was} now={e.now} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p>Nothing on the page is changed. You can still send a note.</p>
      )}
      <NoteField label="Note for your designer (optional)" hint="Anything you can’t change yourself: a colour, a button, a new part." value={note} onChange={onNote} />
    </>
  );
}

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
function SideDialog({ title, startAt, foot, onClose, children }: { title: string; startAt?: string; foot?: (close: () => void) => React.ReactNode; onClose: () => void; children: React.ReactNode }) {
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
