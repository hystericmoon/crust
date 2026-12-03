/**
 * F109: the path above a block's settings: the page › each block it sits in › the block itself. Every step before the
 * last is a button (the page goes back to the drawing; a block selects it). Escape goes back too (KeyboardEditing's
 * handler), and the drawing then puts the keyboard on the box that was being edited.
 */
import { createUsePuck, useGetPuck } from "@puckeditor/core";
import { useMemo } from "react";
import { select } from "../keyboard/KeyboardEditing";
import { returnToBox } from "./return";

const usePuck = createUsePuck();

interface Step {
  id: string;
  label: string;
}

/** The selected block's chain from the top: its sections and containers, then itself. */
export function usePath(): Step[] {
  // A string, so the path only re-renders when it really changes.
  const chain = usePuck((s) => {
    const steps: string[] = [];
    let item = s.selectedItem ?? undefined;
    for (let guard = 0; item && guard < 20; guard++) {
      const component = s.config.components[item.type];
      // Audit A002: the page itself ("root") is not a block.
      if (!component) break;
      steps.unshift(`${String(item.props.id)}\t${component.label ?? item.type}`);
      item = s.getParentById(String(item.props.id)) ?? undefined;
    }
    return steps.join("\n");
  });
  return useMemo(() => (chain ? chain.split("\n").map((line) => {
    const [id = "", label = ""] = line.split("\t");
    return { id, label };
  }) : []), [chain]);
}

export function SettingsPath() {
  const steps = usePath();
  const title = usePuck((s) => String((s.appState.data.root?.props as { title?: string } | undefined)?.title ?? "").trim());
  const getPuck = useGetPuck();
  const back = () => {
    const id = getPuck().selectedItem?.props.id;
    returnToBox(id ? String(id) : null);
    select(getPuck, null);
  };

  const last = steps.length - 1;
  return (
    <nav className="pd-path" aria-label="Path">
      <ol>
        <li>
          <button type="button" className="pd-path-step pd-path-page" onClick={back} aria-label={`Back to ${title || "This page"}`} title="Back to the whole page (Escape)">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 6l-6 6 6 6" />
            </svg>
            {title || "This page"}
          </button>
        </li>
        {steps.map((step, i) => (
          <li key={step.id}>
            {i === last ? (
              <span className="pd-path-step pd-path-here" aria-current="location">
                {step.label}
              </span>
            ) : (
              <button
                type="button"
                className="pd-path-step"
                onClick={() => {
                  select(getPuck, step.id);
                  // The button leaves the path with the step; the settings' name takes the focus.
                  requestAnimationFrame(() => document.querySelector<HTMLElement>(".af-section-settings .pd-settings-title")?.focus());
                }}
              >
                {step.label}
              </button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
