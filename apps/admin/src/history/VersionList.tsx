/** F140: the versions of a page as ordinary buttons, one per sitting; an entry opens to show the saves inside it. */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { PageVersion } from "../api-client";
import { FrameIcon } from "../app-frame/icons";
import { differences, summary } from "./differences";
import { groupSittings, versionTime, type Sitting } from "./sittings";
import type { PageHistory } from "./store";

const STEP = 10;

/** What a save (or a sitting) changed: its page against the page before it. */
function useWords(history: PageHistory, version: PageVersion, before: PageVersion | undefined): string {
  const base = before ? { id: before.id, at: before.at } : version.parent ? { id: version.parent, at: version.at } : null;
  useEffect(() => {
    history.want(version.id, version.at);
    if (base) history.want(base.id, base.at);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, version.id, base?.id]);
  const now = history.pageAt(version.id);
  const was = base ? history.pageAt(base.id) : undefined;
  const [a, b] = [was?.state === "ready" ? was.page : null, now?.state === "ready" ? now.page : null];
  return useMemo(() => {
    if (now?.state === "missing") return "Couldn’t read this version";
    if (!b) return "…";
    // Nothing before it: the site's start, or an address that didn't exist yet.
    if (!base || (was?.state === "missing" && !before)) return "First version of this page";
    if (was?.state === "missing") return "Changes not known";
    return a ? summary(differences(a, b)) : "…";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, b, now?.state, was?.state, base?.id, before]);
}

function Version({ history, version, before, time, tags, pressed, onPick, after }: {
  history: PageHistory;
  version: PageVersion;
  before: PageVersion | undefined;
  time: string;
  tags: string[];
  pressed: boolean;
  onPick: () => void;
  after?: ReactNode;
}) {
  const words = useWords(history, version, before);
  return (
    <>
      <button type="button" className="hi-version" aria-pressed={pressed} onClick={onPick}>
        <span className="hi-when">
          {time}
          {tags.map((t) => (
            <span key={t} className="hi-tag" data-tag={t === "Now" ? "now" : undefined}>
              {t}
            </span>
          ))}
        </span>
        <span className="hi-what">{words}</span>
      </button>
      {pressed ? after : null}
    </>
  );
}

function Entry({ history, sitting, before, first, selected, onPick, after }: {
  history: PageHistory;
  sitting: Sitting;
  before: PageVersion | undefined;
  first: boolean;
  selected: string | null;
  onPick: (v: PageVersion | null) => void;
  after?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(STEP);
  const [head, ...rest] = sitting.saves as [PageVersion, ...PageVersion[]];
  const { live } = history.list;
  const time = versionTime(head.date);
  const tags = [...(first ? ["Now"] : []), ...(head.id === live ? ["Live"] : rest.some((v) => v.id === live) ? ["Has the live version"] : [])];
  return (
    <li>
      <Version history={history} version={head} before={before} time={time} tags={tags} pressed={first ? selected === null : selected === head.id} onPick={() => onPick(first ? null : head)} after={after} />
      {rest.length ? (
        <button type="button" className="hi-open" aria-expanded={open} aria-label={`${rest.length} earlier ${rest.length === 1 ? "save" : "saves"}, ${time}`} onClick={() => setOpen(!open)}>
          <FrameIcon name={open ? "up" : "down"} size={14} /> {rest.length} earlier {rest.length === 1 ? "save" : "saves"}
        </button>
      ) : null}
      {open ? (
        <ul className="hi-saves" aria-label={`Saves before ${time}`}>
          {rest.slice(0, shown).map((v, i) => (
            <li key={v.id}>
              <Version history={history} version={v} before={rest[i + 1] ?? before} time={versionTime(v.date)} tags={v.id === live ? ["Live"] : []} pressed={selected === v.id} onPick={() => onPick(v)} after={after} />
            </li>
          ))}
          {rest.length > shown ? (
            <li>
              <button type="button" className="hi-link" onClick={() => setShown(shown + STEP)}>
                Show more saves
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </li>
  );
}

/** `selected`: a version's id, or null for the page as it is now. `after`: what comes right under the picked version. */
export function VersionList({ history, selected, onPick, after }: { history: PageHistory; selected: string | null; onPick: (v: PageVersion | null) => void; after?: ReactNode }) {
  const { list, busy } = history;
  const [shown, setShown] = useState(STEP);
  const sittings = useMemo(() => groupSittings(list.versions), [list.versions]);

  if (list.state === "loading") return <p className="hi-note" role="status">Loading versions…</p>;
  if (list.state === "off") {
    return (
      <div className="hi-empty">
        <h3>No versions here yet</h3>
        <p>This page is kept in this browser only. Crust keeps versions once saving is switched on.</p>
      </div>
    );
  }
  if (list.state === "error") {
    return (
      <div className="hi-empty" role="alert">
        <p>The versions couldn’t be loaded. {list.error}</p>
        <button type="button" className="af-panel-link" onClick={() => void history.reload()}>
          Try again
        </button>
      </div>
    );
  }
  if (list.versions.length < 2) {
    return (
      <div className="hi-empty">
        <h3>No earlier versions yet</h3>
        <p>Edit this page and Crust keeps a version here each time you work on it.</p>
      </div>
    );
  }
  const more = async () => {
    if (sittings.length <= shown && list.next) await history.more();
    setShown((n) => n + STEP);
  };
  return (
    <>
      <ul className="hi-list" aria-label="Versions, newest first">
        {sittings.slice(0, shown).map((s, i) => (
          <Entry key={s.key} history={history} sitting={s} before={sittings[i + 1]?.saves[0]} first={i === 0} selected={selected} onPick={onPick} after={after} />
        ))}
      </ul>
      {sittings.length > shown || list.next ? (
        <button type="button" className="af-panel-link hi-more" aria-disabled={busy} onClick={() => void more()}>
          {busy ? "Loading…" : "Show older versions"}
        </button>
      ) : null}
      {list.error ? <p className="hi-note" role="alert">{list.error}</p> : null}
    </>
  );
}
