/**
 * Where a page design opens (F082), and what the site uses now: its own
 * design or the built-in look. F145: they are listed on the Design screen
 * only (they were on Posts and in the Pages list).
 */
import type { DesignKind } from "@crust/blocks";
import { useEffect } from "react";
import "./designs.css";
import { loadDesigns, useDesigns } from "./store";

export const designHref = (kind: DesignKind) => `#/design?kind=${kind}`;

/** The design's row on the Design screen, for the keyboard to come back to. */
export const designRowId = (kind: DesignKind) => `special-${kind}`;

/** "Your design" or "Built-in look", for a design's status line. */
export function useDesignStatus(kind: DesignKind): string {
  const { designs, status, unsaved } = useDesigns();
  useEffect(() => {
    void loadDesigns();
  }, []);
  if (status !== "ready") return "";
  if (!designs[kind]) return "Built-in look";
  return unsaved.includes(kind) ? "Your design (kept in this browser)" : "Your design";
}
