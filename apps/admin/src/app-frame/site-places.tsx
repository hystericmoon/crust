/**
 * F110: two Your site panels that only lead elsewhere: Shared sections (the linked sections, each opening in its own
 * editor) and Page designs (the post, blog and "Page not found" designs, each saying whether it is yours or built in).
 */
import { designKinds, designNames, type DesignKind } from "@crust/blocks";
import { designHref, useDesignStatus } from "../designs/DesignLinks";
import { useLinkedSections } from "../linked/store";

export function SharedSectionsPanel({ from }: { from: string }) {
  const { sections, usage, loadError, where } = useLinkedSections();
  return (
    <section className="af-panel" aria-label="Shared sections">
      <h2 className="af-panel-title">Shared sections</h2>
      <p className="af-panel-note">
        A shared (linked) section shows on several pages and is edited once. To share one, select a section on the page and press Make linked on its toolbar.
      </p>
      {loadError ? <p className="af-panel-note">{loadError}</p> : null}
      {sections === null ? (
        <p className="af-panel-note">Loading…</p>
      ) : sections.length === 0 ? (
        <p className="af-panel-note">No shared sections yet in {where}.</p>
      ) : (
        <ul className="af-panel-list">
          {sections.map((s) => {
            const pages = usage[s.id]?.length ?? 0;
            return (
              <li key={s.id}>
                <a href={`#/section?id=${encodeURIComponent(s.id)}&from=${encodeURIComponent(from)}`}>
                  <span>{s.name}</span>
                  <small>{pages === 1 ? "On 1 page" : `On ${pages} pages`}</small>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const designNotes: Record<DesignKind, string> = {
  post: "How every blog post looks",
  blog: "The list of posts",
  notFound: "What visitors see at a wrong address",
};

function DesignRow({ kind }: { kind: DesignKind }) {
  const status = useDesignStatus(kind);
  return (
    <li>
      <a href={designHref(kind)}>
        <span>{designNames[kind]}</span>
        <small>
          {designNotes[kind]}
          {status ? ` · ${status}` : ""}
        </small>
      </a>
    </li>
  );
}

export function PageDesignsPanel() {
  return (
    <section className="af-panel" aria-label="Page designs">
      <h2 className="af-panel-title">Page designs</h2>
      <p className="af-panel-note">Designs for pages Crust makes for you. Each starts with the built-in look until you change it.</p>
      <ul className="af-panel-list">
        {designKinds.map((kind) => (
          <DesignRow key={kind} kind={kind} />
        ))}
      </ul>
    </section>
  );
}
