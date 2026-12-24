/** Test helper: the Design or Settings screen with real state behind it, as App gives it. */
import { defaultTokens, migrateChrome, type Page, type Site, type SiteChrome, type SiteTokens } from "@crust/blocks";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { vi } from "vitest";
import type { DesignGroup, SettingsGroup } from "../app-frame/SiteNav";
import type { SiteDetails } from "../chrome-store";
import { MyLayoutsProvider } from "../layouts/mine";
import { LinkedSectionsProvider } from "../linked/store";
import { SiteStyleContext } from "../sections/site-style";
import type { PageOption } from "../settings/ChromeGroups";
import { SettingsScreen } from "../settings/SettingsScreen";
import { StylesPanelContext } from "../styles-panel/context";
import { bundledLoader, type TemplateLoader } from "../templates/collect";
import { DesignScreen } from "./DesignScreen";

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

export const testSite: Site = { name: "Test", baseUrl: "https://example.pages.dev", language: "en", tokens: defaultTokens };
export const testPage: Page = {
  path: "/",
  title: "Home",
  description: "d",
  puck: { root: { props: {} }, content: [{ type: "Heading", props: { id: "h", text: "Hello", level: "h1", align: "left" } }] },
};

interface Options {
  tokens?: SiteTokens;
  /** What is saved, when the draft starts out different. */
  saved?: SiteTokens;
  chrome?: SiteChrome;
  pages?: PageOption[];
  address?: string;
  templateLoader?: TemplateLoader;
  githubOn?: boolean;
  loadPage?: (path: string) => Promise<Page | null>;
}

function setup(o: Options, screenOf: (at?: string, field?: string) => React.ReactElement, first?: string, firstField?: string) {
  const start = { saved: o.saved ?? o.tokens ?? defaultTokens, tokens: o.tokens ?? defaultTokens, chrome: o.chrome ?? migrateChrome(testSite, o.pages ?? []), address: o.address ?? testSite.baseUrl };
  const onSave = vi.fn(async (_tokens: SiteTokens) => "Saved.");
  const latest = { tokens: start.tokens, chrome: start.chrome, address: start.address };
  let move: (at?: string, field?: string) => void = () => undefined;
  function Harness() {
    const [where, setWhere] = useState<{ at?: string; field?: string }>({ at: first, field: firstField });
    const [saved, setSaved] = useState({ tokens: start.saved, chrome: start.chrome, address: start.address });
    const [tokens, setTokens] = useState(start.tokens);
    const [chrome, setChrome] = useState(start.chrome);
    const [address, setAddress] = useState(start.address);
    const [details, setDetails] = useState<SiteDetails>({ name: testSite.name, language: testSite.language, seo: {} });
    Object.assign(latest, { tokens, chrome, address });
    move = (at, field) => setWhere({ at, field });
    const changed = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
    const save = () => {
      setSaved({ tokens, chrome, address });
      return onSave(tokens);
    };
    const discard = () => {
      setTokens(saved.tokens);
      setChrome(saved.chrome);
      setAddress(saved.address);
    };
    return (
      <SiteStyleContext.Provider value={{ tokens, setTokens, saved: saved.tokens, dirty: changed(tokens, saved.tokens), save, discard }}>
        <StylesPanelContext.Provider
          value={{
            site: testSite,
            details,
            onDetailsChange: setDetails,
            detailsDirty: false,
            chrome,
            onChromeChange: setChrome,
            chromeDirty: changed(chrome, saved.chrome),
            keepSampleWords: () => undefined,
            pages: o.pages ?? [],
            address,
            onAddressChange: setAddress,
            addressDirty: address !== saved.address,
            templateLoader: o.templateLoader ?? bundledLoader,
            githubOn: o.githubOn ?? false,
            save,
            discard,
          }}
        >
          {screenOf(where.at, where.field)}
        </StylesPanelContext.Provider>
      </SiteStyleContext.Provider>
    );
  }
  render(
    <MyLayoutsProvider githubOn={false}>
      <LinkedSectionsProvider githubOn={false}>
        <Harness />
      </LinkedSectionsProvider>
    </MyLayoutsProvider>,
  );
  return {
    onSave,
    tokens: () => latest.tokens,
    chrome: () => latest.chrome,
    address: () => latest.address,
    /** Another address, as the router would give it; waits for the focus move. */
    go: async (at?: string, field?: string) => {
      act(() => move(at, field));
      await settle();
    },
  };
}

/** Lets the page of the preview and the focus of an address arrive. */
export const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 5))));

export function openDesign(group?: DesignGroup, o: Options = {}, field?: string) {
  const loadPage = o.loadPage ?? (async (path: string) => (path === "/" ? testPage : null));
  return setup(o, (at, f) => <DesignScreen group={at as DesignGroup | undefined} field={f} loadPage={loadPage} />, group, field);
}

export function openSettings(group?: SettingsGroup, o: Options = {}) {
  return setup(o, (at) => <SettingsScreen group={at as SettingsGroup | undefined} />, group);
}

export const saveNow = () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "Save" })));
/** What the save bar says. */
export const saveStatus = () => document.querySelector(".sp-save .sp-status")?.textContent ?? "";
/** What an open row of the Design screen says. */
export const partStatus = () => document.querySelector(".ds-part > .sp-status")?.textContent ?? "";
