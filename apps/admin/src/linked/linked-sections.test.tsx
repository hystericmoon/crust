// @vitest-environment happy-dom
/** F118: the footer counts as a use of its linked section, in this browser's draft mode. */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FOOTER_USE, footerSectionId } from "@crust/blocks";
import { CHROME_KEY } from "../chrome-store";
import { LinkedSectionsProvider, useLinkedSections, type LinkedSections } from "./store";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const footer = (extra: object) => ({ header: {}, footer: { show: true, text: "", columns: [], copyright: "", style: "dark", ...extra } });

describe("F118 footer counts as a use of its linked section", () => {
  it("reads only a shown footer made of a linked section", () => {
    expect(footerSectionId(footer({ kind: "blocks", section: "footer" }))).toBe("footer");
    expect(footerSectionId(footer({ kind: "blocks", section: "footer", show: false }))).toBeNull();
    expect(footerSectionId(footer({ kind: "simple" }))).toBeNull();
    expect(footerSectionId(footer({ kind: "blocks", section: "" }))).toBeNull();
    expect(footerSectionId(null)).toBeNull();
  });

  it("shows in the usage and blocks Remove, like a page", async () => {
    localStorage.setItem("crust:sections", JSON.stringify([{ id: "footer", name: "Footer", savedAt: "", content: [{ type: "Text", props: { id: "t" } }] }]));
    localStorage.setItem(CHROME_KEY, JSON.stringify(footer({ kind: "blocks", section: "footer" })));
    let api!: LinkedSections;
    const Probe = () => ((api = useLinkedSections()), null);
    render(
      <LinkedSectionsProvider githubOn={false}>
        <Probe />
      </LinkedSectionsProvider>,
    );
    expect(api.usage.footer).toEqual([FOOTER_USE]);
    let problem: string | null = null;
    await act(async () => void (problem = await api.remove("footer")));
    expect(problem).toBe("Still on Site footer. Unlink or remove it there first.");
    expect(api.get("footer")).toBeTruthy();
    localStorage.setItem(CHROME_KEY, JSON.stringify(footer({ kind: "simple" })));
    await act(async () => void (problem = await api.remove("footer")));
    expect(problem).toBeNull();
  });
});
