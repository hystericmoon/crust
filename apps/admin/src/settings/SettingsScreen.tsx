/**
 * F143: Settings, a screen of its own (#/settings): the site's name and language, how it shows on Google, its web
 * address, who may change it, templates and files, and the site from before a template. It was a list of rows and a
 * dialog inside the page editor. How the site looks is in Design, not here.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { displayUrl, seoAdvice, shorten, siteHost, siteSeoLimits, validateTokens } from "@crust/blocks";
import { publishRuns } from "../api-client";
import { AppTopBar } from "../app-frame/AppTopBar";
import type { SettingsGroup } from "../app-frame/SiteNav";
import { loadSavedAddress } from "../chrome-store";
import { PeoplePanel } from "../client/PeoplePanel";
import { desktopContent } from "../desktop/content";
import { ImageField } from "../media/ImageField";
import { addressNote, chooseLiveUrl } from "../publish/live-url";
import { PUBLISH_HREF } from "../publish/shortcut";
import { SIGN_OUT_URL } from "../sign-out";
import { useSiteStyle } from "../sections/site-style";
import { useStylesPanel } from "../styles-panel/context";
import { SaveBar, useInvalid } from "../styles-panel/useStyleSave";
import { PreviousSite } from "../templates/TemplateBanner";
import { HeadingShift } from "./heading";
import { SITE_ADDRESS_FIELD, SiteAddressGroup } from "./SiteAddress";
import { TemplateGroup } from "./TemplateGroup";
import { ThemePackGroup } from "./ThemePack";
import "../styles-panel/styles-panel.css";
import "./settings-screen.css";

/** Common languages for the site's language code; a code the site already has is kept even when it is not listed. */
const LANGUAGES: [string, string][] = [
  ["en", "English"], ["id", "Bahasa Indonesia"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"], ["pt", "Português"],
  ["it", "Italiano"], ["nl", "Nederlands"], ["ja", "日本語"], ["ko", "한국어"], ["zh", "中文"], ["ar", "العربية"],
];

type Validity = (field: string, valid: boolean) => void;

/** One part of the screen: its name on the left, what it holds on the right. The name takes focus when an address leads to it. */
export function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="se-part" aria-labelledby={`settings-${id}`}>
      <h2 id={`settings-${id}`} tabIndex={-1}>{title}</h2>
      <div className="se-body">{children}</div>
    </section>
  );
}

function YourSite({ onValidity }: { onValidity: Validity }) {
  const id = useId();
  const { details: d, onDetailsChange } = useStylesPanel();
  const nameOk = d.name.trim().length > 0;
  useEffect(() => onValidity("site-name", nameOk), [nameOk, onValidity]);
  const description = d.seo.description ?? "";
  const languages = LANGUAGES.some(([c]) => c === d.language) ? LANGUAGES : [[d.language, d.language] as [string, string], ...LANGUAGES];
  return (
    <Part id="site" title="Your site">
      <div className="se-field">
        <label className="st-field-label" htmlFor={`${id}-name`}>Site name</label>
        <input id={`${id}-name`} className="st-input" value={d.name} aria-invalid={!nameOk || undefined} aria-describedby={nameOk ? undefined : `${id}-name-error`} onChange={(e) => onDetailsChange({ ...d, name: e.target.value })} />
        {nameOk ? null : <p id={`${id}-name-error`} className="st-error">Give your site a name.</p>}
      </div>
      <div className="se-field">
        <label className="st-field-label" htmlFor={`${id}-about`}>What it’s about</label>
        <textarea id={`${id}-about`} className="st-input pg-textarea" rows={3} maxLength={siteSeoLimits.description} value={description} aria-describedby={`${id}-about-hint`} onChange={(e) => onDetailsChange({ ...d, seo: { ...d.seo, description: e.target.value } })} />
        <p id={`${id}-about-hint`} className="st-help">
          One or two sentences. Google and shared links show them for pages without their own description. {description.length} of about {seoAdvice.description} characters
          {description.length > seoAdvice.description ? ". Google usually cuts it there." : "."}
        </p>
      </div>
      <div className="se-field se-short">
        <label className="st-field-label" htmlFor={`${id}-lang`}>Language</label>
        <select id={`${id}-lang`} className="st-input" value={d.language} aria-describedby={`${id}-lang-hint`} onChange={(e) => onDetailsChange({ ...d, language: e.target.value })}>
          {languages.map(([code, name]) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
        <p id={`${id}-lang-hint`} className="st-help">The language your site is written in.</p>
      </div>
    </Part>
  );
}

function OnGoogle({ address, onValidity }: { address: string | null; onValidity: Validity }) {
  const id = useId();
  const { details: d, onDetailsChange } = useStylesPanel();
  const setSeo = (patch: Partial<typeof d.seo>) => onDetailsChange({ ...d, seo: { ...d.seo, ...patch } });
  const image = d.seo.image ?? "";
  const altOk = !image.trim() || !!d.seo.imageAlt?.trim();
  useEffect(() => onValidity("site-image-alt", altOk), [altOk, onValidity]);
  return (
    <Part id="google" title="On Google and in shared links">
      <div className="se-google" role="group" aria-label="How your site can look on Google">
        <span className="se-google-url">{address ? displayUrl(address, "/") : "Your web address"}</span>
        <span className="se-google-title">{d.name.trim() || "Your site"}</span>
        <span className="se-google-text">{shorten(d.seo.description?.trim() || "Write what your site is about, and it shows here.", seoAdvice.description)}</span>
      </div>
      <p className="st-help">Google may choose different words.</p>
      <div className="se-field">
        <ImageField label="Sharing picture" value={image} onChange={(src) => setSeo({ image: src })} onPick={(src, alt) => setSeo({ image: src, imageAlt: d.seo.imageAlt?.trim() ? d.seo.imageAlt : alt })} />
        <p className="st-help">Shown when someone shares your site in a chat or on social media. Pages with their own picture keep it.</p>
      </div>
      {image.trim() ? (
        <div className="se-field">
          <label className="st-field-label" htmlFor={`${id}-alt`}>Describe the picture (alt text)</label>
          <input id={`${id}-alt`} className="st-input" maxLength={siteSeoLimits.imageAlt} value={d.seo.imageAlt ?? ""} aria-invalid={!altOk || undefined} aria-describedby={altOk ? undefined : `${id}-alt-error`} onChange={(e) => setSeo({ imageAlt: e.target.value })} />
          {altOk ? null : <p id={`${id}-alt-error`} className="st-error">Describe the picture so people who can't see it know what it shows.</p>}
        </div>
      ) : null}
    </Part>
  );
}

/** Text and a button that shows its fields right below; opening moves focus to the first field. */
function Reveal({ label, open, onToggle, children }: { label: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open && !wasOpen.current) body.current?.querySelector<HTMLElement>("input, select, textarea, button, a")?.focus();
    wasOpen.current = open;
  }, [open]);
  return (
    <>
      <button type="button" className="st-button" aria-expanded={open} aria-controls={id} aria-label={open ? `Close: ${label}` : undefined} onClick={onToggle}>
        {open ? "Close" : label}
      </button>
      <div id={id} ref={body} className="se-reveal" hidden={!open}>
        {open ? children : null}
      </div>
    </>
  );
}

interface Live {
  url: string | null;
  notConnected: string | null;
}

/** Where the last publish put the site: the free address, for a site without its own. */
function useLive(githubOn: boolean): Live {
  const [live, setLive] = useState<Live>({ url: null, notConnected: null });
  useEffect(() => {
    if (!githubOn || desktopContent()) return;
    let here = true;
    void publishRuns().then((res) => {
      if (here && res.ok) setLive({ url: res.liveUrl ?? null, notConnected: res.notConnected ?? null });
    });
    return () => {
      here = false;
    };
  }, [githubOn]);
  return live;
}

function WebAddress({ live, startOpen, onValidity }: { live: Live; startOpen: boolean; onValidity: Validity }) {
  const { address, onAddressChange } = useStylesPanel();
  const [open, setOpen] = useState(startOpen);
  const own = siteHost(address);
  const note = addressNote(live.url, loadSavedAddress(address), live.notConnected);
  const at = own || (live.url ? siteHost(live.url) : "");
  return (
    <Part id="address" title="Web address">
      <p className="se-line">
        {at ? <strong className="se-address">{at}</strong> : desktopContent() ? "Not set yet. Your site uses the address your host gives it." : "Your site gets a free address when you publish it."}
      </p>
      {note ? <p className="st-help">{note}</p> : null}
      <Reveal
        label={own ? "Change the address" : "Use your own address"}
        open={open}
        onToggle={() => {
          // What was typed wrongly goes away with the field, so it can't keep Save blocked from out of sight.
          if (open) onValidity(SITE_ADDRESS_FIELD, true);
          setOpen(!open);
        }}
      >
        <SiteAddressGroup value={address} onChange={onAddressChange} onValidity={onValidity} />
      </Reveal>
    </Part>
  );
}

function TemplatesAndFiles({ startOpen, canExport }: { startOpen: "template" | "pack" | null; canExport: boolean }) {
  const style = useSiteStyle();
  const panel = useStylesPanel();
  const [open, setOpen] = useState(startOpen);
  const toggle = (g: "template" | "pack") => () => setOpen((cur) => (cur === g ? null : g));
  return (
    <Part id="template" title="Templates and files">
      <HeadingShift.Provider value={1}>
        <div className="se-item">
          <h3>Start from a template</h3>
          <p className="st-help">A complete site to make your own. The site you have now is kept.</p>
          <a className="st-button st-link-button" href="#/templates">See the templates</a>
        </div>
        <div className="se-item">
          <h3>Save as template</h3>
          <p className="st-help">Use this site as a starting point for new sites.</p>
          <Reveal label="Make a template" open={open === "template"} onToggle={toggle("template")}>
            <TemplateGroup site={panel.site} tokens={style.tokens} chrome={panel.chrome} canSave={canExport} loader={panel.templateLoader} connected={panel.githubOn} />
          </Reveal>
        </div>
        <div className="se-item">
          <h3>Theme pack</h3>
          <p className="st-help">Take this site's look to another Crust site, or bring one in, as one .crust file.</p>
          <Reveal label="Use a theme pack" open={open === "pack"} onToggle={toggle("pack")}>
            <ThemePackGroup
              siteName={panel.site.name}
              tokens={style.tokens}
              chrome={panel.chrome}
              canExport={canExport}
              onPreview={() => undefined}
              onApply={(p) => {
                if (p.tokens) style.setTokens(p.tokens);
                if (p.chrome) panel.onChromeChange({ header: { ...panel.chrome.header, ...p.chrome.header }, footer: { ...panel.chrome.footer, ...p.chrome.footer } });
              }}
            />
          </Reveal>
        </div>
      </HeadingShift.Provider>
    </Part>
  );
}

const PART_OF: Record<SettingsGroup, string> = { address: "address", people: "people", template: "template", "theme-pack": "template" };

export function SettingsScreen({ group }: { group?: SettingsGroup }) {
  const style = useSiteStyle();
  const panel = useStylesPanel();
  const { invalid, setValidity } = useInvalid();
  const live = useLive(panel.githubOn);
  const desktop = desktopContent() !== null;
  // An address that names a part (an old link, "Web address" in Publish) lands on it.
  useEffect(() => {
    if (!group) return;
    const heading = document.getElementById(`settings-${PART_OF[group]}`);
    heading?.scrollIntoView?.({ block: "start" });
    heading?.focus({ preventScroll: true });
  }, [group]);
  return (
    <div className="st">
      <AppTopBar where={<h1 className="af-title">Settings</h1>} />
      <main className="se">
        <YourSite onValidity={setValidity} />
        <OnGoogle address={siteHost(panel.address) ? panel.address : chooseLiveUrl(live.url, panel.address)} onValidity={setValidity} />
        <WebAddress key={group === "address" ? "open" : "closed"} live={live} startOpen={group === "address"} onValidity={setValidity} />
        {/* The desktop app is one person on one computer: nobody signs in there. */}
        {desktop ? (
          <Part id="publish" title="Where it publishes">
            <p className="st-help">Connect a host, or export the site as files.</p>
            <a className="st-button st-link-button" href={PUBLISH_HREF}>Open Publish</a>
          </Part>
        ) : (
          <Part id="people" title="People">
            <PeoplePanel pages={panel.pages} />
          </Part>
        )}
        <TemplatesAndFiles startOpen={group === "template" ? "template" : group === "theme-pack" ? "pack" : null} canExport={invalid.size === 0 && validateTokens(style.tokens).length === 0} />
        <PreviousSite githubOn={panel.githubOn} wrap={(children) => <Part id="previous" title="Previous site">{children}</Part>} />
        {/* On a phone the menu is a bar with the five screens only, so what the full menu keeps at its ends is here (F144). */}
        <p className="se-leave">
          {desktop ? (
            <a className="st-button st-link-button" href="#/sites">All sites</a>
          ) : (
            <a className="st-button st-link-button" href={SIGN_OUT_URL}>Sign out</a>
          )}
        </p>
        <SaveBar invalid={invalid} />
      </main>
    </div>
  );
}
