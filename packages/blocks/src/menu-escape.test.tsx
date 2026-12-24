// @vitest-environment happy-dom
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { defaultHeader, MENU_SCRIPT, SiteHeaderView } from "./chrome";

const header = defaultHeader("Harbour", [{ path: "/", title: "Home" }, { path: "/prices", title: "Prices" }]);
const escape = (on: Element = document.activeElement ?? document.body) => on.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
const menu = () => document.querySelector<HTMLDetailsElement>(".cr-nav-phone")!;

describe("A-02: Escape closes the phone menu on every site", () => {
  beforeAll(() => {
    // The script exactly as it is published.
    new Function(MENU_SCRIPT)();
  });
  beforeEach(() => {
    document.body.innerHTML = `${renderToStaticMarkup(<SiteHeaderView header={header} path="/" />)}<main><input></main>`;
    menu().open = true;
  });

  it("from a link inside, and puts focus back on Menu", () => {
    menu().querySelector<HTMLElement>("a")!.focus();
    escape();
    expect(menu().open).toBe(false);
    expect(document.activeElement).toBe(menu().querySelector("summary"));
  });

  it("when nothing has focus, as in Safari after a click", () => {
    escape(document.body);
    expect(menu().open).toBe(false);
  });

  it("not while someone types elsewhere, and not with another key", () => {
    const field = document.querySelector("input")!;
    field.focus();
    escape();
    expect(menu().open).toBe(true);
    expect(document.activeElement).toBe(field);
    menu().querySelector<HTMLElement>("a")!.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
    expect(menu().open).toBe(true);
  });
});
