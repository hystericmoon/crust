/** F140 on the phone: the versions are in the sheet; then or now takes the place of the page behind it. */
import type { Page } from "@crust/blocks";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FrameIcon } from "../app-frame/icons";
import type { PreviewSite } from "../phone-sheet/PagePreview";
import { ComparePages, DifferenceLines, SideSwitch, type Side } from "./Compare";
import { usePageHistory } from "./store";
import { useCompare } from "./use-compare";
import { VersionList } from "./VersionList";
import "./history.css";

export function PhoneHistory({ page, preview, host, onClose, onBringBack }: {
  page: Page;
  preview: PreviewSite;
  /** Where the page is drawn, above the sheet. */
  host: HTMLElement | null;
  onClose: () => void;
  onBringBack: (version: Page, time: string) => void;
}) {
  const history = usePageHistory(page.path, 0);
  const compare = useCompare(history, page);
  const [side, setSide] = useState<Side>("then");
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);
  return (
    <div className="ps-tab-body qe-main hi-phone">
      <div className="hi-phone-head">
        <button type="button" className="qe-button hi-phone-back" onClick={onClose}>
          <FrameIcon name="back" size={16} /> Edit
        </button>
        <h2 className="ps-h" ref={title} tabIndex={-1}>
          History
        </h2>
      </div>
      <VersionList
        history={history}
        selected={compare.picked?.id ?? null}
        onPick={compare.pick}
        after={
          compare.differences.length ? (
            <div className="hi-phone-lines">
              <DifferenceLines
                list={compare.differences}
                shown={3}
                onShow={(d) => {
                  if (side === "then" ? !d.then : !d.now) setSide(side === "then" ? "now" : "then");
                  compare.show(d);
                }}
              />
            </div>
          ) : null
        }
      />
      <div className="ps-foot hi-phone-foot">
        <p role="status" className="hi-count">
          {compare.said}
        </p>
        {compare.failed ? (
          <button type="button" className="qe-button" onClick={compare.retry}>
            Try again
          </button>
        ) : null}
        {compare.unknown ? <p className="hi-note">This version has a block Crust no longer uses, so it can’t be brought back.</p> : null}
        {compare.canBringBack ? (
          <button type="button" className="qe-button qe-primary" aria-label={`Bring back the version from ${compare.time}`} onClick={() => onBringBack(compare.then!, compare.time)}>
            Bring back
          </button>
        ) : null}
      </div>
      {host
        ? createPortal(
            <section className="hi-phone-stage" aria-label="Then and now">
              {compare.then ? <SideSwitch side={side} onSide={setSide} both={false} /> : null}
              <ComparePages heading="h2" preview={preview} then={compare.then} now={page} time={compare.time} differences={compare.differences} side={side} target={compare.target} />
            </section>,
            host,
          )
        : null}
    </div>
  );
}
