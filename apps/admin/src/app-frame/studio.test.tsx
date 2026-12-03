// @vitest-environment happy-dom
/** F107: Sidebar studio. The frame becomes one left sidebar plus the site at full size, with a Full-size preview switch. */
import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { isStudioFull, setStudioFull, useStudioFull } from "./studio";

const css = readFileSync("apps/admin/src/app-frame/app-frame.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const look = readFileSync("apps/admin/src/app-theme/app-look.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const bar = readFileSync("apps/admin/src/app-frame/EditorBar.tsx", "utf8");
const studio = css.slice(css.indexOf("@media (min-width: 900px)"));

function Toggle() {
  const [full, setFull] = useStudioFull();
  return (
    <button type="button" aria-pressed={full} aria-label="Full-size preview" onClick={() => setFull(!full)}>
      x
    </button>
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-studio-full");
});

describe("F107 full-size preview", () => {
  it("is off until chosen, and the choice is kept in this browser", () => {
    expect(isStudioFull()).toBe(false);
    act(() => setStudioFull(true));
    expect(isStudioFull()).toBe(true);
    act(() => setStudioFull(false));
    expect(isStudioFull()).toBe(false);
  });

  it("is a pressed button that marks <html> so the sidebar folds away, and comes back on a second press", () => {
    render(<Toggle />);
    const button = screen.getByRole("button", { name: "Full-size preview" });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(document.documentElement.hasAttribute("data-studio-full")).toBe(true);
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(document.documentElement.hasAttribute("data-studio-full")).toBe(false);
  });

  it("clears the mark when the builder closes", () => {
    act(() => setStudioFull(true));
    const { unmount } = render(<Toggle />);
    expect(document.documentElement.hasAttribute("data-studio-full")).toBe(true);
    unmount();
    expect(document.documentElement.hasAttribute("data-studio-full")).toBe(false);
  });

  it("sits in the builder's tool bar with an icon and a spoken name", () => {
    expect(bar).toMatch(/<SidebarToggle \/>/);
    expect(bar).toMatch(/aria-label="Full-size preview"/);
  });
});

describe("F107 sidebar layout", () => {
  it("puts the header, the two place tabs and the panel in one left column beside the site", () => {
    expect(studio).toMatch(/grid-template-areas:\s*"header editor right"\s*"sidenav editor right"\s*"left editor right"/);
    expect(studio).toMatch(/--st-side:\s*380px/);
    expect(studio).toMatch(/grid-template-columns:\s*var\(--st-side\) minmax\(0, 1fr\) 0/);
  });

  it("keeps the settings panel's column when it is open", () => {
    expect(studio).toMatch(/rightSideBarVisible_"\][^{]*\{\s*grid-template-columns:\s*var\(--st-side\) minmax\(0, 1fr\) var\(--puck-sidebar-right-width\)/);
  });

  it("moves the device switch and undo/redo to a bar along the sidebar's foot, and reserves room for it", () => {
    expect(studio).toMatch(/\.af-top > \.af-tools \{[^}]*position:\s*absolute;[^}]*bottom:\s*0/);
    expect(studio).toMatch(/_Sidebar--left_"\] \{[^}]*padding-bottom:\s*var\(--st-bar\)/);
  });

  it("folds the sidebar to nothing in full-size preview but keeps the tool bar floating", () => {
    expect(studio).toMatch(/:root\[data-studio-full\] \.Puck \[class\*="_PuckLayout-inner_"\] \{\s*grid-template-columns:\s*0 minmax\(0, 1fr\) 0/);
    expect(studio).toMatch(/:root\[data-studio-full\] \.Puck \.af-top > :not\(\.af-tools\)/);
  });

  it("marks the open place tab with the sodium outline tone (3:1 against the panel)", () => {
    expect(studio).toMatch(/_NavItem--active_"\] > \[class\*="_NavItem-link_"\] \{[^}]*border-bottom-color:\s*var\(--app-sun-line\)/);
  });

  it("keeps tab and tool targets at least 44px tall", () => {
    expect(studio).toMatch(/_NavItem-link_"\] \{[^}]*min-height:\s*44px/);
    expect(studio).toMatch(/--st-bar:\s*60px/);
  });
});

describe("F107 Publish", () => {
  it("is sodium with dark words", () => {
    expect(look).toMatch(/:root \.af-hero \{[^}]*color:\s*var\(--app-sun-fg\)[^}]*background:\s*linear-gradient\(var\(--app-sun\), var\(--app-sun\)\)/);
    expect(look).toMatch(/:root \.af-hero:hover \{[^}]*var\(--app-sun-hover\)/);
  });
});
