import { RiArrowDownSLine, RiArrowRightSLine } from "@remixicon/react";
import type { DeletedPage } from "../api-client";
import { Button } from "../boardui/button";
import { cx } from "../boardui/cx";
import { inner, panel, Problem } from "../browse/parts";
import { useState } from "react";
import type { PageAction } from "../pages/PageActions";
import { formatDate } from "./format";

/**
 * F019: a quiet, collapsed list. Restoring is rare and safe (the page comes
 * back exactly as it was, nothing is overwritten), so no confirmation step.
 */
export function RecentlyDeleted({ pages, onRestore }: { pages: DeletedPage[]; onRestore: (page: DeletedPage) => PageAction }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const restore = async (d: DeletedPage) => {
    if (busy) return;
    setBusy(d.path);
    setError(null);
    const failed = await onRestore(d);
    setBusy(null);
    if (failed) setError(failed);
  };

  return (
    <section className={cx(panel, "flex flex-col gap-2")} aria-labelledby="deleted-h">
      <h2 id="deleted-h">
        <Button variant="ghost" leadingIcon={open ? RiArrowDownSLine : RiArrowRightSLine} aria-expanded={open} aria-controls="deleted-list" onClick={() => setOpen((o) => !o)}>
          {`Recently deleted (${pages.length})`}
        </Button>
      </h2>
      <div id="deleted-list" hidden={!open}>
        <p className="px-2 pb-2 text-body-regular text-text-secondary">Pages deleted from the builder. Restoring brings a page back at its old address, as it was.</p>
        {error ? <Problem>{error}</Problem> : null}
        <ul className="flex flex-col gap-1">
          {pages.map((d) => (
            <li key={d.path} className={cx(inner, "flex items-center justify-between gap-3 p-3")}>
              <span className="flex min-w-0 flex-col">
                <span className="text-body-medium text-text-primary wrap-anywhere">{d.title}</span>
                <span className="text-body-2-medium text-text-secondary wrap-anywhere">{`${d.path} · Deleted ${formatDate(d.deletedAt)}`}</span>
              </span>
              <Button variant="secondary" className="shrink-0" onClick={() => restore(d)} aria-disabled={busy !== null || undefined}>
                {busy === d.path ? "Restoring…" : "Restore"}
                <span className="pg-sr"> {d.title}</span>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
