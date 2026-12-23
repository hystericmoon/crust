/** F141: every part a client may change, as a list of fields: the phone's way of working, and on a computer the way to parts that can't be typed on. */
import { safeUrl } from "@crust/blocks";
import { Fragment, useId } from "react";
import { RichTextEditor } from "../rich-text/RichTextEditor";
import { withoutNewLinks } from "./ClientSurface";
import type { ClientField, ClientValue } from "./edits";
import { partName } from "./surface";

interface Props {
  fields: ClientField[];
  valueOf: (id: string) => ClientValue;
  onChange: (field: ClientField, value: ClientValue) => void;
  onPhoto: (field: ClientField, from: HTMLElement) => void;
}

export function PartsForm({ fields, valueOf, onChange, onPhoto }: Props) {
  const groups: { key: string; name: string; fields: ClientField[] }[] = [];
  for (const f of fields) {
    const last = groups[groups.length - 1];
    if (last && last.fields[0]!.blockId === f.blockId && last.name === f.group) last.fields.push(f);
    else groups.push({ key: f.id, name: f.group, fields: [f] });
  }
  return (
    <>
      {groups.map((g) => (
        <Part key={g.key} name={g.name} fields={g.fields} valueOf={valueOf} onChange={onChange} onPhoto={onPhoto} />
      ))}
    </>
  );
}

function Part({ name, fields, valueOf, onChange, onPhoto }: Props & { name: string }) {
  const id = useId();
  return (
    <div role="group" className="qe-group" aria-labelledby={id}>
      <h2 id={id} className="qe-group-title">
        {name}
      </h2>
      {fields.map((f) => {
        const value = valueOf(f.id);
        // A photo's description is asked for with the photo, and can be put right here.
        if (f.kind === "image")
          return (
            <div key={f.id} className="qe-field" data-part={f.id}>
              <span className="qe-label">{f.label}</span>
              <div className="cm-row">
                {value ? <img className="mf-thumb" src={safeUrl(String(value))} alt="" /> : <span className="cm-hint">No photo yet.</span>}
                <button type="button" className="qe-button" onClick={(e) => onPhoto(f, e.currentTarget)}>
                  {value ? "Change photo" : "Choose photo"}
                  <span className="af-sr">, {name}</span>
                </button>
              </div>
            </div>
          );
        if (f.kind === "rich")
          return (
            <div key={f.id} className="qe-field" data-part={f.id}>
              <RichTextEditor links={false} label={f.label} labelSuffix={`, ${name}`} value={value} onChange={(v) => onChange(f, withoutNewLinks(v, f))} />
            </div>
          );
        return (
          <Fragment key={f.id}>
            <WordsField field={f} value={String(value)} onChange={(v) => onChange(f, v)} />
          </Fragment>
        );
      })}
    </div>
  );
}

function WordsField({ field, value, onChange }: { field: ClientField; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const long = field.kind === "textarea" || field.kind === "alt";
  const shared = { id, className: "qe-input", "aria-label": field.label === partName(field) ? undefined : `${field.label}, ${field.group}`, value };
  return (
    <div className="qe-field" data-part={field.id}>
      <label className="qe-label" htmlFor={id}>
        {field.label}
      </label>
      {long ? (
        <textarea {...shared} rows={Math.min(8, Math.max(2, Math.ceil(value.length / 40)))} maxLength={field.kind === "alt" ? 250 : undefined} onChange={(e) => onChange(e.target.value)} />
      ) : (
        // A table cell keeps no spaces at its ends; they are taken off when leaving it, so typing a space still works.
        <input {...shared} onChange={(e) => onChange(e.target.value)} onBlur={field.kind === "cell" ? () => onChange(value.replace(/\s+/g, " ").trim()) : undefined} />
      )}
    </div>
  );
}
