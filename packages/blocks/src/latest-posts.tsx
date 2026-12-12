/**
 * Latest posts (F119): the newest few posts (cover, title, date) on any
 * page, filled in when the site is published. Reads the post list from
 * `PageDesignContext`, like the Post list of the designs (F082).
 *
 * Empty state: on the published site a page with no posts shows nothing at
 * all (a heading over an empty list would look broken). In the builder the
 * block shows sample posts, or a hint when the site is known to have none.
 */
import type { ComponentConfig } from "@puckeditor/core";
import { useContext } from "react";
import { headingTag } from "./block-helpers";
import { Img } from "./media-img";
import { PageDesignContext, type DesignPost } from "./page-design-blocks";
import { BLOG_PATH, formatPostDate, isValidDate, postPath } from "./posts";
import { safeUrl } from "./url";

export type LatestPostsProps = {
  heading: string;
  /** 1 to 6. */
  count: number;
  cover: "yes" | "no";
  /** The words of the link to /blog/; empty means no link. */
  linkLabel: string;
  headingLevel: "h2" | "h3";
};

export const latestPostsDefaults: LatestPostsProps = { heading: "", count: 3, cover: "yes", linkLabel: "All posts", headingLevel: "h2" };

export const MIN_LATEST = 1;
export const MAX_LATEST = 6;
/** The number of posts to show: a whole number from 1 to 6, 3 when it isn't one. */
export const latestCount = (n: unknown): number => (typeof n === "number" && Number.isFinite(n) ? Math.min(MAX_LATEST, Math.max(MIN_LATEST, Math.round(n))) : latestPostsDefaults.count);

const sample = (n: number, title: string, date: string): DesignPost => ({ slug: `sample-${n}`, title, description: "", date, cover: "", coverAlt: "" });
const samplePosts = [sample(1, "Your newest post", "2026-11-02"), sample(2, "The one before it", "2026-10-20"), sample(3, "An older post", "2026-10-08"), sample(4, "Another post", "2026-09-28"), sample(5, "A post from the summer", "2026-08-14"), sample(6, "Your first post", "2026-07-01")];

type Editing = { puck?: { isEditing?: boolean } };

export function LatestPostsView({ props, posts, language, editing, note }: { props: Partial<LatestPostsProps>; posts: DesignPost[]; language: string; editing: boolean; note?: boolean }) {
  const shown = posts.slice(0, latestCount(props.count));
  if (!shown.length) {
    // Quiet on the site; a friendly hint in the builder.
    return editing ? <p className="cr-post-empty cr-latest-hint">Your newest posts will show here. Write your first post in Posts and it appears on this page when you publish.</p> : <></>;
  }
  const heading = (props.heading ?? "").trim();
  const level = headingTag(props.headingLevel, "h2");
  const Heading = level;
  // Post titles sit one level under the heading; without a heading they take its level.
  const Title = heading ? (level === "h2" ? "h3" : "h4") : level;
  const label = (props.linkLabel ?? "").trim();
  const href = safeUrl(`${BLOG_PATH}/`);
  return (
    <section className="cr-section cr-style-background cr-latest-posts">
      <div className="cr-container">
        {heading ? <Heading className="cr-heading cr-h2">{heading}</Heading> : null}
        {note && editing ? <p className="cr-post-empty cr-latest-hint">Sample posts. The newest ones from your site show here when you publish.</p> : null}
        <ul className="cr-post-list cr-post-list-cards">
          {shown.map((p) => (
            <li key={p.slug} className="cr-post-item">
              <article>
                {/* The title link names the post; its cover is a picture of it (decorative unless it has alt text). */}
                {props.cover !== "no" && p.cover.trim() ? <Img className="cr-post-thumb" src={p.cover} size="third" alt={p.coverAlt.trim()} loading="lazy" decoding="async" /> : null}
                <div className="cr-post-text">
                  <Title className="cr-heading cr-h3">
                    <a href={`${postPath(p.slug)}/`}>{p.title}</a>
                  </Title>
                  {isValidDate(p.date) ? (
                    <time className="cr-post-date" dateTime={p.date}>
                      {formatPostDate(p.date, language)}
                    </time>
                  ) : null}
                </div>
              </article>
            </li>
          ))}
        </ul>
        {label && href ? (
          <p className="cr-latest-all">
            <a href={href}>{label}</a>
          </p>
        ) : null}
      </div>
    </section>
  );
}

export const LatestPosts: ComponentConfig<LatestPostsProps> = {
  label: "Latest posts",
  fields: {
    heading: { type: "text", label: "Heading (optional)" },
    headingLevel: {
      type: "radio",
      label: "Heading is",
      options: [
        { label: "Heading 2", value: "h2" },
        { label: "Heading 3", value: "h3" },
      ],
    },
    count: { type: "number", label: "How many posts (1 to 6)", min: MIN_LATEST, max: MAX_LATEST },
    cover: {
      type: "radio",
      label: "Cover photos",
      options: [
        { label: "Yes", value: "yes" },
        { label: "No", value: "no" },
      ],
    },
    linkLabel: { type: "text", label: "Link to all posts (leave empty for none)" },
  },
  defaultProps: latestPostsDefaults,
  render: (props) => {
    const data = useContext(PageDesignContext);
    const editing = (props as Editing).puck?.isEditing === true;
    if (data) return <LatestPostsView props={props} posts={data.posts ?? []} language={data.language} editing={editing} />;
    return <LatestPostsView props={props} posts={editing ? samplePosts : []} language="en" editing={editing} note />;
  },
};

export const latestPostsBlocks = { LatestPosts };
