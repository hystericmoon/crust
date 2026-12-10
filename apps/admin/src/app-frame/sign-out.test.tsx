// @vitest-environment happy-dom
/** F118: Sign out is reachable from every screen on the web: list screens, the editor's Help panel, the phone's More sheet. Never in the desktop app. */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setDesktopContent } from "../desktop/content";
import { SIGN_OUT_URL } from "../sign-out";
import { LinkedSectionsProvider } from "../linked/store";
import { railPlugins } from "./rail";
import { SiteNav } from "./SiteNav";

vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));
// The next-steps link reads Puck's state; the Help panel's Sign out doesn't need it.
vi.mock("../page-first/PageFirst", async (orig) => ({ ...(await orig<typeof import("../page-first/PageFirst")>()), NextStepsLink: () => null }));

afterEach(() => {
  cleanup();
  setDesktopContent(null);
  localStorage.clear();
});

const signOuts = () => screen.queryAllByRole("link", { name: "Sign out", hidden: true });

function editorHelp() {
  const plugins = railPlugins({ pages: () => [{ path: "/", title: "Home" }], hrefFor: (p) => `#/edit?path=${p}` });
  const Render = plugins.find((p) => p.name === "your-site")!.render!;
  render(
    <LinkedSectionsProvider githubOn={false}>
      <Render />
    </LinkedSectionsProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: /^Help/ }));
}

describe("F118 sign-out is everywhere", () => {
  it("is in the editor's Help panel on the web, pointing at Cloudflare Access's sign-out address", () => {
    editorHelp();
    const links = signOuts();
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute("href")).toBe(SIGN_OUT_URL);
  });

  it("is not in the desktop app's editor", () => {
    setDesktopContent({ site: {}, pages: [], posts: [], folder: "/x", siteId: "x" } as never);
    editorHelp();
    expect(signOuts()).toHaveLength(0);
  });

  it("is in the list screens' menu and the phone's More sheet", () => {
    render(<SiteNav mode="list" />);
    const hrefs = signOuts().map((a) => a.getAttribute("href"));
    expect(hrefs).toHaveLength(2);
    expect(new Set(hrefs)).toEqual(new Set([SIGN_OUT_URL]));
  });

  it("is in the editor's menu markup too (shown on the phone's More sheet; the narrow desktop rail hides it)", () => {
    render(<SiteNav mode="rail" />);
    expect(signOuts().length).toBeGreaterThan(0);
  });
});
