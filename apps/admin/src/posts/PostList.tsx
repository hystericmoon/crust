/**
 * The Posts screen (F035): every post, newest first, with "New post", and
 * the blog list page's title and intro. Posts are edited in the builder
 * like pages and go live with the next Publish. F151: the list is beside the
 * chosen post, as on the Pages screen.
 */
import { defaultBlog, formatPostDate, isValidDate, isValidSlug, newPost, postLimits, postPath, slugFor, today, type BlogSettings } from "@crust/blocks";
import { useEffect, useId, useRef, useState, type ComponentProps, type FormEvent } from "react";
import { deletePost, getChanges, saveBlog, savePost, type PendingChanges } from "../api-client";
import { FrameIcon } from "../app-frame/icons";
import { AppTopBar } from "../app-frame/AppTopBar";
import { designScreenHref } from "../app-frame/SiteNav";
import { BoardScreen } from "../boardui/BoardScreen";
import { Button } from "../boardui/button";
import { Chip } from "../boardui/chip";
import { cx } from "../boardui/cx";
import { Input } from "../boardui/input";
import { SearchField } from "../boardui/search-field";
import { SegmentedControl, SegmentedControlItem } from "../boardui/segmented-control";
import { Textarea } from "../boardui/textarea";
import { useBrowse } from "../browse/browse";
import { Before, Beside, Detail, field, inner, link, MenuItem, MenuLinkItem, panel, Problem, Row, Said, screenBox } from "../browse/parts";
import { DropdownDivider } from "../boardui/dropdown";
import { ConfirmDelete, focusAfterDialog } from "../pages/PageActions";
import { FIND_FROM } from "../pages/list-view";
import { PostThumb, usePostDrawing } from "../thumbs/Thumb";
import { matchesPost, onSite, postStatus, type PostStatus } from "./status";
import { loadPostRows, removeLocalPost, saveLocalPost, type PostRow } from "./store";

export const postEditHref = (slug: string) => `#/post?slug=${encodeURIComponent(slug)}`;

export interface NewPostErrors {
  title?: string;
  slug?: string;
  date?: string;
}

/** Plain-language problems with a new post, keyed by field. */
export function checkNewPost(input: { title: string; slug: string; date: string }, taken: string[]): NewPostErrors {
  const errors: NewPostErrors = {};
  if (!input.title.trim()) errors.title = "Add a title.";
  else if (input.title.length > postLimits.title) errors.title = `Use at most ${postLimits.title} characters.`;
  if (!input.slug.trim()) errors.slug = "Add an address, like first-post.";
  else if (!isValidSlug(input.slug)) errors.slug = "Use lowercase letters, numbers and dashes, starting with a letter or number.";
  else if (taken.includes(input.slug)) errors.slug = `There's already a post at ${postPath(input.slug)}.`;
  if (!isValidDate(input.date)) errors.date = "Pick a date.";
  return errors;
}

export function PostList({ siteName, githubOn, language }: { siteName: string; githubOn: boolean; language: string }) {
  const [rows, setRows] = useState<PostRow[] | null>(null);
  const [blog, setBlog] = useState<BlogSettings | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<PostRow | null>(null);
  const [changes, setChanges] = useState<PendingChanges | null>(null);
  const [query, setQuery] = useState("");
  const [show, setShow] = useState<"all" | "live" | "not">("all");
  const [version, setVersion] = useState(0);
  const newRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    void loadPostRows(githubOn).then((r) => {
      setRows(r.rows);
      setBlog(r.blog);
      setError(r.error ?? "");
    });
    // If this fails, posts just aren't marked as live or not.
    if (githubOn) void getChanges().then((r) => setChanges(r.ok ? r : null));
  }, [githubOn, version]);

  const all = rows ?? [];
  const browse = useBrowse("post", rows && all.map((r) => r.slug));
  const picked = all.find((r) => r.slug === browse.picked);
  const liveKnown = githubOn && !!changes?.lastPublish;
  const stateOf = (row: PostRow) => postStatus(row, githubOn, changes);
  const live = all.filter((r) => onSite(r, changes));
  const showFind = all.length >= FIND_FROM;
  // Live or not is only a choice while both exist.
  const showTabs = liveKnown && live.length > 0 && live.length < all.length;
  const shown = all.filter((r) => (!showFind || matchesPost(r, query)) && (!showTabs || show === "all" || live.includes(r) === (show === "live")));

  const create = async (input: { title: string; slug: string; date: string }): Promise<string | null> => {
    const post = newPost(input.title, input.slug, input.date);
    removeLocalPost(post.slug); // an old copy of a deleted post at this address doesn't make this one old
    if (githubOn) {
      const res = await savePost(post);
      if (!res.ok) return `Not created: ${res.error}`;
    }
    if (!saveLocalPost(post, githubOn)) return "This browser wouldn't store the post. Try again.";
    location.hash = postEditHref(post.slug);
    return null;
  };

  const remove = async (row: PostRow): Promise<string | null> => {
    if (row.inRepo && githubOn) {
      const res = await deletePost(row.slug);
      if (!res.ok) return `Not deleted: ${res.error}`;
    }
    removeLocalPost(row.slug);
    setMessage(`Deleted “${row.title}”.${row.inRepo ? " It leaves the live site the next time you publish." : ""}`);
    setVersion((v) => v + 1);
    browse.close();
    focusAfterDialog(() => headingRef.current);
    return null;
  };
  const moreOf = (row: PostRow) => () => Array.from(document.querySelectorAll<HTMLElement>("[data-more]")).find((el) => el.dataset.more === row.slug) ?? null;

  return (
    <div className="st">
      {/* F086: the app frame's top bar. */}
      <AppTopBar
        siteName={siteName}
        where={
          <h1 className="af-title" ref={headingRef} tabIndex={-1}>
            <span className="pg-sr">{siteName}: </span>Posts
          </h1>
        }
        tools={
          <button ref={newRef} type="button" className="st-button" aria-expanded={creating} aria-controls="new-post" onClick={() => setCreating((c) => !c)}>
            <FrameIcon name="add" />
            New post
          </button>
        }
      />
      <main>
        <BoardScreen className={screenBox}>
        {creating ? (
          <NewPostForm
            taken={rows?.map((r) => r.slug) ?? []}
            onCancel={() => {
              setCreating(false);
              newRef.current?.focus();
            }}
            onCreate={create}
          />
        ) : null}

        {error ? <Problem onRetry={() => setVersion((v) => v + 1)}>{error}</Problem> : null}
        <Said>{message}</Said>
        {rows === null ? (
          <p role="status" className={cx(inner, "p-4 text-body-regular text-text-secondary")}>Loading posts…</p>
        ) : rows.length === 0 ? (
          <p className={cx(inner, "p-4 text-body-regular text-text-secondary")}>No posts yet. Press “New post” to write the first one; the blog appears on your site once it has a post.</p>
        ) : (
          <Beside
            open={browse.open}
            label="All posts"
            list={
              <>
                {showFind ? <SearchField placeholder="Find a post" value={query} onChange={setQuery} shape="rounded" autoComplete="off" /> : null}
                {showTabs ? (
                  <SegmentedControl aria-label="Show" selectedKeys={[show]} onSelectionChange={(k) => setShow([...k][0] as typeof show)} className="w-full [&>button]:flex-1">
                    <SegmentedControlItem id="all">{`All ${all.length}`}</SegmentedControlItem>
                    <SegmentedControlItem id="live">{`Live ${live.length}`}</SegmentedControlItem>
                    <SegmentedControlItem id="not">{`Not live ${all.length - live.length}`}</SegmentedControlItem>
                  </SegmentedControl>
                ) : null}
                <p className="pg-sr" role="status">{showFind && query.trim() ? `${shown.length} of ${all.length} posts` : ""}</p>
                {shown.length ? (
                  <ul className="flex flex-col gap-1" aria-label="Posts, newest first">
                    {shown.map((row) => {
                      const status = stateOf(row);
                      return (
                        <Row
                          key={row.slug}
                          id={row.slug}
                          name={row.title || "Untitled post"}
                          sub={<time dateTime={row.date}>{formatPostDate(row.date, language)}</time>}
                          tags={status.waiting ? [{ text: status.label, color: "yellow" }] : []}
                          thumb={<PostThumb row={row} blog={blog ?? defaultBlog} />}
                          on={row.slug === browse.picked}
                          onPick={() => browse.pick(row.slug)}
                          onOpen={() => (location.hash = postEditHref(row.slug))}
                        />
                      );
                    })}
                  </ul>
                ) : (
                  <div className="flex flex-col items-start gap-3 p-2 text-body-regular text-text-secondary">
                    <p>{query.trim() ? `No posts match “${query.trim()}”.` : "No posts here."}</p>
                    <Button variant="secondary" onClick={() => { setQuery(""); setShow("all"); }}>Show all posts</Button>
                  </div>
                )}
                {/* F145: how they look is in Design, with the rest of the site's look. */}
                <p className="px-2 pb-1 text-body-2-medium text-text-secondary">
                  Want to change how all posts look? <a className={link} href={designScreenHref("special-pages")}>Open it in Design</a>
                </p>
              </>
            }
            detail={
              picked ? (
                <PostDetail
                  key={picked.slug}
                  row={picked}
                  blog={blog ?? defaultBlog}
                  date={formatPostDate(picked.date, language)}
                  status={stateOf(picked)}
                  back={browse.close}
                  heading={browse.heading}
                  more={(run) => (
                    <>
                      <MenuLinkItem href={designScreenHref("special-pages")}>Change how posts look</MenuLinkItem>
                      <DropdownDivider />
                      <MenuItem danger onSelect={run(() => setDeleting(picked))}>Delete</MenuItem>
                    </>
                  )}
                />
              ) : null
            }
          />
        )}
        {deleting ? (
          <ConfirmDelete
            kind="post"
            name={deleting.title || "Untitled post"}
            onDelete={() => remove(deleting)}
            onClose={() => {
              setDeleting(null);
              focusAfterDialog(moreOf(deleting));
            }}
            onDone={() => setDeleting(null)}
          >
            <p>{deleting.inRepo ? "The post is removed now, and from the live site the next time you publish. This can’t be undone here." : "This post is only in this browser, so deleting it removes it for good."}</p>
          </ConfirmDelete>
        ) : null}

        {blog ? <BlogSettingsForm blog={blog} githubOn={githubOn} onSaved={setBlog} /> : null}
        </BoardScreen>
      </main>
    </div>
  );
}

function PostDetail({ row, blog, date, status, ...rest }: { row: PostRow; blog: BlogSettings; date: string; status: PostStatus } & Pick<ComponentProps<typeof Detail>, "more" | "back" | "heading">) {
  return (
    <Detail
      id={row.slug}
      kind="post"
      name={row.title || "Untitled post"}
      sub={`${date} · ${postPath(row.slug)}`}
      editHref={postEditHref(row.slug)}
      drawing={usePostDrawing(row, blog)}
      facts={[
        ["Status", <Chip key="s" color={status.waiting ? "yellow" : status.live ? "lime" : "neutral"}>{status.label}</Chip>],
        ["Cover photo", !row.cover ? "None" : row.coverAlt.trim() ? "Described" : "No description yet"],
        ["Summary", row.description.trim() ? "Written" : "Not written"],
        ["Date", date],
      ]}
      {...rest}
    />
  );
}

function NewPostForm({ taken, onCancel, onCreate }: { taken: string[]; onCancel: () => void; onCreate: (input: { title: string; slug: string; date: string }) => Promise<string | null> }) {
  const id = useId();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [date, setDate] = useState(today());
  const [errors, setErrors] = useState<NewPostErrors>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => titleRef.current?.focus(), []);

  const address = slugEdited ? slug : title.trim() ? slugFor(title, taken) : "";
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const input = { title, slug: address, date };
    const found = checkNewPost(input, taken);
    setErrors(found);
    if (Object.keys(found).length) {
      formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    setBusy(true);
    const failed = await onCreate(input);
    setBusy(false);
    if (failed) setFailure(failed);
  };
  return (
    <section id="new-post" className={panel} aria-labelledby={`${id}-h`}>
      <form ref={formRef} className={cx(inner, "flex flex-col items-start gap-4 p-5")} onSubmit={(e) => void submit(e)} noValidate>
        <h2 id={`${id}-h`} className="text-title-3-semibold text-text-primary">New post</h2>
        <Input ref={titleRef} className={field} name="title" label="Title (required)" isRequired validationBehavior="aria" value={title} isInvalid={!!errors.title} errorMessage={errors.title} onChange={setTitle} />
        <Input
          className={field}
          name="slug"
          label="Address (required)"
          isRequired
          validationBehavior="aria"
          leadingAddon={<Before>/blog/</Before>}
          value={address}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck="false"
          isInvalid={!!errors.slug}
          errorMessage={errors.slug}
          hint={`Made from the title. The post will be at /blog/${address || "my-title"}/${address ? "" : " (an example)"}.`}
          onChange={(next) => {
            setSlugEdited(true);
            setSlug(next);
          }}
        />
        <Input className="max-w-48" name="date" type="date" label="Date" validationBehavior="aria" value={date} isInvalid={!!errors.date} errorMessage={errors.date} onChange={setDate} />
        {failure ? <p className="text-body-medium text-text-error-primary" role="alert">{failure}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy}>Create and edit</Button>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </section>
  );
}

function BlogSettingsForm({ blog, githubOn, onSaved }: { blog: BlogSettings; githubOn: boolean; onSaved: (b: BlogSettings) => void }) {
  const id = useId();
  const [title, setTitle] = useState(blog.title);
  const [intro, setIntro] = useState(blog.intro);
  const [status, setStatus] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);
  const changed = title !== blog.title || intro !== blog.intro;
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setStatus("The blog page needs a title.");
      titleRef.current?.focus();
      return;
    }
    const next = { title: title.trim(), intro: intro.trim() };
    const res = await saveBlog(next);
    if (res.ok) {
      onSaved(res.blog);
      setStatus("Blog page saved. Visitors see it after you publish.");
    } else setStatus(`Not saved: ${res.error}`);
  };
  return (
    <section className={panel} aria-labelledby={`${id}-h`}>
      <form className={cx(inner, "flex flex-col items-start gap-4 p-5")} onSubmit={(e) => void save(e)} noValidate>
        <div>
          <h2 id={`${id}-h`} className="text-title-3-semibold text-text-primary">Blog page</h2>
          <p className="text-body-regular text-text-secondary">The list of all posts, at /blog/, with an RSS feed. Add it to your menu in Design.</p>
        </div>
        <Input ref={titleRef} className={field} label="Title" validationBehavior="aria" maxLength={postLimits.blogTitle} value={title} onChange={setTitle} />
        <Textarea className={field} label="Intro (optional)" rows={2} maxLength={postLimits.intro} value={intro} onChange={setIntro} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={!changed || !githubOn}>Save blog page</Button>
          {!githubOn ? <span className="text-body-regular text-text-secondary">Saving works on crust-admin.hahostudio.id.</span> : null}
        </div>
        <p className="text-body-medium text-text-primary " role="status">{status}</p>
      </form>
    </section>
  );
}
