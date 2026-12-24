/**
 * F145: the Design rows for what is used in several places: the special pages (post, blog, "Page not found") and the
 * shared sections. Each line opens its editor; pointing at one, or moving to it with the keyboard, shows it in the preview.
 */
import { designKinds, designNames, type DesignKind, type LinkedSectionFile } from "@crust/blocks";
import type { ReactNode } from "react";
import { FrameIcon } from "../app-frame/icons";
import { designScreenHref } from "../app-frame/SiteNav";
import { designHref, designRowId, useDesignStatus } from "../designs/DesignLinks";
import { useLinkedSections } from "../linked/store";
import { useHoverPick } from "../sites/split";

const designNotes: Record<DesignKind, string> = {
  post: "How every blog post looks",
  blog: "The list of all posts",
  notFound: "What visitors see at a wrong address",
};

interface ListProps {
  /** The line whose drawing is in the preview. */
  shown: string | null;
  onShow: (id: string) => void;
}

const sectionRowId = (id: string) => `shared-${id}`;
/** The editor of a shared section, coming back to its line here. */
export const sharedEditHref = (id: string) => `#/section?id=${encodeURIComponent(id)}&from=${encodeURIComponent(designScreenHref("shared", sectionRowId(id)))}`;

function Row({ id, href, name, note, now, on, onShow, pick }: { id: string; href: string; name: string; note: string; now?: string; on: boolean; onShow: () => void; pick: object }) {
  return (
    <li {...pick}>
      <a id={id} className={`ds-row${on ? " is-shown" : ""}`} href={href} onFocus={onShow}>
        <span className="ds-row-words">
          <strong>{name}</strong>
          <span className="ds-row-note">{note}</span>
          {now ? <span className="ds-row-note">{now}</span> : null}
        </span>
        <span className="ds-row-edit">
          Edit
          <FrameIcon name="next" size={16} />
        </span>
      </a>
    </li>
  );
}

function SpecialRow({ kind, ...rest }: { kind: DesignKind; on: boolean; onShow: () => void; pick: object }) {
  const status = useDesignStatus(kind);
  return <Row id={designRowId(kind)} href={designHref(kind)} name={designNames[kind]} note={designNotes[kind]} now={status ? `Now: ${status}` : undefined} {...rest} />;
}

export function SpecialPages({ shown, onShow }: ListProps) {
  const hover = useHoverPick(onShow);
  return (
    <ul className="ds-items">
      {designKinds.map((kind) => (
        <SpecialRow key={kind} kind={kind} on={shown === kind} onShow={() => onShow(kind)} pick={hover(kind)} />
      ))}
    </ul>
  );
}

/** "On Home, Work and Services": by name up to three, then how many more. */
export function usedOn(uses: { title: string; path: string }[]): string {
  if (!uses.length) return "Not on any page yet";
  const names = uses.map((u) => u.title || u.path);
  const shown = names.length > 4 ? [...names.slice(0, 3), `${names.length - 3} more`] : names;
  return `On ${shown.length === 1 ? shown[0] : `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`}`;
}

export function SharedSections({ shown, onShow }: ListProps) {
  const { sections, usage, loadError } = useLinkedSections();
  const hover = useHoverPick(onShow);
  let body: ReactNode;
  if (loadError) body = <p className="st-error" role="alert">{loadError}</p>;
  else if (sections === null) body = <p className="st-help">Loading…</p>;
  else if (!sections.length) body = <p className="ds-empty">No shared sections yet.</p>;
  else
    body = (
      <ul className="ds-items">
        {sections.map((s: LinkedSectionFile) => (
          <Row key={s.id} id={sectionRowId(s.id)} href={sharedEditHref(s.id)} name={s.name} note={usedOn(usage[s.id] ?? [])} on={shown === s.id} onShow={() => onShow(s.id)} pick={hover(s.id)} />
        ))}
      </ul>
    );
  return (
    <>
      {body}
      <p className="st-help ds-how">To share a section, open a page, select the section and press “Make linked” on its toolbar.</p>
    </>
  );
}
