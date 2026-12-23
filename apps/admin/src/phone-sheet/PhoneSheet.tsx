/**
 * F114 (Milestone 12, stage 8): on a phone the sidebar becomes a bottom sheet over the page. Tabs (Edit, Pages,
 * Publish) are always visible; two buttons make the sheet taller or shorter (Peek, Half, Full); Escape folds it to
 * Peek. The panel of the chosen tab is the only one drawn, and none at Peek, so what you can't see you can't Tab to.
 */
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { FrameIcon } from "../app-frame/icons";
import { sizeName, stepSize, TABS, type SheetSize, type SheetTab } from "./sheet";
import "./phone-sheet.css";

export interface PhoneSheetProps {
  tab: SheetTab;
  onTab: (tab: SheetTab) => void;
  size: SheetSize;
  onSize: (size: SheetSize) => void;
  /** The chosen tab's panel. */
  children: ReactNode;
  /** How many things a tab has to fix (Publish): shown as a dot with the number, and said as "Publish, 2 to fix". */
  todo?: Partial<Record<SheetTab, number>>;
  /** F141: the client's sheet has its own tabs (Edit, Pages, Send). */
  tabs?: typeof TABS;
}

export function PhoneSheet({ tab, onTab, size, onSize, children, todo = {}, tabs = TABS }: PhoneSheetProps) {
  const base = useId();
  const root = useRef<HTMLElement>(null);

  // The sheet is the phone's menu: the bottom bar steps aside while it is on screen.
  useEffect(() => {
    document.documentElement.setAttribute("data-phone-sheet", "");
    return () => document.documentElement.removeAttribute("data-phone-sheet");
  }, []);

  const tabsKey = (e: KeyboardEvent<HTMLElement>) => {
    const i = tabs.findIndex((t) => t.id === tab);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const to = tabs[(next + tabs.length) % tabs.length]!;
    onTab(to.id);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`#${CSS.escape(`${base}-${to.id}`)}`)?.focus());
  };

  const fold = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Escape" || size === "peek" || e.defaultPrevented) return;
    e.preventDefault();
    onSize("peek");
    // The panel is gone at Peek: the keyboard goes back to the tab.
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`#${CSS.escape(`${base}-${tab}`)}`)?.focus());
  };

  return (
    <section ref={root} className="ps" data-size={size} aria-label="Page tools" onKeyDown={fold}>
      <div className="ps-head">
        <span className="ps-grip" aria-hidden="true" />
        <div className="ps-row">
          <div role="tablist" aria-label="Page tools" className="ps-tabs" onKeyDown={tabsKey}>
            {tabs.map((t) => (
              <button
                key={t.id}
                id={`${base}-${t.id}`}
                type="button"
                role="tab"
                className="ps-tab"
                aria-label={todo[t.id] ? `${t.label}, ${todo[t.id]} to fix` : undefined}
                aria-selected={tab === t.id}
                aria-controls={size === "peek" ? undefined : `${base}-panel`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => {
                  onTab(t.id);
                  if (size === "peek") onSize("half");
                }}
              >
                {t.label}
                {todo[t.id] ? (
                  <span className="ps-badge" aria-hidden="true">
                    {todo[t.id]}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          <div className="ps-size" role="group" aria-label={`Panel height: ${sizeName[size]}`}>
            <button type="button" className="ps-size-button" aria-label="Show more" disabled={size === "full"} onClick={() => onSize(stepSize(size, 1))}>
              <FrameIcon name="up" size={18} />
            </button>
            <button type="button" className="ps-size-button" aria-label="Show less" disabled={size === "peek"} onClick={() => onSize(stepSize(size, -1))}>
              <FrameIcon name="down" size={18} />
            </button>
          </div>
        </div>
      </div>
      {size === "peek" ? null : (
        <div id={`${base}-panel`} role="tabpanel" className="ps-panel" tabIndex={0} aria-labelledby={`${base}-${tab}`}>
          {children}
        </div>
      )}
    </section>
  );
}
