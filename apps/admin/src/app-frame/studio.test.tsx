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
  it("puts one bar across the top, with Publish at its end, over this page and the site (F147)", () => {
    expect(studio).toMatch(/grid-template-areas:\s*"header header header"\s*"sidenav editor right"\s*"left editor right"/);
    expect(studio).toMatch(/--st-side:\s*380px/);
    expect(studio).toMatch(/grid-template-columns:\s*var\(--st-side\) minmax\(0, 1fr\) 0/);
  });

  it("keeps the settings panel's column when it is open", () => {
    expect(studio).toMatch(/rightSideBarVisible_"\][^{]*\{\s*grid-template-columns:\s*var\(--st-side\) minmax\(0, 1fr\) var\(--puck-sidebar-right-width\)/);
  });

  it("floats the tools over the site's corner only in full-size preview", () => {
    expect(studio).toMatch(/:root\[data-studio-full\] \.Puck \.af-top > \.af-tools \{[^}]*position:\s*absolute;[^}]*bottom:\s*16px/);
    expect(studio).not.toMatch(/\n  \.Puck \.af-top > \.af-tools \{/);
  });

  it("folds the sidebar to nothing in full-size preview but keeps the tool bar floating", () => {
    expect(studio).toMatch(/:root\[data-studio-full\] \.Puck \[class\*="_PuckLayout-inner_"\] \{\s*grid-template-columns:\s*0 minmax\(0, 1fr\) 0/);
    expect(studio).toMatch(/:root\[data-studio-full\] \.Puck \.af-top > :not\(\.af-tools\)/);
  });

  it("shows no tab strip: This page is the only place left in the sidebar (F147)", () => {
    expect(studio).toMatch(/\.Puck \[class\*="_PuckLayout-nav_"\] \{ display: none; \}/);
  });
});

describe("F107 Publish", () => {
  it("is sodium with dark words", () => {
    expect(look).toMatch(/:root \.af-hero \{[^}]*color:\s*var\(--app-pri-fg\)[^}]*background:\s*linear-gradient\(var\(--app-pri\), var\(--app-pri\)\)/);
    expect(look).toMatch(/:root \.af-hero:hover \{[^}]*var\(--app-pri-hover\)/);
  });
});
