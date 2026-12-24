/** F141: what an invited client sees when they sign in: their pages, or straight to the page when there is only one. */
import { useCallback, useEffect, useState } from "react";
import { ThemeToggle } from "../app-theme/ThemeToggle";
import { SignOutLink } from "../sign-out";
import { getMyPage, getMyPages, type ClientPageRow, type ClientWork, type SentState } from "./api";
import { ClientPage } from "./ClientPage";
import "../app-frame/app-frame.css";
import "./client.css";

export interface Me {
  id: string;
  name: string;
}
export const stateWords: Record<SentState, string> = {
  sent: "Sent. Your designer is looking.",
  returned: "Sent back with a note.",
  added: "Added to the page. It goes live when your designer publishes.",
  live: "Live. Visitors see your change.",
};
const hrefOf = (path: string) => `#/my-page?path=${encodeURIComponent(path)}`;
const pathInHash = () => (location.hash.startsWith("#/my-page?") ? new URLSearchParams(location.hash.slice(location.hash.indexOf("?"))).get("path") : null);

export function ClientApp({ person }: { person: Me }) {
  const [pages, setPages] = useState<ClientPageRow[] | null>(null);
  const [error, setError] = useState("");
  const [path, setPath] = useState(pathInHash);
  const [work, setWork] = useState<ClientWork | null>(null);

  const load = useCallback(async () => {
    setError("");
    const res = await getMyPages();
    if (res.ok) setPages(res.pages);
    else setError(res.error);
  }, []);
  // The list again after a page: what was sent there has changed since.
  useEffect(() => void (path === null && load()), [load, path]);
  useEffect(() => {
    const go = () => setPath(pathInHash());
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  useEffect(() => void (path !== null && !pages && load()), []); // eslint-disable-line react-hooks/exhaustive-deps

  const open = path ?? (pages?.length === 1 ? pages[0]!.path : null);
  const openPage = useCallback(async (at: string) => {
    setError("");
    setWork(null);
    const res = await getMyPage(at);
    if (res.ok) setWork(res);
    else setError(res.error);
  }, []);
  useEffect(() => void (open !== null && openPage(open)), [open, openPage]);
  useEffect(() => {
    document.title = work && open ? `${work.page.title || open} · ${work.site.name}` : "Your pages · cRust";
  }, [work, open]);

  if (open !== null && work && work.page.path === open) return <ClientPage key={open} person={person} work={work} many={(pages?.length ?? 1) > 1} pages={pages ?? []} hrefOf={hrefOf} />;
  return (
    <div className="cm-home">
      <header className="cm-bar">
        <p className="cm-where">{work?.site.name ?? "Your website"}</p>
        <span className="af-grow" />
        <SignOutLink className="cm-link" />
        <ThemeToggle />
      </header>
      <main className="cm-note-screen">
        {error ? (
          <>
            <h1>This didn’t open</h1>
            <p role="alert">{error}</p>
            <div className="cm-row">
              <button type="button" className="cm-button" onClick={() => void (open !== null ? openPage(open) : load())}>
                Try again
              </button>
              {path !== null ? (
                <a className="cm-button" href="#/">
                  All my pages
                </a>
              ) : null}
            </div>
          </>
        ) : !pages || open !== null ? (
          <p role="status">Opening your page…</p>
        ) : pages.length ? (
          <>
            <h1>Hello {person.name}</h1>
            <p>These are the pages you can change. Nothing goes live until your designer has seen it.</p>
            <ul className="cm-pages">
              {pages.map((p) => (
                <li key={p.path}>
                  <a className="cm-page" href={hrefOf(p.path)}>
                    <strong>{p.title || p.path}</strong>
                    <span className="cm-hint">{p.state ? stateWords[p.state] : p.path}</span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h1>Hello {person.name}</h1>
            <p>There are no pages for you yet. Ask your designer to pick one.</p>
          </>
        )}
      </main>
    </div>
  );
}
