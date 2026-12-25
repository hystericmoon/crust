/**
 * F150: the first screen after signing in: how the site is doing, what waits to go live, what is worth fixing.
 * Built from BoardUI's parts. No visitor numbers: cRust collects none.
 */
import type { MenuLink } from "@crust/blocks";
import { RiArrowRightLine, RiArticleFill, RiCheckLine, RiEditLine, RiExternalLinkLine, RiFileTextFill, RiImageFill, RiUploadCloud2Line } from "@remixicon/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { publishRuns } from "../api-client";
import { AppTopBar, useAppFrame } from "../app-frame/AppTopBar";
import { BoardScreen } from "../boardui/BoardScreen";
import { Button, ButtonLink } from "../boardui/button";
import { Chip } from "../boardui/chip";
import { Counter } from "../boardui/counter";
import { cx } from "../boardui/cx";
import { StatCards } from "../boardui/stat-cards";
import { StatusDot } from "../boardui/status-dot";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "../boardui/table";
import { loadMedia, useMedia } from "../media/store";
import { editHref } from "../pages-panel/format";
import { usePagesData } from "../pages-panel/usePagesData";
import { loadPostRows, type PostRow } from "../posts/store";
import { chooseLiveUrl } from "../publish/live-url";
import { openPublish } from "../publish/place";
import { PageThumb } from "../thumbs/Thumb";
import { UpdateBanner } from "../updates/UpdateNotice";
import { addressWords, inMenu, recentChanges, whenWords, worthFixing } from "./figures";

const inner = "rounded-xl bg-background-inner-default shadow-card";
const FIXES = 4;
const PAGES = 5;

function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-2xl bg-background-secondary-default p-2">
      <div className="flex min-h-9 items-center justify-between gap-2 ps-2 pt-1">
        <h2 className="text-headline-medium text-text-primary">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const Fact = ({ name, children }: { name: string; children: ReactNode }) => (
  <div>
    <dt className="text-body-2-medium text-text-secondary">{name}</dt>
    <dd className="text-body-medium text-text-primary">{children}</dd>
  </div>
);

export function Dashboard({ siteName, address, githubOn, round, menu }: { siteName: string; address: string; githubOn: boolean | null; round: number; menu: MenuLink[] }) {
  const { rows, error, changes, reload } = usePagesData(githubOn);
  const { pending } = useAppFrame();
  const media = useMedia();
  const [posts, setPosts] = useState<{ rows: PostRow[]; error?: string } | null>(null);
  const [reported, setReported] = useState<string | null>(null);

  // Publish saved, added or put something live.
  const seen = useRef(round);
  useEffect(() => {
    if (seen.current !== round) reload();
    seen.current = round;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);
  useEffect(() => {
    if (githubOn === null) return;
    let here = true;
    void loadPostRows(githubOn).then((r) => here && setPosts(r));
    if (githubOn) {
      void loadMedia();
      void publishRuns().then((r) => here && r.ok && setReported(r.liveUrl ?? null));
    }
    return () => void (here = false);
  }, [githubOn, round]);

  const live = chooseLiveUrl(reported, address);
  const published = changes?.lastPublish?.at ?? null;
  const photos = media.status === "ready" ? media.items : null;
  const home = rows?.find((r) => r.path === "/") ?? rows?.[0];
  const todo = worthFixing(rows ?? [], posts?.rows ?? [], photos ?? []);
  const log = recentChanges(rows ?? [], changes);
  const problem = error ?? posts?.error;
  const bare = photos?.filter((p) => !p.alt.trim()).length;
  const written = posts?.rows.filter((p) => p.inRepo && !p.localChanges).length;

  return (
    <div className="st">
      <AppTopBar where={<h1 className="af-title" tabIndex={-1}><span className="pg-sr">{siteName}: </span>Dashboard</h1>} />
      <main>
        <BoardScreen className="mx-auto flex w-full max-w-[1360px] flex-col gap-4 p-3 pb-10 sm:p-5 bg-background-full">
          <UpdateBanner />
          {problem ? (
            <div role="alert" className={cx(inner, "flex flex-wrap items-center justify-between gap-3 p-4 text-body-medium text-text-primary")}>
              {problem}
              <Button variant="secondary" onClick={reload}>Try again</Button>
            </div>
          ) : null}

          <section aria-label="Your site" className="grid gap-2 rounded-2xl bg-background-secondary-default p-2 md:grid-cols-[1.35fr_1fr]">
            <div className="overflow-hidden rounded-xl">{home ? <PageThumb row={home} /> : <div className="aspect-[16/10]" />}</div>
            <div className={cx(inner, "flex flex-col gap-5 p-5")}>
              <p className="flex items-center gap-2 text-body-medium text-text-secondary">
                {live ? <><StatusDot />Your site is live</> : "Your site isn’t live yet"}
              </p>
              <div>
                <p className="text-title-1-medium text-text-primary">{siteName}</p>
                {live ? <p className="break-words text-body-regular text-text-secondary">{addressWords(live)}</p> : null}
              </div>
              <dl className="grid grid-cols-2 gap-4">
                <Fact name="Last published">{whenWords(published) || (changes && !changes.lastPublish ? "Never" : "Not known")}</Fact>
                <Fact name="Not live yet">{pending === null ? "Not known" : pending === 0 ? "Nothing" : pending === 1 ? "1 change" : `${pending} changes`}</Fact>
              </dl>
              <div className="mt-auto flex flex-wrap gap-2">
                {home ? <ButtonLink data-press variant="secondary" leadingIcon={RiEditLine} href={editHref(home.path)}>{`Edit ${home.title}`}</ButtonLink> : null}
                {live ? <ButtonLink data-press variant="ghost" leadingIcon={RiExternalLinkLine} href={live} target="_blank" rel="noreferrer">View site<span className="pg-sr"> (opens a new tab)</span></ButtonLink> : null}
                {pending ? <Button variant="ghost" trailingIcon={RiArrowRightLine} onClick={() => openPublish()}>See what changed</Button> : null}
              </div>
            </div>
          </section>

          <section aria-label="In numbers" className="bui-figures">
            <StatCards
              variant="footer"
              stats={[
                { icon: RiFileTextFill, label: "Pages", value: rows ? String(rows.length) : "–", caption: "In the menu", delta: rows ? String(inMenu(rows, menu)) : "–", deltaColor: "neutral", tone: "blue" },
                { icon: RiArticleFill, label: "Posts", value: posts ? String(posts.rows.length) : "–", caption: "Saved to your site", delta: written === undefined ? "–" : String(written), deltaColor: "neutral", tone: "purple" },
                { icon: RiImageFill, label: "Photos", value: photos ? String(photos.length) : "–", caption: "No description", delta: bare === undefined ? "–" : String(bare), deltaColor: "neutral", tone: "orange" },
                { icon: RiUploadCloud2Line, label: "Not live yet", value: pending === null ? "–" : String(pending), caption: "Published", delta: published ? new Date(published).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "–", deltaColor: "neutral", tone: "emerald" },
              ]}
            />
          </section>

          <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
            <Card title="Recent changes">
              {log.length ? (
                <>
                <ul className={cx(inner, "px-4 sm:hidden")}>
                  {log.map((c) => (
                    <li key={c.key} className="flex items-center justify-between gap-3 border-b border-border-table py-3 last:border-b-0">
                      <div className="min-w-0">
                        {c.href ? <a href={c.href} className="text-body-medium text-text-primary underline underline-offset-4">{c.name}</a> : <p className="text-body-medium text-text-primary">{c.name}</p>}
                        <p className="text-body-2-medium text-text-secondary">{[c.what, whenWords(c.when)].filter(Boolean).join(" · ")}</p>
                      </div>
                      {c.live === null ? null : <Chip color={c.live ? "lime" : "yellow"}>{c.live ? "Live" : "Not live yet"}</Chip>}
                    </li>
                  ))}
                </ul>
                <div className={cx(inner, "hidden overflow-hidden px-2 sm:block")}>
                  <Table aria-label="Recent changes">
                    <TableHeader>
                      <TableColumn isRowHeader>What</TableColumn>
                      <TableColumn>Change</TableColumn>
                      <TableColumn>When</TableColumn>
                      <TableColumn>Status</TableColumn>
                    </TableHeader>
                    <TableBody>
                      {log.map((c) => (
                        <TableRow key={c.key} id={c.key}>
                          <TableCell>
                            <span className="flex flex-col">
                              {c.href ? <a href={c.href} className="rounded text-body-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring">{c.name}</a> : <span>{c.name}</span>}
                              <span className="text-body-2-medium text-text-secondary">{c.kind}</span>
                            </span>
                          </TableCell>
                          <TableCell>{c.what}</TableCell>
                          <TableCell><span className="whitespace-nowrap">{whenWords(c.when)}</span></TableCell>
                          <TableCell>{c.live === null ? null : <Chip color={c.live ? "lime" : "yellow"}>{c.live ? "Live" : "Not live yet"}</Chip>}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                </>
              ) : (
                <p className={cx(inner, "p-4 text-body-regular text-text-secondary")}>{rows ? "Changes you make to your site show here." : "Loading…"}</p>
              )}
            </Card>

            <Card title="Worth fixing" action={todo.length ? <Counter className="me-2">{todo.length}</Counter> : undefined}>
              {todo.length ? (
                <ul className="flex flex-col gap-2">
                  {todo.slice(0, FIXES).map((t) => (
                    <li key={t.key} className={cx(inner, "flex items-center gap-3 p-3")}>
                      <div className="min-w-0 flex-1">
                        <p className="text-body-medium text-text-primary">{t.title}</p>
                        <p className="text-body-2-medium text-text-secondary">{t.why}</p>
                      </div>
                      <ButtonLink data-press variant="secondary" size="small" href={t.href} aria-label={`${t.action}: ${t.title}`}>{t.action}</ButtonLink>
                    </li>
                  ))}
                  {todo.length > FIXES ? <li className="px-3 py-1 text-body-2-medium text-text-secondary">{`And ${todo.length - FIXES} more`}</li> : null}
                </ul>
              ) : (
                <p className={cx(inner, "flex items-center gap-2 p-4 text-body-regular text-text-secondary")}>
                  {rows && posts ? <><RiCheckLine className="size-5 shrink-0" aria-hidden />Nothing to fix. Well kept.</> : "Loading…"}
                </p>
              )}
            </Card>
          </div>

          <Card title="Your pages" action={<ButtonLink data-press variant="ghost" size="small" trailingIcon={RiArrowRightLine} href="#/pages">All pages</ButtonLink>}>
            <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
              {(rows ?? []).slice(0, PAGES).map((p) => (
                <li key={p.path}>
                  <a href={editHref(p.path)} className={cx(inner, "block p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring")}>
                    <span className="block overflow-hidden rounded-lg"><PageThumb row={p} /></span>
                    <span className="block px-1.5 py-2 text-body-medium text-text-primary"><span className="pg-sr">Edit </span>{p.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </BoardScreen>
      </main>
    </div>
  );
}
