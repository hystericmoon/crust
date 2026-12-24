/**
 * F096: the places in the editor's sidebar (Puck plugins). "This page": the
 * page drawn as boxes (F108) plus "+ Add section" (the Add by picture panel opens in the
 * same place, with a back arrow). Publish, in the page editor (F112).
 * F146: the editor is for one page; pages, posts, photos and settings are in the site menu, one Back away.
 */
import { blocksPlugin, createUsePuck, Puck, type Plugin } from "@puckeditor/core";
import { openLayoutGallery } from "../layouts/library";
import { useContext, useEffect, useRef, useState } from "react";
import { HISTORY_BUTTON, HistoryContext, HistoryPlace } from "../history/HistoryPlace";
import { FrameIcon } from "./icons";
import { isInlineEditing } from "../inline-text/store";
import { InLeftPanel } from "../page-first/PageFirst";
import { PageDrawing } from "../page-drawing/PageDrawing";
import { SettingsPath } from "../page-drawing/SettingsPath";
import { BackToPublish, PUBLISH_PLACE, PublishPlace, type PublishPlaceProps } from "../publish-sidebar/PublishPlace";

export interface RailOptions {
  /** F112: Publish in the sidebar (a second tab): the app's publish panel, and the site's default summary for search. */
  publish?: PublishPlaceProps;
}

const usePuck = createUsePuck();

export function railPlugins({ publish }: RailOptions = {}): Plugin[] {
  const blocks = blocksPlugin();
  /** F099: a picked block's settings, in plain fields, in the sidebar. F109: under the path (page › its sections › it). */
  function SectionSettings() {
    const item = usePuck((s) => s.selectedItem);
    const label = usePuck((s) => (item ? (s.config.components[item.type]?.label ?? item.type) : ""));
    const heading = useRef<HTMLHeadingElement>(null);
    // Opening the settings puts the focus on their name, so the change is heard. Later picks on the canvas keep the
    // focus there (the canvas's own keys keep working); a step in the path refocuses this heading itself.
    // Clicking words on the page starts typing in them: the focus belongs there, or the letters go nowhere.
    useEffect(() => {
      if (!isInlineEditing()) heading.current?.focus();
    }, []);
    return (
      <div className="af-place af-section-settings">
        <SettingsPath />
        <BackToPublish id={(item?.props?.id as string | undefined) ?? null} />
        <h2 className="af-panel-title pd-settings-title" ref={heading} tabIndex={-1}>
          {label} settings
        </h2>
        <InLeftPanel.Provider value={true}>
          <Puck.Fields wrapFields={false} />
        </InLeftPanel.Provider>
      </div>
    );
  }

  function ThisPage() {
    const picked = usePuck((s) => !!s.appState.ui.itemSelector);
    // F140: the page's earlier versions, only where the page has any to show (not for posts or shared sections).
    const hasHistory = useContext(HistoryContext) !== null;
    const [history, setHistory] = useState(false);
    useEffect(() => {
      if (picked) setHistory(false);
    }, [picked]);
    if (picked) return <SectionSettings />;
    if (history && hasHistory) {
      return (
        <HistoryPlace
          onClose={() => {
            setHistory(false);
            requestAnimationFrame(() => document.getElementById(HISTORY_BUTTON)?.focus());
          }}
        />
      );
    }
    return (
      <div className="af-place">
        <div className="hi-head">
          <h2 className="af-panel-title">This page</h2>
          {hasHistory ? (
            <button type="button" id={HISTORY_BUTTON} className="af-panel-link hi-open-button" onClick={() => setHistory(true)}>
              <FrameIcon name="history" size={14} /> History
            </button>
          ) : null}
        </div>
        <button
          type="button"
          className="af-panel-link af-add-section"
          onClick={() => openLayoutGallery(null)}
        >
          <FrameIcon name="add" size={14} /> Add section
        </button>
        <PageDrawing />
        <details className="af-addsec-elements">
          <summary>Add an element</summary>
          {blocks.render?.()}
        </details>
      </div>
    );
  }

  return [
    // "This page" keeps Puck's block list under the name "this-page" so drag-and-drop from the Add view still works.
    { ...blocks, name: "this-page", label: "This page", icon: <FrameIcon name="layers" size={18} />, render: () => <ThisPage /> },
    ...(publish ? [{ name: PUBLISH_PLACE, label: "Publish", icon: <FrameIcon name="publish" size={18} />, render: () => <PublishPlace {...publish} /> }] : []),
  ];
}
