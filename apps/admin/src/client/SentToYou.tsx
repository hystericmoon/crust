/**
 * F141: what clients sent, above Publish. Each page they changed opens beside it: then and now for every part, and what
 * to do with it. Nothing a client writes is on the site until it is added here.
 */
import type { Page } from "@crust/blocks";
import { useEffect, useId, useRef, useState } from "react";
import { getPage } from "../api-client";
import { versionTime } from "../history/sittings";
import { getLocalDraft, saveLocalDraft } from "../pages/store";
import { publishNow } from "../publish/PublishPanel";
import { addChanges, returnChanges, type SentToOwner } from "./api";
import { ThenNow } from "./Changes";
import { applyEdits, reviewEdits, type ClientEdit, type ReviewLine } from "./edits";
import { loadPeople, usePeople } from "./people-store";
import { NoteField, SideDialog } from "./SideDialog";
import { partName } from "./surface";

/** The page open in an editor right now: its next save would otherwise put the old words back. */
export interface OpenPage {
  path: string;
  apply: (edits: ClientEdit[]) => void;
}

export interface SentToYouProps {
  level?: 2 | 3;
  open?: OpenPage;
  onAdded?: () => void;
  /** What "Add and publish" does after adding; the Publish panel's own button unless given. */
  onPublish?: () => void;
}

const keyOf = (r: SentToOwner) => `${r.person.id} ${r.path}`;
const parts = (n: number) => (n === 1 ? "1 part" : `${n} parts`);

export function SentToYou({ level = 2, open, onAdded, onPublish = publishNow }: SentToYouProps) {
  const { requests, status, error, people } = usePeople();
  const [looking, setLooking] = useState<SentToOwner | null>(null);
  const [said, setSaid] = useState("");
  const box = useRef<HTMLElement>(null);
  const id = useId();
  useEffect(() => {
    void loadPeople();
    // Someone may have sent something while this tab was away.
    const back = () => {
      if (document.visibilityState === "visible") void loadPeople();
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, []);

  const added = (r: SentToOwner, page: Page, edits: ClientEdit[], publish: boolean) => {
    if (open?.path === r.path) open.apply(edits);
    else {
      const draft = getLocalDraft(r.path);
      // Your own changes that only this browser has stay, with theirs on top.
      if (draft) saveLocalDraft(draft.savedToGitHub ? page : applyEdits(draft.page, edits), draft.savedToGitHub);
    }
    setSaid(`Added to ${r.title}.${publish ? "" : " It goes live the next time you publish."}`);
    void loadPeople();
    onAdded?.();
    if (publish) requestAnimationFrame(() => onPublish());
    else focusHere();
  };
  // The row that was pressed is gone: the heading keeps the keyboard's place.
  const focusHere = () => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>("[tabindex='-1']")?.focus());

  if (!requests.length && !said && !(status === "error" && people.length)) return null;
  const H = `h${level}` as "h2" | "h3";
  return (
    <section className="cm-sent" aria-labelledby={id} ref={box}>
      <H id={id} className="cm-sent-title" tabIndex={-1}>
        Sent to you
      </H>
      <p className="cm-said" role="status">
        {said}
      </p>
      {status === "error" ? (
        <p className="cm-problem">
          {error}{" "}
          <button type="button" className="cm-link" onClick={() => void loadPeople()}>
            Try again
          </button>
        </p>
      ) : null}
      {requests.length ? (
        <ul className="cm-changes">
          {requests.map((r) => (
            <li key={keyOf(r)} className="cm-change cm-request">
              <p className="cm-request-what">
                <strong>
                  {r.person.name}: {r.title}
                </strong>
                <span className="cm-hint">
                  {r.edits.length ? `${parts(r.edits.length)} changed` : "Only a note"} · {versionTime(r.sentAt)}
                </span>
              </p>
              {r.note ? <blockquote className="cm-quote cm-words">{r.note}</blockquote> : null}
              <button type="button" className="cm-button" onClick={() => setLooking(r)} aria-label={`Look at it: ${r.person.name}, ${r.title}`}>
                Look at it
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {looking ? (
        <Review
          request={looking}
          onClose={() => setLooking(null)}
          onAdded={(page, edits, publish) => added(looking, page, edits, publish)}
          onReturned={() => {
            setSaid(`Sent back to ${looking.person.name}. They see your note the next time they open the page.`);
            void loadPeople();
            focusHere();
          }}
        />
      ) : null}
    </section>
  );
}

type Choice = "take" | "keep";

function Review({ request: r, onClose, onAdded, onReturned }: { request: SentToOwner; onClose: () => void; onAdded: (page: Page, edits: ClientEdit[], publish: boolean) => void; onReturned: () => void }) {
  const [lines, setLines] = useState<ReviewLine[] | null>(null);
  const [problem, setProblem] = useState("");
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  /** They changed or took back what is shown here: only closing is left. */
  const [stale, setStale] = useState(false);
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  const who = r.person.name;

  const look = async () => {
    setProblem("");
    const res = await getPage(r.path);
    if (res.ok) setLines(reviewEdits(res.page, r.edits));
    else setProblem(res.error);
  };
  useEffect(() => {
    void look();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const conflicts = (lines ?? []).filter((l) => l.state === "conflict");
  const going = (lines ?? []).filter((l) => l.state === "ready" || (l.state === "conflict" && choices[l.id] === "take"));

  const failed = async (res: { error: string; changed?: boolean }) => {
    setBusy(false);
    setProblem(res.error);
    if (!res.changed) return;
    // Either the page moved on (new choices to make) or the request did.
    setStale(true);
    void loadPeople();
  };
  const add = async (publish: boolean, close: () => void) => {
    const open = conflicts.find((l) => !choices[l.id]);
    if (open) {
      setProblem("Choose which words stay in the part you both changed.");
      body.current?.querySelector<HTMLElement>(`[data-line="${CSS.escape(open.id)}"] input`)?.focus();
      return;
    }
    setBusy(true);
    setProblem("");
    const by = (c: Choice) => conflicts.filter((l) => choices[l.id] === c).map((l) => l.id);
    const res = await addChanges(r, by("take"), by("keep"));
    if (!res.ok) return void failed(res);
    close();
    onAdded(res.page, going.map(({ id, was, now }) => ({ id, was, now })), publish);
  };
  const sendBack = async (close: () => void) => {
    if (!reply?.trim()) {
      setProblem("Write what should be different, so they know what to do.");
      body.current?.querySelector<HTMLElement>("textarea")?.focus();
      return;
    }
    setBusy(true);
    setProblem("");
    const res = await returnChanges(r, reply);
    if (!res.ok) return void failed(res);
    close();
    onReturned();
  };

  const foot = (close: () => void) => (
    <>
      {problem ? (
        <p className="cm-problem" role="alert">
          {problem}
        </p>
      ) : null}
      {stale ? (
        <button type="button" className="cm-button" onClick={close}>
          Close and look again
        </button>
      ) : reply !== null ? (
        <div className="cm-row">
          <button type="button" className="cm-button cm-primary" disabled={busy} onClick={() => void sendBack(close)}>
            {busy ? "Sending…" : `Send back to ${who}`}
          </button>
          <button
            type="button"
            className="cm-link"
            onClick={() => {
              setReply(null);
              setProblem("");
            }}
          >
            Cancel
          </button>
        </div>
      ) : (
        <>
          {going.length ? (
            <>
              <button type="button" className="cm-button cm-sun" disabled={busy} aria-describedby={`${id}-live`} onClick={() => void add(true, close)}>
                {busy ? "Adding…" : "Add and publish"}
              </button>
              <p id={`${id}-live`} className="cm-hint">
                Publishing covers the whole site: your own saved changes go live too.
              </p>
            </>
          ) : null}
          <div className="cm-row">
            <button type="button" className="cm-button" disabled={busy || !lines} onClick={() => void add(false, close)}>
              {going.length || conflicts.some((l) => !choices[l.id]) ? "Add to the page only" : "Mark as done"}
            </button>
            <button
              type="button"
              className="cm-button"
              disabled={busy}
              onClick={() => {
                setReply("");
                setProblem("");
                requestAnimationFrame(() => body.current?.querySelector<HTMLElement>("textarea")?.focus());
              }}
            >
              Send back…
            </button>
          </div>
        </>
      )}
    </>
  );

  return (
    <SideDialog title={`${who}: ${r.title}`} foot={foot} onClose={onClose}>
      <div className="cm-review" ref={body}>
        {reply !== null ? <NoteField label={`Note for ${who}`} hint="What should be different? Their changes stay as they are, so they can go on from there." value={reply} onChange={setReply} /> : null}
        {r.note ? (
          <div>
            <h3 className="cm-part">{who} wrote</h3>
            <blockquote className="cm-quote cm-words">{r.note}</blockquote>
          </div>
        ) : null}
        {!lines && !problem ? <p className="cm-hint">Loading the page…</p> : null}
        {lines?.length ? (
          <ul className="cm-changes">
            {lines.map((l) => (
              <li key={l.id} className="cm-change" data-line={l.id}>
                <h3 className="cm-part">{l.field ? partName(l.field) : "A part that isn’t on the page any more"}</h3>
                {l.state === "conflict" ? (
                  <Conflict line={l} who={who} choice={choices[l.id]} onChoice={(c) => setChoices((all) => ({ ...all, [l.id]: c }))} />
                ) : (
                  <ThenNow kind={l.field?.kind} was={l.was} now={l.now} />
                )}
                {l.state === "done" ? <p className="cm-hint">The page says this already.</p> : null}
                {l.state === "gone" ? <p className="cm-hint">You removed this part, so this change is left out.</p> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </SideDialog>
  );
}

/** Both sides changed the same part: both are shown, and one is picked. Nothing is picked beforehand, so nobody's words are lost by habit. */
function Conflict({ line, who, choice, onChoice }: { line: ReviewLine; who: string; choice: Choice | undefined; onChoice: (c: Choice) => void }) {
  const name = useId();
  const option = (c: Choice, label: string) => (
    <label className="cm-check">
      <input type="radio" name={name} checked={choice === c} onChange={() => onChoice(c)} />
      {label}
    </label>
  );
  return (
    <fieldset className="cm-choice">
      <legend>You both changed this. Which one stays?</legend>
      <ThenNow kind={line.field?.kind} was={line.current} now={line.now} wasLabel="The page" nowLabel={who} />
      <div className="cm-row cm-start">
        {option("keep", "Keep the page’s")}
        {option("take", `Take ${who}’s`)}
      </div>
    </fieldset>
  );
}
