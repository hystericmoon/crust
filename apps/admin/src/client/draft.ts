/** F141: what a client typed and hasn't sent, kept in this browser. It isn't sent anywhere until they press Send. */
import { clientFields, sameValue, type ClientEdit, type ClientField, type ClientValue } from "./edits";
import type { ClientWork } from "./api";

export interface ClientDraft {
  edits: ClientEdit[];
  note: string;
}
const key = (person: string, path: string) => `crust:client:${person}:${path}`;

export function readDraft(person: string, path: string): ClientDraft | null {
  try {
    const d = JSON.parse(localStorage.getItem(key(person, path)) ?? "null") as ClientDraft | null;
    return d && Array.isArray(d.edits) ? { edits: d.edits, note: typeof d.note === "string" ? d.note : "" } : null;
  } catch {
    return null;
  }
}
/** False when the browser won't keep it (private window, storage full): the client has to know. */
export function keepDraft(person: string, path: string, draft: ClientDraft | null): boolean {
  try {
    if (draft) localStorage.setItem(key(person, path), JSON.stringify(draft));
    else localStorage.removeItem(key(person, path));
    return true;
  } catch {
    return false;
  }
}

/** Where to start: what was typed here; else what is with the designer or was sent back, to go on with; else nothing. Parts that are gone or already say this are left out. */
export function startingDraft(work: ClientWork, kept: ClientDraft | null): ClientDraft {
  const from = kept ?? (work.request?.state === "returned" || work.request?.state === "sent" ? { edits: work.request.edits, note: work.request.note } : { edits: [], note: "" });
  const fields = new Map(clientFields(work.page).map((f) => [f.id, f]));
  return { note: from.note, edits: from.edits.filter((e) => fields.has(e.id) && !sameValue(fields.get(e.id)!.value, e.now)) };
}

/** The edits with one part changed; back to the page's own words means no edit at all. */
export function withEdit(edits: readonly ClientEdit[], field: ClientField, now: ClientValue): ClientEdit[] {
  const was = edits.find((e) => e.id === field.id)?.was ?? field.value;
  const others = edits.filter((e) => e.id !== field.id);
  if (sameValue(field.value, now)) return others;
  const at = edits.findIndex((e) => e.id === field.id);
  return at < 0 ? [...edits, { id: field.id, was, now }] : edits.map((e, i) => (i === at ? { id: field.id, was, now } : e));
}
