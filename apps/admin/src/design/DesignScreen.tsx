/**
 * F144: Design, how every page of the site looks. Rows on the left (a ready-made style, colours, fonts, buttons and
 * shapes, header and footer; F145: special pages, shared sections and templates); a row opens in place of the list. Beside it a page with the changes on it, before
 * they are saved. Rows and groups have addresses (app-frame/SiteNav: designScreenHref), so Back works and other
 * screens can lead to a field. The controls are the ones the Styles panel had (F092 to F111).
 */
import {
  applyLook,
  checkContrast,
  colorRoleInfo,
  colorRoles,
  matchingLook,
  sectionStyleIds,
  sectionStyleNames,
  spacingIncreases,
  spacingSteps,
  tokenLimits,
  designKinds,
  isDesignKind,
  validateTokens,
  designNames,
  type ColorRole,
  type DesignKind,
  type Page,
  type Site,
  type SpacingStep,
} from "@crust/blocks";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AppTopBar } from "../app-frame/AppTopBar";
import { FrameIcon, type FrameIconName } from "../app-frame/icons";
import { designPartOf, designScreenHref, type DesignGroup, type DesignPart } from "../app-frame/SiteNav";
import { SectionStyleEditor, StyleSwatch } from "../sections/controls";
import { useSiteStyle } from "../sections/site-style";
import { chromeProblems, FooterOptions, HeaderOptions } from "../settings/ChromeGroups";
import { groupForElement } from "../settings/pick";
import { ColorRow, ContrastPanel, FontField, FontPairs, NumberField, StyleLibrary, fontWeightNote } from "../settings/StyleControls";
import { ButtonOptions, CardOptions, LinkOptions, MotionOptions, TypeOptions } from "../settings/StyleGroups";
import { changedColours, groupChanged, resetColour, resetGroup, type StyleGroup } from "../styles-panel/changes";
import { useStylesPanel } from "../styles-panel/context";
import { SaveBar, useInvalid } from "../styles-panel/useStyleSave";
import { UndoMessage, UndoRedoButtons, installUndoKeys } from "../undo/OneUndo";
import { useTimeline } from "../undo/timeline";
import { designHref } from "../designs/DesignLinks";
import { loadDesigns, useDesigns } from "../designs/store";
import { useLinkedSections } from "../linked/store";
import { HeadingShift } from "../settings/heading";
import { TemplateGroup } from "../settings/TemplateGroup";
import { ThemePackGroup, type PackPreview } from "../settings/ThemePack";
import { drawDesign, drawPage, drawSection, usePreviewPosts, type Draw } from "./drawings";
import { Preview } from "./Preview";
import { SharedSections, sharedEditHref, SpecialPages } from "./reused";
import { specimenPage } from "./specimen";
import "../settings/settings.css";
import "../styles-panel/styles-panel.css";
import "./design.css";

type Tune = "colours" | "type" | "buttons" | "cards" | "links" | "spacing" | "motion" | "section-styles";

const PARTS: Record<DesignPart, { label: string; note: string; icon: FrameIconName; lede: string; tunes: Tune[] }> = {
  styles: { label: "Ready-made styles", note: "Change the whole look at once", icon: "brush", lede: "Each one sets colours, fonts, buttons, cards and links together. Spacing, page width and your pages stay as they are.", tunes: [] },
  colours: { label: "Colours", note: "Page, text, accent and section styles", icon: "sliders", lede: "Each colour has a job, so a change here restyles the whole site.", tunes: ["colours", "section-styles"] },
  fonts: { label: "Fonts", note: "Headings and text", icon: "text", lede: "Pick a pair: each card is set in its own fonts. Fonts are published with your site, so visitors' browsers never contact Google.", tunes: ["type"] },
  shapes: { label: "Buttons and shapes", note: "Buttons, cards, links, corners, spacing and motion", icon: "shapes", lede: "Open one to change it on every page.", tunes: ["buttons", "cards", "links", "spacing", "motion"] },
  header: { label: "Header, menu and footer", note: "The top and bottom of every page", icon: "header", lede: "Shown on every page. The menu marks the page a visitor is on.", tunes: [] },
  "special-pages": { label: "Special pages", note: "Posts, the blog and “Page not found”", icon: "blog", lede: "Crust makes these pages for you. Each has a built-in look until you change it.", tunes: [] },
  shared: { label: "Shared sections", note: "Edit once, changes everywhere", icon: "layers", lede: "Change one here and every page that uses it follows.", tunes: [] },
  templates: { label: "Templates", note: "Start again from a ready-made site, or save yours", icon: "layout", lede: "A template is a whole site: pages, photos and look.", tunes: [] },
};
/** The list in two: what restyles every page, and what is used in several places. */
const SHELVES: { title: string; parts: DesignPart[] }[] = [
  { title: "The look of every page", parts: ["styles", "colours", "fonts", "shapes", "header"] },
  { title: "Used in several places", parts: ["special-pages", "shared", "templates"] },
];
/** The groups that open and close inside a row; colours and fonts show at once. */
const GROUPS: Partial<Record<Tune, { label: string; group: DesignGroup }>> = {
  "section-styles": { label: "Section styles", group: "section-styles" },
  buttons: { label: "Buttons", group: "buttons" },
  cards: { label: "Cards", group: "cards" },
  links: { label: "Links", group: "links" },
  spacing: { label: "Spacing and corners", group: "spacing" },
  motion: { label: "Motion", group: "motion" },
};
const groupId = (group: DesignGroup) => `design-${group}`;
const EVERY_ELEMENT = "*";
/** What the preview shows besides pages (their paths start with a slash). */
const SPECIAL = "special:";
const SHARED = "shared:";
const after = (prefix: string, shown: string) => (shown.startsWith(prefix) ? shown.slice(prefix.length) : null);

/** A dot for a value that differs from what is saved. Said as "changed" by screen readers; the colour is not the only cue. */
function ChangedDot() {
  return (
    <>
      <span className="af-sr">, changed</span>
      <span className="sp-dot" aria-hidden="true" title="Changed, not saved yet" />
    </>
  );
}

/** Reset beside a changed row: puts that part back to what is saved. Visible "Reset", spoken "Reset <what>" (WCAG 2.5.3). */
function ResetButton({ what, onReset }: { what: string; onReset: () => void }) {
  return (
    <button type="button" className="sp-reset" aria-label={`Reset ${what}`} onClick={onReset}>
      Reset
    </button>
  );
}

/** One row that opens its controls in place. Only one is open at a time. F111: a dot and Reset when it has changes. */
function Disclosure({
  id,
  label,
  open,
  onToggle,
  changed,
  onReset,
  name,
  children,
}: {
  id: string;
  label: string;
  open: boolean;
  onToggle: () => void;
  changed?: boolean;
  onReset?: () => void;
  /** What Reset says, when the label carries extra words ("Colours (2 failing)"). */
  name?: string;
  children: ReactNode;
}) {
  const body = `${id}-body`;
  return (
    <li className="sp-row">
      <div className="sp-row-line">
        <h3 className="sp-row-h">
          <button type="button" id={id} className="sp-row-button" aria-expanded={open} aria-controls={body} onClick={onToggle}>
            <span className="sp-row-label">
              {label}
              {changed ? <ChangedDot /> : null}
            </span>
            <span aria-hidden="true" className="sp-chev">{open ? "▾" : "▸"}</span>
          </button>
        </h3>
        {changed && onReset ? <ResetButton what={name ?? label} onReset={onReset} /> : null}
      </div>
      <div id={body} role="region" aria-labelledby={id} className="sp-row-body" hidden={!open}>
        {open ? children : null}
      </div>
    </li>
  );
}

export interface DesignScreenProps {
  /** The row or group the address names, and the field to put the keyboard in. */
  group?: DesignGroup;
  field?: string;
  /** Reads a page for the preview; null when it isn't there. */
  loadPage: (path: string) => Promise<Page | null>;
}

export function DesignScreen({ group, field, loadPage }: DesignScreenProps) {
  const style = useSiteStyle();
  const panel = useStylesPanel();
  const draft = style.tokens;
  const saved = style.saved;
  const onChange = style.setTokens;
  const uid = useId();
  const part = group ? designPartOf(group) : null;
  const [openGroup, setOpenGroup] = useState<DesignGroup | null>(group ?? null);
  const [status, setStatus] = useState("");
  // F138: after Undo or Redo, "applied" may no longer be true; the Undo message says what happened.
  const undone = useTimeline().note?.count;
  useEffect(() => { if (undone) setStatus(""); }, [undone]);
  useEffect(() => installUndoKeys(document), []);
  const { invalid, setValidity } = useInvalid();
  const results = useMemo(() => checkContrast(draft.colors), [draft.colors]);
  const failing = results.filter((r) => !r.passes);
  const setColor = (role: ColorRole, value: string) => onChange({ ...draft, colors: { ...draft.colors, [role]: value } });
  const changedRoles = useMemo(() => changedColours(draft, saved), [draft, saved]);
  const reset = (tune: StyleGroup, label: string, focusId: string) => {
    if (!saved) return;
    onChange(resetGroup(draft, saved, tune));
    setStatus(`${label} put back to what is saved.`);
    // The Reset button goes away; keep focus on what it belonged to.
    setTimeout(() => document.getElementById(focusId)?.focus(), 0);
  };

  // F145: a theme pack that was opened but not used yet is shown in the preview only.
  const [pack, setPack] = useState<PackPreview | null>(null);
  const linked = useLinkedSections();
  // Coming back from a shared section's editor, its line is there once the sections have loaded.
  const waiting = part === "shared" && !!field && linked.sections === null;

  // Where the keyboard goes when the address changes: the named field, the group's button, the row's heading, or back on
  // the row you came from (WCAG 2.4.3). Not on the first draw of the plain screen, where the site menu decides.
  const [asked, setAsked] = useState(0);
  const before = useRef<{ part: DesignPart | null } | null>(null);
  useEffect(() => {
    const was = before.current;
    before.current = { part };
    setStatus("");
    if (group) setOpenGroup(group);
    if (!was && !group) return;
    // After the group has opened.
    const timer = setTimeout(() => {
      const el =
        (field ? (document.getElementById(field) ?? document.querySelector<HTMLElement>(`[data-chrome-field="${CSS.escape(field)}"]`)) : null) ??
        (group && group !== part ? document.getElementById(groupId(group)) : null) ??
        document.getElementById(part ? `${uid}-part` : `${uid}-row-${was?.part ?? ""}`);
      el?.scrollIntoView?.({ block: field ? "center" : group && group !== part ? "start" : "nearest" });
      el?.focus({ preventScroll: true });
    }, 0);
    return () => clearTimeout(timer);
  }, [group, field, part, uid, asked, waiting]);

  // The page beside the controls: Home first, any other page, or a sheet with every element.
  const [shown, setShown] = useState("/");
  const [page, setPage] = useState<Page | null | undefined>(undefined);
  const load = useRef(loadPage);
  load.current = loadPage;
  useEffect(() => {
    if (shown === EVERY_ELEMENT) return setPage(specimenPage());
    if (!shown.startsWith("/")) return;
    let current = true;
    void load.current(shown).catch(() => null).then((p) => {
      if (!current) return;
      // A site without a Home page yet: every element, rather than an empty preview.
      if (!p && shown === "/") setShown(EVERY_ELEMENT);
      else setPage(p);
    });
    return () => void (current = false);
  }, [shown]);
  const siteKey = JSON.stringify({ name: panel.site.name, language: panel.site.language, baseUrl: panel.address, header: panel.chrome.header, footer: panel.chrome.footer });
  const site = useMemo(() => {
    const own = JSON.parse(siteKey) as Omit<Site, "tokens">;
    const look = pack?.chrome;
    const chrome = look ? { header: { ...panel.chrome.header, ...look.header }, footer: { ...panel.chrome.footer, ...look.footer } } : {};
    return { ...own, ...chrome, tokens: pack?.tokens ?? draft } as Site;
  }, [siteKey, draft, pack]); // eslint-disable-line react-hooks/exhaustive-deps -- the header and footer are in siteKey
  const pages = panel.pages.some((p) => p.path === "/") ? panel.pages : [{ path: "/", title: "Home" }, ...panel.pages];

  // F145: a special page or a shared section in the preview while its row is open; the page you had comes back after.
  const special = after(SPECIAL, shown);
  const kind: DesignKind | null = isDesignKind(special) ? special : null;
  const section = linked.sections?.find((s) => s.id === after(SHARED, shown)) ?? null;
  const lastPage = useRef("/");
  if (kind === null && after(SHARED, shown) === null) lastPage.current = shown;
  const firstSection = linked.sections?.[0]?.id;
  useEffect(() => {
    setShown((now) => {
      if (part === "special-pages") return now.startsWith(SPECIAL) ? now : `${SPECIAL}post`;
      if (part === "shared") return now.startsWith(SHARED) ? now : firstSection ? `${SHARED}${firstSection}` : lastPage.current;
      return now.startsWith(SHARED) || now.startsWith(SPECIAL) ? lastPage.current : now;
    });
  }, [part, firstSection]);
  const { designs, status: designsStatus } = useDesigns();
  useEffect(() => {
    if (kind) void loadDesigns();
  }, [kind]);
  const posts = usePreviewPosts(panel.githubOn, kind !== null);
  const draw = useMemo<Draw | null>(() => {
    if (kind) return posts && designsStatus === "ready" ? drawDesign(kind, designs, posts) : null;
    if (section) return drawSection(section);
    return page ? drawPage(page) : null;
  }, [kind, posts, designs, designsStatus, section, page]);
  const pageName = kind ? designNames[kind] : section ? section.name : shown === EVERY_ELEMENT ? "Every element" : pages.find((p) => p.path === shown)?.title || shown;
  const edit = kind
    ? { href: designHref(kind), label: "Edit this design" }
    : section
      ? { href: sharedEditHref(section.id), label: "Edit this section" }
      : shown === EVERY_ELEMENT
        ? null
        : { href: `#/edit?path=${encodeURIComponent(shown)}`, label: "Edit this page" };

  const body = (id: Tune): ReactNode => {
    switch (id) {
      case "colours":
        return (
          <>
            <div className="st-rows">
              {colorRoles.map((role) => {
                const name = colorRoleInfo[role].name;
                const mine = results.filter((r) => r.fg === role || r.bg === role);
                const isChanged = changedRoles.includes(role);
                return (
                  <div key={role} className="sp-colour">
                    <ColorRow role={role} value={draft.colors[role]} failing={failing.filter((r) => r.fg === role)} onChange={(v) => setColor(role, v)} onValidity={setValidity} />
                    <div className="sp-colour-foot">
                      {mine.length ? (
                        <ul className="sp-checks" aria-label={`Contrast for ${name}`}>
                          {mine.map((r) => (
                            <li key={r.id} className={r.passes ? "sp-check" : "sp-check is-failing"}>
                              <span className="sp-check-label">{r.label}</span>{" "}
                              <span className="sp-check-ratio">{r.ratio.toFixed(1)}:1</span>{" "}
                              <span className="sp-check-word">{r.passes ? "Pass" : "Fails"}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {isChanged && saved ? (
                        <p className="sp-colour-changed">
                          <span className="sp-dot" aria-hidden="true" />
                          <span>{`Changed from ${saved.colors[role]}`}</span>
                          <ResetButton
                            what={name}
                            onReset={() => {
                              onChange(resetColour(draft, saved, role));
                              setStatus(`${name} put back to ${saved.colors[role]}.`);
                              setTimeout(() => document.getElementById(`color-${role}`)?.focus(), 0);
                            }}
                          />
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
            <ContrastPanel
              results={results}
              colors={draft.colors}
              onApply={(role, value) => {
                setColor(role, value);
                setStatus(`${colorRoleInfo[role].name} set to ${value}.`);
              }}
            />
          </>
        );
      case "type":
        return (
          <>
            <FontPairs fonts={draft.fonts} onPick={(fonts) => onChange({ ...draft, fonts })} />
            <FontField label="Heading font" value={draft.fonts.heading} sample="Build fast sites, visually" onChange={(v) => onChange({ ...draft, fonts: { ...draft.fonts, heading: v } })} heading />
            <FontField label="Body font" value={draft.fonts.body} sample="Design pages with blocks and design tokens." onChange={(v) => onChange({ ...draft, fonts: { ...draft.fonts, body: v } })} />
            <p className="st-help" aria-live="polite">{fontWeightNote(draft.fonts)}</p>
            <TypeOptions tokens={draft} onChange={onChange} />
          </>
        );
      case "buttons":
        return <ButtonOptions tokens={draft} onChange={onChange} />;
      case "cards":
        return <CardOptions tokens={draft} onChange={onChange} />;
      case "links":
        return <LinkOptions tokens={draft} onChange={onChange} />;
      case "motion":
        return <MotionOptions tokens={draft} onChange={onChange} />;
      case "spacing":
        return (
          <>
            <p className="st-lede">The steps you pick from for section padding, gaps and spacers. 1 rem is 16 px.</p>
            <div className="st-spacing">
              {spacingSteps
                .filter((s): s is Exclude<SpacingStep, "none"> => s !== "none")
                .map((step) => (
                  <div className="st-spacing-row" key={step}>
                    <NumberField id={`spacing-${step}`} label={step.toUpperCase()} unit="rem" step={0.25} {...tokenLimits.spacing} value={draft.spacing[step]}
                      onChange={(v) => onChange({ ...draft, spacing: { ...draft.spacing, [step]: v } })} onValidity={setValidity} />
                  </div>
                ))}
            </div>
            {spacingIncreases(draft.spacing) ? null : <p className="st-warning">Each step should be larger than the one before, or the choices in the builder get confusing.</p>}
            <NumberField id="radius" label="Corner radius" unit="px" step={1} {...tokenLimits.radius} value={draft.radius} hint="Buttons, cards and images." onChange={(v) => onChange({ ...draft, radius: v })} onValidity={setValidity} />
            <NumberField id="maxWidth" label="Page width" unit="px" step={10} {...tokenLimits.maxWidth} value={draft.maxWidth}
              hint="The widest your content gets on large screens. Around 1100–1280 px reads well." onChange={(v) => onChange({ ...draft, maxWidth: v })} onValidity={setValidity} />
          </>
        );
      case "section-styles":
        return (
          <>
            <p className="st-lede">Four looks for whole sections. Each section picks one in the builder; a change here restyles every section that uses it.</p>
            {sectionStyleIds.map((sid) => (
              <div className="sx-settings-style" key={sid} role="group" aria-labelledby={`${uid}-sx-${sid}`}>
                <h4 id={`${uid}-sx-${sid}`} className="sx-settings-name">
                  <StyleSwatch tokens={draft} id={sid} />
                  {sectionStyleNames[sid]} sections
                </h4>
                <SectionStyleEditor tokens={draft} id={sid} onChange={onChange} />
              </div>
            ))}
          </>
        );
    }
  };

  const disclosure = (tune: Tune) => {
    const { label, group: g } = GROUPS[tune]!;
    return (
      <Disclosure
        key={tune}
        id={groupId(g)}
        label={label}
        open={openGroup === g}
        onToggle={() => setOpenGroup((o) => (o === g ? null : g))}
        changed={groupChanged(draft, saved, tune)}
        onReset={() => reset(tune, label, groupId(g))}
      >
        {body(tune)}
      </Disclosure>
    );
  };
  /** A group with controls of its own, without the dot and Reset of the style groups. */
  const opener = (g: DesignGroup, label: string, children: ReactNode) => (
    <Disclosure id={groupId(g)} label={label} open={openGroup === g} onToggle={() => setOpenGroup((o) => (o === g ? null : g))}>
      {children}
    </Disclosure>
  );
  /** A file never carries a value the site itself couldn't save. */
  const canExport = invalid.size === 0 && validateTokens(draft).length === 0;
  const partChanged = (p: DesignPart) =>
    p === "header" ? panel.chromeDirty : PARTS[p].tunes.some((t) => groupChanged(draft, saved, t));

  const fixes = (p: DesignPart) => {
    if (p === "header") return (["header", "footer"] as const).some((g) => chromeProblems(panel.chrome, g).length) ? "Something needs fixing before you can save" : null;
    if (p !== "colours" || !failing.length) return null;
    return failing.length === 1 ? "1 pair is hard to read" : `${failing.length} pairs are hard to read`;
  };

  const list = (
    <nav aria-label="Design" className="ds-list">
      {SHELVES.map((shelf, i) => (
        <div key={shelf.title} className="ds-group">
          <h2 className="ds-shelf" id={`${uid}-shelf-${i}`}>{shelf.title}</h2>
          <ul aria-labelledby={`${uid}-shelf-${i}`}>
            {shelf.parts.map((p) => (
              <li key={p}>
                <a id={`${uid}-row-${p}`} className="ds-row" href={designScreenHref(p)}>
                  <FrameIcon name={PARTS[p].icon} size={20} />
                  <span className="ds-row-words">
                    <strong>
                      {PARTS[p].label}
                      {partChanged(p) ? <ChangedDot /> : null}
                    </strong>
                    <span className="ds-row-note">{PARTS[p].note}</span>
                    {fixes(p) ? <span className="ds-row-fails">{fixes(p)}</span> : null}
                  </span>
                  <FrameIcon name="next" size={16} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  const open = part ? PARTS[part] : null;
  // Colours and fonts show their controls at once, with Reset beside the name.
  const lead = open?.tunes.find((t) => !GROUPS[t]);
  const rest = open?.tunes.filter((t) => GROUPS[t]) ?? [];
  const detail = part && open ? (
    <section className="ds-part" aria-labelledby={`${uid}-part`}>
      <a className="ds-back" href={designScreenHref()}>
        <FrameIcon name="back" size={16} />
        All design
      </a>
      <div className="ds-part-head">
        <h2 id={`${uid}-part`} tabIndex={-1}>{open.label}</h2>
        {lead && groupChanged(draft, saved, lead) ? <ResetButton what={open.label} onReset={() => reset(lead, open.label, `${uid}-part`)} /> : null}
      </div>
      <p className="st-lede">{open.lede}</p>
      <p className="sp-status" role="status" aria-live="polite">{status}</p>
      {part === "styles" ? (
        <StyleLibrary
          tokens={draft}
          onPick={(look, variation) => {
            const now = matchingLook(draft);
            if (now?.look.id === look.id && now.variation.id === variation.id) return;
            onChange(applyLook(draft, look, variation));
            setStatus(`${look.name}, ${variation.name} applied. Undo brings back the look you had.`);
          }}
        />
      ) : null}
      {part === "styles" ? (
        <ul className="sp-list ds-after">
          {opener("theme-pack", "Theme pack (a look as a file)", (
            <HeadingShift.Provider value={1}>
              <p className="st-lede">Take this site's look to another Crust site, or bring one in, as one .crust file.</p>
              <ThemePackGroup
                siteName={panel.site.name}
                tokens={draft}
                chrome={panel.chrome}
                canExport={canExport}
                onPreview={setPack}
                onApply={(p) => {
                  if (p.tokens) onChange(p.tokens);
                  if (p.chrome) panel.onChromeChange({ header: { ...panel.chrome.header, ...p.chrome.header }, footer: { ...panel.chrome.footer, ...p.chrome.footer } });
                }}
              />
            </HeadingShift.Provider>
          ))}
        </ul>
      ) : null}
      {part === "special-pages" ? <SpecialPages shown={kind} onShow={(k) => setShown(`${SPECIAL}${k}`)} /> : null}
      {part === "shared" ? <SharedSections shown={section?.id ?? null} onShow={(s) => setShown(`${SHARED}${s}`)} /> : null}
      {part === "templates" ? (
        <>
          <div className="ds-block">
            <h3>Start from a template</h3>
            <p className="st-help">Look through the templates first; nothing changes until you confirm. The site you have now is kept, and you can bring it back in <a href="#/settings">Settings</a>.</p>
            <a className="st-button st-button-primary st-link-button" href="#/templates">See the templates</a>
          </div>
          <ul className="sp-list ds-after">
            {opener("save-template", "Save this site as a template", (
              <HeadingShift.Provider value={1}>
                <TemplateGroup site={panel.site} tokens={draft} chrome={panel.chrome} canSave={canExport} loader={panel.templateLoader} connected={panel.githubOn} />
              </HeadingShift.Provider>
            ))}
          </ul>
        </>
      ) : null}
      {lead ? <div className="ds-lead">{body(lead)}</div> : null}
      {rest.length ? <ul className="sp-list">{rest.map(disclosure)}</ul> : null}
      {part === "header" ? (
        <ul className="sp-list">
          {opener("site-header", "Header and menu", <HeaderOptions chrome={panel.chrome} onChange={panel.onChromeChange} tokens={draft} pages={panel.pages} />)}
          {opener("footer", "Footer", <FooterOptions chrome={panel.chrome} onChange={panel.onChromeChange} tokens={draft} pages={panel.pages} />)}
        </ul>
      ) : null}
    </section>
  ) : null;

  return (
    <div className="st">
      <AppTopBar where={<h1 className="af-title">Design</h1>} tools={<UndoRedoButtons />} />
      <main className="ds">
        <div className="ds-controls">
          {detail ?? list}
          <SaveBar invalid={invalid} />
        </div>
        <div className="ds-aside">
          {draw ? (
            <Preview
              site={site}
              draw={draw}
              note={pack ? "Theme pack, not used yet" : "Preview, not live yet"}
              title={`Preview: ${pageName}`}
              tools={
                <div className="ds-tools">
                  <label className="af-sr" htmlFor={`${uid}-page`}>Show in the preview</label>
                  <select id={`${uid}-page`} className="st-input ds-page" value={shown} onChange={(e) => setShown(e.target.value)}>
                    {pages.map((p) => (
                      <option key={p.path} value={p.path}>{p.title || p.path}</option>
                    ))}
                    <option value={EVERY_ELEMENT}>Every element</option>
                    {part === "special-pages" || kind ? (
                      <optgroup label="Special pages">
                        {designKinds.map((k) => (
                          <option key={k} value={`${SPECIAL}${k}`}>{designNames[k]}</option>
                        ))}
                      </optgroup>
                    ) : null}
                    {(part === "shared" || section) && linked.sections?.length ? (
                      <optgroup label="Shared sections">
                        {linked.sections.map((s) => (
                          <option key={s.id} value={`${SHARED}${s.id}`}>{s.name}</option>
                        ))}
                      </optgroup>
                    ) : null}
                  </select>
                  {edit ? <a className="st-button st-link-button ds-edit" href={edit.href}>{edit.label}</a> : null}
                </div>
              }
              onPick={kind || section ? undefined : (role, el) => {
                const g = groupForElement(el);
                const to = g ? designScreenHref(g) : designScreenHref("colours", `color-${role}`);
                // Already there, but perhaps closed again: the address doesn't change, so go there by hand.
                if (location.hash === to) setAsked((n) => n + 1);
                else location.hash = to;
              }}
            />
          ) : (
            <p className="ds-loading" role="status">{!kind && page === null ? "That page can't be shown. Pick another." : "Loading the preview…"}</p>
          )}
        </div>
      </main>
      <UndoMessage />
    </div>
  );
}
