/** F141: changes in words, then and now, the same for the client who sends them and the owner who looks. */
import { mediaFileOf, safeUrl } from "@crust/blocks";
import type { ReactNode } from "react";
import { plainValue, type ClientKind, type ClientValue } from "./edits";

export function ChangeValue({ kind, value }: { kind: ClientKind | undefined; value: ClientValue }) {
  if (typeof value === "string" && (kind === "image" || (!kind && mediaFileOf(value)))) return value ? <img className="cm-thumb" src={safeUrl(value)} alt={mediaFileOf(value) ?? "Photo"} /> : <em>No photo</em>;
  const words = plainValue(value).trim();
  return words ? <span className="cm-words">{words}</span> : <em>Empty</em>;
}

export function ThenNow({ kind, was, now, wasLabel = "Then", nowLabel = "Now" }: { kind: ClientKind | undefined; was: ClientValue; now: ClientValue; wasLabel?: string; nowLabel?: string }) {
  const line = (label: string, value: ClientValue, extra: string): ReactNode => (
    <div className={`cm-tn ${extra}`}>
      <dt>{label}</dt>
      <dd>
        <ChangeValue kind={kind} value={value} />
      </dd>
    </div>
  );
  return (
    <dl className="cm-thennow">
      {line(wasLabel, was, "cm-then")}
      {line(nowLabel, now, "cm-now")}
    </dl>
  );
}
