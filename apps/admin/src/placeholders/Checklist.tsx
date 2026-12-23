/**
 * F046: the builder's "To replace" list and the watcher that clears a mark
 * once its words or photo are replaced. Both live inside Puck. F137: the
 * list also holds the words that show on every page (header, top bar, footer).
 */
import { blockName, clearEditedPlaceholders, findPlaceholders, placeholderSummary, unmarkPlaceholder, type Placeholder } from "@crust/blocks";
import { createUsePuck, useGetPuck, type Data } from "@puckeditor/core";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { focusWhenDrawn, visible } from "../app-frame/open-place";
import { setStudioFull } from "../app-frame/studio";
import { focusBlock, select } from "../keyboard/KeyboardEditing";
import { useEveryPage } from "./every-page";

const usePuckSelector = createUsePuck();
const useContent = () => usePuckSelector((s) => s.appState.data.content);

/** Clears marks of words and photos you've just replaced. Renders nothing. */
export function PlaceholderWatcher() {
  const content = useContent();
  const getPuck = useGetPuck();
  const previous = useRef(content);
  useEffect(() => {
    const before = previous.current;
    previous.current = content;
    if (before === content) return;
    const next = clearEditedPlaceholders(before, content);
    if (next === content) return;
    previous.current = next;
    const puck = getPuck();
    // Part of the same edit: no separate undo step.
    puck.dispatch({ type: "setData", data: { ...(puck.appState.data as Data), content: next } });
  }, [content, getPuck]);
  return null;
}

function itemText(p: Placeholder): string {
  return `${blockName(p.type)}${p.preview ? ` ${p.preview}` : ""}`;
}

/** One thing to replace: what it is, Change (goes to it) and Keep as is. */
function Item({ text, detail, name, onChange, onKeep }: { text: string; detail: string; name: string; onChange: () => void; onKeep?: () => void }) {
  return (
    <li>
      <span className="ph-what">
        <strong>{text}</strong>
        <span>{detail}</span>
      </span>
      <span className="ph-actions">
        <button type="button" className="ph-link" data-ph-change aria-label={`Change ${name}`} onClick={onChange}>
          Change
        </button>
        {onKeep ? (
          <button type="button" className="ph-link" aria-label={`Keep as is: ${name}`} onClick={onKeep}>
            Keep as is
          </button>
        ) : null}
      </span>
    </li>
  );
}

function Group({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section className="ph-group" aria-labelledby={id}>
      <h3 id={id}>{title}</h3>
      {note}
      <ul>{children}</ul>
    </section>
  );
}

/** "To replace (6)" in the builder's top bar; hidden when there's nothing left. */
export function PlaceholderChecklist() {
  const content = useContent();
  const getPuck = useGetPuck();
  const items = findPlaceholders(content);
  const every = useEveryPage();
  const count = every.count + items.reduce((n, p) => n + p.fields.length, 0);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const hadItems = useRef(count > 0);

  useEffect(() => {
    if (count > 0) hadItems.current = true;
    else if (hadItems.current && open) setDone(true);
  }, [count, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (count === 0 && !done) return null;

  const keep = (p: Placeholder) => {
    const puck = getPuck();
    const data = puck.appState.data as Data;
    puck.dispatch({ type: "setData", data: { ...data, content: unmarkPlaceholder(data.content, p.id) }, recordHistory: true });
    stayInList();
  };
  // Focus stays in the list: the next item, or the heading when it's the last.
  const stayInList = () => requestAnimationFrame(() => (panelRef.current?.querySelector<HTMLElement>("[data-ph-change]") ?? panelRef.current?.querySelector<HTMLElement>("h2"))?.focus());
  // On a phone the list would cover the field it leads to.
  const makeRoom = () => {
    if (window.matchMedia?.("(max-width: 639.98px)").matches) setOpen(false);
  };
  const change = (p: Placeholder) => {
    makeRoom();
    setStudioFull(false);
    select(getPuck, p.id);
    focusBlock(p.id);
    // Its settings open in the sidebar: the keyboard goes on to the field, when it is a plain one that is showing.
    const names = p.fields.map((f) => `.af-section-settings :is(input:not([type="hidden"]), textarea)[name="${CSS.escape(f.field)}"]`).join(", ");
    setTimeout(() => focusWhenDrawn(() => visible(names)), 50);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="crust-header-link ph-button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen((v) => !v);
          setDone(false);
        }}
      >
        {count ? (
          <>
            To replace <span className="ph-count">{count}</span>
          </>
        ) : (
          "All replaced"
        )}
      </button>
      {open ? (
        <div className="ph-panel" id={id} ref={panelRef} role="region" aria-labelledby={`${id}-h`}>
          <h2 id={`${id}-h`} tabIndex={-1}>
            {count ? placeholderSummary(count) : "All replaced"}
          </h2>
          {count ? (
            <>
              <p className="ph-help">
                These came with the template. Publishing waits until each is replaced with your own words or photos, or kept on purpose.
              </p>
              {every.items.length ? (
                <Group
                  title="On every page"
                  note={every.unsaved ? <p className="ph-help">Your header and footer changes aren't saved yet. Save them in the panel they're in.</p> : null}
                >
                  {every.items.map((i) => (
                    <Item
                      key={i.key}
                      text={i.text}
                      detail={i.detail}
                      name={`the ${i.name}`}
                      onChange={() => {
                        makeRoom();
                        every.change(i);
                      }}
                      onKeep={
                        i.words
                          ? () => {
                              every.keep(i);
                              stayInList();
                            }
                          : undefined
                      }
                    />
                  ))}
                </Group>
              ) : null}
              {items.length ? (
                <Group title="On this page">
                  {items.map((p) => (
                    <Item key={p.id} text={itemText(p)} detail={p.fields.map((f) => f.label).join(", ")} name={itemText(p)} onChange={() => change(p)} onKeep={() => keep(p)} />
                  ))}
                </Group>
              ) : null}
            </>
          ) : (
            <p className="ph-help" role="status">
              Nothing from the template is left on this page. Save it, and it's ready to publish.
              {every.unsaved ? " Save your header and footer changes too, in the panel they're in." : ""}
            </p>
          )}
        </div>
      ) : null}
    </>
  );
}
