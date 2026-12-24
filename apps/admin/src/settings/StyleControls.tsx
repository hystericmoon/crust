/** The controls for colours, contrast, ready-made styles, fonts and measures, used by the Design screen (they were the Site settings screen, F028 to F072). */
import {
  allFontsPreviewCss,
  bundledFontIn,
  bundledFonts,
  bundledStack,
  fontCategoryNames,
  fontDownloadKb,
  fontPairs,
  findFontPair,
  findBundledFont,
  pairFonts,
  type FontCategory,
  colorRoleInfo,
  findFontStack,
  fontStacks,
  formatRatio,
  normalizeHex,
  suggestFix,
  type ColorRole,
  type ContrastResult,
  type SiteTokens,
  lookFonts,
  matchingLook,
  styleLooks,
  type LookVariation,
  type StyleLook,
} from "@crust/blocks";
import { useEffect, useId, useState, type MouseEvent } from "react";
import { Icon } from "./icons";

function jumpTo(e: MouseEvent, id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ block: "start" });
  const heading = target.querySelector<HTMLElement>("h2, h3");
  heading?.setAttribute("tabindex", "-1");
  heading?.focus({ preventScroll: true });
}

export function ColorRow({
  role,
  value,
  failing,
  onChange,
  onValidity,
}: {
  role: ColorRole;
  value: string;
  failing: ContrastResult[];
  onChange: (value: string) => void;
  onValidity: (field: string, valid: boolean) => void;
}) {
  const info = colorRoleInfo[role];
  const id = `color-${role}`;
  const [raw, setRaw] = useState(value);
  const hex = normalizeHex(raw);

  // Follow outside changes (Discard, a contrast fix) unless they're what's typed.
  useEffect(() => {
    setRaw((r) => (normalizeHex(r) === normalizeHex(value) ? r : value));
  }, [value]);
  useEffect(() => onValidity(id, hex !== null), [id, hex, onValidity]);
  // Closed with a bad value: the last good one stands, so nothing is left to fix (Save would ask for a field that is gone).
  useEffect(() => () => onValidity(id, true), [id, onValidity]);

  const update = (next: string) => {
    setRaw(next);
    const n = normalizeHex(next);
    if (n) onChange(n);
  };

  const describedBy = [`${id}-job`, hex === null ? `${id}-error` : null, failing.length ? `${id}-contrast` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`st-color${failing.length ? " is-failing" : ""}`}>
      <input
        type="color"
        className="st-swatch"
        aria-label={`Pick ${info.name} colour`}
        value={(normalizeHex(value) ?? "#000000").toLowerCase()}
        onChange={(e) => update(e.target.value)}
      />
      <div className="st-color-text">
        <label className="st-field-label" htmlFor={id}>
          {info.name}
        </label>
        <span className="st-help" id={`${id}-job`}>
          {info.job}. Used for: {info.usedFor}.
        </span>
      </div>
      <input
        id={id}
        className="st-input st-hex"
        value={raw}
        onChange={(e) => update(e.target.value)}
        aria-invalid={hex === null || undefined}
        aria-describedby={describedBy}
        autoComplete="off"
        spellCheck={false}
        maxLength={7}
      />
      {hex === null ? (
        <p className="st-error" id={`${id}-error`}>
          Use a hex colour like #4338CA.
        </p>
      ) : null}
      {failing.length ? (
        <p className="st-contrast-note" id={`${id}-contrast`}>
          <Icon name="alert" /> Fails contrast: {failing.map((r) => `${r.label.toLowerCase()} (${formatRatio(r.ratio)})`).join("; ")}.{" "}
          <a href="#/settings/contrast" onClick={(e) => jumpTo(e, "contrast")}>
            See contrast checks
          </a>
        </p>
      ) : null}
    </div>
  );
}

export function ContrastPanel({
  results,
  colors,
  onApply,
}: {
  results: ContrastResult[];
  colors: Record<ColorRole, string>;
  onApply: (role: ColorRole, value: string) => void;
}) {
  const failing = results.filter((r) => !r.passes);
  const summary =
    failing.length === 0
      ? `All ${results.length} pairs pass AA (4.5:1 or more).`
      : `${failing.length} of ${results.length} pairs fail AA. Text in these combinations will be hard to read for many people.`;

  return (
    <section className="st-card" id="contrast" aria-labelledby="contrast-h">
      <h3 id="contrast-h">Contrast checks</h3>
      <p className={failing.length ? "st-summary is-failing" : "st-summary"} aria-live="polite">
        {summary}
      </p>
      <ul className="st-pairs">
        {results.map((r) => {
          const fix = r.passes ? null : suggestFix(colors, r.fg);
          const fgName = colorRoleInfo[r.fg].name;
          return (
            <li key={r.id} className={r.passes ? "st-pair" : "st-pair is-failing"}>
              <span className="st-sample" style={{ color: colors[r.fg], background: colors[r.bg] }} aria-hidden="true">
                Aa
              </span>
              <span className="st-pair-label">{r.label}</span>
              <span className="st-ratio">{formatRatio(r.ratio)}</span>
              <span className="st-verdict">
                <Icon name={r.passes ? "check" : "cross"} />
                {r.passes ? "Passes" : "Fails"}
              </span>
              {r.passes ? null : fix && fix !== normalizeHex(colors[r.fg]) ? (
                <button type="button" className="st-button st-fix" onClick={() => onApply(r.fg, fix)}>
                  <span className="st-fix-swatch" style={{ background: fix }} aria-hidden="true" />
                  Use {fix} for {fgName}
                </button>
              ) : (
                <span className="st-help st-nofix">
                  No shade of {fgName} works here. Change {colorRoleInfo[r.bg].name} instead.
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** F072: the Style library: a card per look (set in its own fonts and colours) and its three colourways. */
export function StyleLibrary({ tokens, onPick }: { tokens: SiteTokens; onPick: (look: StyleLook, variation: LookVariation) => void }) {
  useFontPreviews();
  const current = matchingLook(tokens);
  const track = { tightest: "-0.05em", tighter: "-0.04em", tight: "-0.03em", snug: "-0.02em", normal: "0", wide: "0.02em" } as const;
  const shape = { square: "2px", rounded: "8px", pill: "999px" } as const;
  return (
    <ul className="st-looks">
      {styleLooks.map((look) => {
        const on = current?.look.id === look.id;
        const shown = on ? current!.variation : look.variations[0]!;
        const col = shown.colors;
        const fonts = lookFonts(look);
        const mono = look.style.labelStyle === "mono" || look.style.labelStyle === "chip";
        return (
          <li key={look.id} className="st-look-item">
            {/* Visible name and "suits" line are the button's name (WCAG 2.5.3); the specimen is decoration. */}
            <button type="button" className="st-look" aria-pressed={on} onClick={() => onPick(look, shown)}>
              <span className="st-look-spec" aria-hidden="true" style={{ background: col.background, color: col.text, borderRadius: Math.min(look.radius, 12) }}>
                <span
                  className={look.style.labelStyle === "chip" ? "st-look-label is-chip" : "st-look-label"}
                  style={{
                    fontFamily: mono ? "'Geist Mono', ui-monospace, monospace" : fonts.body,
                    textTransform: look.style.labelStyle === "plain" ? "none" : "uppercase",
                  }}
                >
                  {look.suits.split(",")[0]}
                </span>
                <span className="st-look-display" style={{ fontFamily: fonts.heading, fontWeight: look.style.displayWeight, letterSpacing: track[look.style.displayTracking] }}>
                  Quiet, well made
                </span>
                <span className="st-look-body" style={{ fontFamily: fonts.body, color: col.muted }}>
                  Pages that feel finished.
                </span>
                <span
                  className="st-look-btn"
                  style={{
                    fontFamily: fonts.body,
                    borderRadius: shape[look.style.buttonShape],
                    ...(look.buttonLook === "outline"
                      ? { background: "transparent", color: col.text, borderColor: col.text }
                      : { background: col.primary, color: col.onPrimary, borderColor: col.primary }),
                  }}
                >
                  Get in touch
                </span>
              </span>
              <span className="st-look-name">{look.name}</span>
              <span className="st-look-suits">{look.suits}</span>
            </button>
            <div className="st-cws" role="radiogroup" aria-label={`${look.name} colourway`}>
              {look.variations.map((v) => {
                const checked = on && current!.variation.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    aria-label={v.name}
                    title={v.name}
                    className="st-cw"
                    style={{ background: `linear-gradient(135deg, ${v.colors.background} 50%, ${v.colors.primary} 50%)` }}
                    onClick={() => onPick(look, v)}
                  />
                );
              })}
              <span className="st-cw-name" aria-hidden="true">{on ? current!.variation.name : look.variations.map((v) => v.name).join(" · ")}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** F070: the bundled fonts' @font-face rules, once, so names and cards show in their own fonts. */
function useFontPreviews() {
  useEffect(() => {
    if (document.querySelector("style[data-crust-font-previews]")) return;
    const style = document.createElement("style");
    style.dataset.crustFontPreviews = "";
    style.textContent = allFontsPreviewCss();
    document.head.appendChild(style);
  }, []);
}

/** "Adds about 70 KB…", or that system fonts download nothing. */
export function fontWeightNote(fonts: SiteTokens["fonts"]): string {
  const kb = fontDownloadKb(fonts);
  return kb ? `Adds about ${kb} KB, downloaded once per visitor and then kept by their browser.` : "These fonts are already on your visitors' devices: nothing to download.";
}

const PAIR_HEADING = "Calm rooms";
const PAIR_BODY = "Houses and studios, designed to last.";

/** F070: tested heading and body pairs as cards, each set in its own fonts. */
export function FontPairs({ fonts, onPick }: { fonts: SiteTokens["fonts"]; onPick: (fonts: SiteTokens["fonts"]) => void }) {
  useFontPreviews();
  const current = findFontPair(fonts);
  const onSystem = !bundledFontIn(fonts.heading) && !bundledFontIn(fonts.body);
  return (
    <section aria-labelledby="font-pairs-h" className="st-font-pairs">
      <h3 id="font-pairs-h" className="st-field-label">Font pairs</h3>
      <ul className="st-fontpairs">
        {fontPairs.map((pair) => {
          const stacks = pairFonts(pair);
          const h = findBundledFont(pair.heading)!;
          const b = findBundledFont(pair.body)!;
          const names = h === b ? h.family : `${h.family} and ${b.family}`;
          return (
            <li key={pair.id}>
              {/* The name and font names are the button's name (visible = spoken, WCAG 2.5.3); samples are decoration. */}
              <button type="button" className="st-fontpair" aria-pressed={current?.id === pair.id} onClick={() => onPick(stacks)}>
                <span className="st-fontpair-name">{pair.name}</span>
                <span className="st-fontpair-heading" style={{ fontFamily: stacks.heading }} aria-hidden="true">{PAIR_HEADING}</span>
                <span className="st-fontpair-body" style={{ fontFamily: stacks.body }} aria-hidden="true">{PAIR_BODY}</span>
                <span className="st-fontpair-fonts">{names}</span>
              </button>
            </li>
          );
        })}
        <li>
          <button type="button" className="st-fontpair" aria-pressed={onSystem}
            onClick={() => onPick({ heading: fontStacks.find((f) => f.id === "humanist")!.stack, body: fontStacks.find((f) => f.id === "humanist")!.stack })}>
            <span className="st-fontpair-name">System</span>
            <span className="st-fontpair-heading" aria-hidden="true">{PAIR_HEADING}</span>
            <span className="st-fontpair-body" aria-hidden="true">{PAIR_BODY}</span>
            <span className="st-fontpair-fonts">Fonts on visitors' devices, nothing to download</span>
          </button>
        </li>
      </ul>
    </section>
  );
}

const categories: FontCategory[] = ["serif", "sans", "mono"];

export function FontField({
  label,
  value,
  sample,
  onChange,
  heading,
}: {
  label: string;
  value: string;
  sample: string;
  onChange: (stack: string) => void;
  heading?: boolean;
}) {
  const id = useId();
  useFontPreviews();
  const bundled = bundledFontIn(value);
  const system = bundled ? undefined : findFontStack(value);
  const selected = bundled ? `font:${bundled.id}` : system ? `stack:${system.id}` : "custom";
  return (
    <div className="st-font">
      <label className="st-field-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className="st-input"
        value={selected}
        style={{ fontFamily: value }}
        onChange={(e) => {
          const [kind, key = ""] = e.target.value.split(":");
          if (kind === "font") {
            const font = findBundledFont(key);
            if (font) onChange(bundledStack(font));
          } else if (kind === "stack") {
            const stack = fontStacks.find((f) => f.id === key);
            if (stack) onChange(stack.stack);
          }
        }}
        aria-describedby={`${id}-stack`}
      >
        {categories.map((cat) => (
          <optgroup key={cat} label={fontCategoryNames[cat]}>
            {bundledFonts
              .filter((f) => f.category === cat && (heading || !f.displayOnly))
              .map((f) => (
                <option key={f.id} value={`font:${f.id}`} style={{ fontFamily: bundledStack(f) }}>
                  {f.family}
                </option>
              ))}
          </optgroup>
        ))}
        <optgroup label="On the visitor's device (no download)">
          {fontStacks.map((f) => (
            <option key={f.id} value={`stack:${f.id}`}>
              {f.label}
            </option>
          ))}
        </optgroup>
        {selected === "custom" ? <option value="custom">Custom</option> : null}
      </select>
      <p className={heading ? "st-font-sample is-heading" : "st-font-sample"} style={{ fontFamily: value }}>
        {sample}
      </p>
      <p className="st-help st-stack" id={`${id}-stack`}>
        {bundled ? `${bundled.family}, published with your site (${fontCategoryNames[bundled.category].toLowerCase()}).` : `Font list: ${value}`}
        {!heading && bundled?.displayOnly ? " Made for headings: hard to read in paragraphs." : ""}
      </p>
    </div>
  );
}

export function NumberField({
  id,
  label,
  unit,
  min,
  max,
  step,
  value,
  hint,
  onChange,
  onValidity,
}: {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  value: number;
  hint?: string;
  onChange: (value: number) => void;
  onValidity: (field: string, valid: boolean) => void;
}) {
  const [raw, setRaw] = useState(String(value));
  const parsed = raw.trim() === "" ? NaN : Number(raw);
  const valid = Number.isFinite(parsed) && parsed >= min && parsed <= max;

  useEffect(() => {
    setRaw((r) => (Number(r) === value ? r : String(value)));
  }, [value]);
  useEffect(() => onValidity(id, valid), [id, valid, onValidity]);
  useEffect(() => () => onValidity(id, true), [id, onValidity]);

  const describedBy = [hint ? `${id}-hint` : null, valid ? null : `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="st-number">
      <label className="st-field-label" htmlFor={id}>
        {label}
        <span className="st-sr"> in {unit}</span>
      </label>
      <span className="st-input-unit">
        <input
          id={id}
          className="st-input"
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={raw}
          aria-invalid={!valid || undefined}
          aria-describedby={describedBy}
          onChange={(e) => {
            setRaw(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value.trim() !== "" && Number.isFinite(n) && n >= min && n <= max) onChange(n);
          }}
        />
        <span className="st-unit" aria-hidden="true">
          {unit}
        </span>
      </span>
      {hint ? (
        <p className="st-help" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {valid ? null : (
        <p className="st-error" id={`${id}-error`}>
          Use a number from {min} to {max} {unit}.
        </p>
      )}
    </div>
  );
}
