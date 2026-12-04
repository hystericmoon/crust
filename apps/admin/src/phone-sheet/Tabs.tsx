/** F114: the bottom sheet's Pages and Publish panels. Edit is Quick edit's own form (QuickEdit.tsx). */
import type { ReactNode } from "react";
import { plural, type Check } from "../publish-sidebar/checks";
import { editHref } from "../pages-panel/format";

/** Pages: every page as a row at least 44 px tall; the open one is marked, not only coloured. */
export function PagesTab({ pages, current, fullBuilder }: { pages: { path: string; title: string }[]; current: string; fullBuilder: string }) {
  return (
    <div className="ps-tab-body">
      <h2 className="ps-h">Pages</h2>
      <ul className="ps-pages">
        {pages.map((p) => (
          <li key={p.path}>
            <a className="ps-page" href={editHref(p.path)} aria-current={p.path === current ? "page" : undefined}>
              <span className="ps-page-title">{p.title || p.path}</span>
              <span className="ps-page-path">{p.path}</span>
              {p.path === current ? <span className="ps-page-here">Open now</span> : null}
            </a>
          </li>
        ))}
      </ul>
      <p className="ps-note">Photos, colours, the menu and settings are on the pages screen. To move, add or remove sections, use the full builder, best on a computer.</p>
      <div className="ps-links">
        <a className="ps-link" href="#/">
          All pages and settings
        </a>
        <a className="ps-link" href={fullBuilder}>
          Full builder
        </a>
      </div>
    </div>
  );
}

export interface PublishTabProps {
  checks: Check[];
  githubOn: boolean;
  busy: boolean;
  /** Saves, then starts publishing. */
  onPublish: () => void;
  /** Takes you to the field a check is about. */
  onFix: (check: Check) => void;
  /** The shared status line (the same one Edit shows). */
  status: ReactNode;
}

/** Publish: this page's checks (a problem first, each with Fix), then Save and publish. */
export function PublishTab({ checks, githubOn, busy, onPublish, onFix, status }: PublishTabProps) {
  const problems = checks.filter((c) => !c.ok).length;
  return (
    <div className="ps-tab-body">
      <h2 className="ps-h">Publish</h2>
      <p className={problems ? "ps-summary is-todo" : "ps-summary is-ready"}>
        {problems ? `${plural(problems, "thing")} to fix before publishing.` : "This page is ready to publish."}
      </p>
      <ul className="ps-checks">
        {checks.map((c) => (
          <li key={c.key} className={c.ok ? "ps-check is-ok" : "ps-check is-todo"}>
            <span className="ps-mark" aria-hidden="true">
              {c.ok ? "✓" : "!"}
            </span>
            <span className="ps-check-text">
              <strong>
                {c.title}
                <span className="af-sr">{c.ok ? ": passes." : ": to fix."}</span>
              </strong>
              <small>{c.detail}</small>
            </span>
            {c.fix ? (
              <button type="button" className="ps-fix" aria-label={c.fixLabel} onClick={() => onFix(c)}>
                Fix
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {githubOn ? (
        <div className="ps-foot">
          <p className="ps-status" role="status" aria-live="polite">
            {status}
          </p>
          <button
            type="button"
            className="ps-primary"
            disabled={busy}
            aria-describedby={problems ? "ps-publish-why" : undefined}
            onClick={() => {
              // With things to fix the button leads to the first one instead of starting a publish that would stop.
              const first = checks.find((c) => !c.ok && c.fix);
              if (problems && first) onFix(first);
              else onPublish();
            }}
          >
            {problems ? "Go to the first fix" : "Save and publish"}
          </button>
          {problems ? (
            <p id="ps-publish-why" className="ps-note">
              Publishing stops on these, so fix them first. Your changes are already kept in this browser.
            </p>
          ) : null}
        </div>
      ) : (
        <p className="ps-note">Publishing isn't switched on in this copy of Crust yet. Your changes are kept in this browser.</p>
      )}
    </div>
  );
}
