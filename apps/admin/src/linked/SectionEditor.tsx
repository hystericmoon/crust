/**
 * A linked section's own editor (F043, direction A): the builder with only
 * the section on the canvas. Saving updates every page that shows it, and
 * the button says so. Back returns to where you came from.
 */
import { BackLink, placeName } from "../app-frame/came-from";
import { useLeaveGuard } from "../leave-guard";
import { migrateRichTextBlocks, type Components } from "@crust/blocks";
import { Puck, useGetPuck, type Config, type Data, type Overrides } from "@puckeditor/core";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MyLayoutsProvider } from "../layouts/mine";
import { SectionEditorContext, useLinkedSections } from "./store";
import { PlaceholderChecklist } from "../placeholders/Checklist";
import { SaveStatus, useSaveStatus } from "../save-status";
import { ThemeToggle } from "../app-theme/ThemeToggle";

interface Props {
  id: string;
  /** Where Back goes: a screen of this app, e.g. "#/edit?path=/about". */
  back: string;
  githubOn: boolean;
  config?: Config<Components>;
  overrides?: Partial<Overrides>;
}

const pagesLabel = (n: number) => `${n} page${n === 1 ? "" : "s"}`;

function SaveButton({ label, onSave }: { label: string; onSave: (data: Data) => void }) {
  const getPuck = useGetPuck();
  return (
    <button type="button" className="crust-save" onClick={() => onSave(getPuck().appState.data as Data)}>
      {label}
    </button>
  );
}

export function SectionEditor({ id, back, githubOn, config, overrides }: Props) {
  const linked = useLinkedSections();
  const section = linked.get(id);
  const used = linked.usage[id] ?? [];
  const status = useSaveStatus();
  const dirty = useRef(false);
  const warnAgain = useLeaveGuard(dirty, status.show);

  // One component for as long as the section is open: a new one each time would drop the focus from its buttons.
  const header = useMemo(
    () =>
      function SectionHeader({ children }: { children: ReactNode }) {
        return (
          <div className="af-editor-head">
            <BackLink to={{ href: back, label: placeName(back) }} />
            {children}
          </div>
        );
      },
    [back],
  );

  // The section's own config: no page title or description to edit here.
  const sectionConfig = useMemo(() => (config ? { ...config, root: { ...config.root, fields: {} } } : undefined), [config]);
  const data = useMemo<Data | null>(() => (section ? { root: { props: {} }, content: migrateRichTextBlocks(section.content) } : null), [section?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (linked.sections === null) return <p className="ls-note" style={{ padding: 24 }}>Loading the linked section…</p>;
  if (!section || !data || !sectionConfig) {
    return (
      <div className="st">
        <main className="pg">
          <h1 className="st-title">There's no linked section called “{id}”</h1>
          <p>It may have been deleted, or the link is out of date. Your shared sections are in Design.</p>
          <p>
            <a className="st-button" href={back}>
              Back
            </a>
          </p>
        </main>
      </div>
    );
  }

  const where = used.length ? `on ${pagesLabel(used.length)}` : "not on any page yet";
  const save = async (next: Data) => {
    status.saving();
    const res = await linked.update(id, next.content);
    if (typeof res === "string") {
      // F069: a failed save stays on screen with "Try again".
      status.show(res, true, () => void save(next));
      return;
    }
    dirty.current = false;
    warnAgain();
    const n = linked.usage[id]?.length ?? used.length;
    status.show(
      `“${res.name}” ${linked.where === "this browser" ? "kept in this browser" : "saved"}${n > 1 ? `, so all ${pagesLabel(n)} show the change` : n === 1 ? ", so its page shows the change" : ""}.${githubOn ? " Visitors see it after you publish." : ""}`,
    );
  };

  return (
    <SectionEditorContext.Provider value={true}>
      <MyLayoutsProvider githubOn={githubOn}>
        <Puck
          config={sectionConfig as Config}
          data={data}
          headerTitle={`Linked section “${section.name}”`}
          overrides={{
            ...overrides,
            header,
            headerActions: () => (
              <>
                <span className="ls-editing">Editing a linked section · {where}</span>
                <PlaceholderChecklist />
                <ThemeToggle />
                <SaveButton label={used.length > 1 ? `Save for all ${used.length} pages` : "Save linked section"} onSave={save} />
              </>
            ),
          }}
          onPublish={save}
          onChange={() => {
            dirty.current = true;
          }}
        />
        <SaveStatus note={status.note} onDismiss={status.clear} />
      </MyLayoutsProvider>
    </SectionEditorContext.Provider>
  );
}
