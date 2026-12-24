// @vitest-environment happy-dom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { exceptionOf, pageStatus } from "./list-view";
import { PageList } from "./PageList";
import type { PageRow } from "./store";

afterEach(cleanup);

const row = (over: Partial<PageRow>): PageRow => ({ path: "/about", title: "About", lastEdited: null, localChanges: false, inRepo: true, ...over });

describe("page-status: one status per page", () => {
  it("names where the latest version is, most urgent first", () => {
    expect(pageStatus(row({ inRepo: false, localChanges: true }), true, true).label).toBe("Only in this browser");
    expect(pageStatus(row({ localChanges: true, unpublished: "edited" }), true, true).label).toBe("Changes not saved");
    expect(pageStatus(row({ unpublished: "new" }), true, true).label).toBe("Not live yet");
    expect(pageStatus(row({ unpublished: "edited" }), true, true).label).toBe("Edits not live yet");
    expect(pageStatus(row({}), true, true).label).toBe("Live");
    // Without knowing what the last publish held, don't claim "Live".
    expect(pageStatus(row({}), true, false).label).toBe("Saved");
  });

  it("before GitHub is switched on, says what it can", () => {
    expect(pageStatus(row({}), false, false).label).toBe("Built into the app");
    expect(pageStatus(row({ localChanges: true }), false, false).label).toBe("Only in this browser");
  });

  it("a page that is live, saved or built in is no exception", () => {
    expect(exceptionOf(row({}), true, true)).toBeNull();
    expect(exceptionOf(row({}), true, false)).toBeNull();
    expect(exceptionOf(row({}), false, false)).toBeNull();
    expect(exceptionOf(row({ unpublished: "new" }), true, true)?.label).toBe("Not live yet");
  });

  it("labels only what is out of the ordinary (F148)", () => {
    render(
      <PageList
        siteName="Demo"
        rows={[row({ path: "/", title: "Home" }), row({ localChanges: true, unpublished: "edited" })]}
        sourceNote=""
        githubOn
        liveKnown
        onCreate={() => {}}
      />,
    );
    const items = Array.from(document.querySelectorAll(".pp-item[data-item]"));
    const home = items.find((i) => i.getAttribute("data-item") === "/")!;
    const about = items.find((i) => i.getAttribute("data-item") === "/about")!;
    expect(home.querySelector(".pp-tag")).toBeNull();
    expect(about.querySelector(".pp-tag")!.textContent).toBe("Changes not saved");
    expect(about.textContent).not.toContain("Edits not live yet");
  });
});
