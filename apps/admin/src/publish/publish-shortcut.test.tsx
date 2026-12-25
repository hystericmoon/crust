// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseRoute } from "../App";
import { DRAFTS_EVENT } from "./drafts-event";
import { usePendingCount } from "./shortcut";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("publish-shortcut", () => {
  it("keeps the old address of Publish working", () => {
    expect(parseRoute("#/?focus=publish")).toEqual({ name: "dashboard", focus: "publish" });
    expect(parseRoute("#/")).toEqual({ name: "dashboard" });
  });

  it("counts waiting changes plus browser drafts", async () => {
    localStorage.setItem(
      "crust:page:/team",
      JSON.stringify({ page: { path: "/team", title: "Team", description: "", puck: { root: { props: {} }, content: [] } }, updatedAt: "x", savedToGitHub: false }),
    );
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({ ok: true, lastPublish: { at: "x", url: "#" }, pages: [{ path: "/about", change: "edited" }], removed: [], moved: [], site: true, redirects: false }),
            { headers: { "Content-Type": "application/json" } },
          ),
      ),
    );
    const { result } = renderHook(() => usePendingCount(true, "edit"));
    await act(async () => {});
    expect(result.current).toBe(3);
  });

  it("counts a draft made while the number is showing, as the Publish panel does", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: true, lastPublish: { at: "x", url: "#" }, pages: [], removed: [], moved: [], site: true, redirects: false }), { headers: { "Content-Type": "application/json" } })));
    const { result } = renderHook(() => usePendingCount(true, "edit"));
    await act(async () => {});
    expect(result.current).toBe(1);
    localStorage.setItem("crust:page:/team", JSON.stringify({ page: { path: "/team", title: "Team", description: "", puck: { root: { props: {} }, content: [] } }, updatedAt: "x", savedToGitHub: false }));
    await act(async () => void window.dispatchEvent(new Event(DRAFTS_EVENT)));
    expect(result.current).toBe(2);
  });

  it("stays quiet before saving to GitHub is on", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const { result } = renderHook(() => usePendingCount(false));
    await act(async () => {});
    expect(result.current).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
