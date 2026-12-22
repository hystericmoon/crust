/**
 * F136: the guided start (option C, design/guided-start/template.html).
 * Four short questions with a live preview: what the site is for, a
 * template that fits, its name and phone, its colours and pages. Then the
 * builder opens with a checklist. "Start blank" only asks for a name.
 * One question at a time; focus moves to each new question.
 */
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { siteNameProblem, MAX_NAME } from "../sites/sites";
import { gallerySources, SAMPLE_ID, type GallerySource, type Template } from "../templates/sources";
import { templateFacts } from "../templates/start";
import { TemplatePreview, Thumbnail } from "../templates/TemplatesScreen";
import { BLANK_NAME, landInBuilder, makeFirstSite, starterOrder, stepText, suggestedName, type FirstRunContext, type MakeStep } from "./first-run";
import { audienceOf, fitting, siteKinds } from "./kinds";
import { colourways, noAnswers, pageChoices, personalise, phoneProblem, type Answers } from "./personalise";
import "../templates/templates.css";
import "./first-run.css";

/** undefined: not asked for yet; "loading"; null: it won't load. */
type Loaded = Template | "loading" | null;
type Question = "kind" | "template" | "name" | "look" | "blank";
const QUESTIONS: Question[] = ["kind", "template", "name", "look"];

/** The free starters, without the builder's own sample site. */
export const starterSources = (): GallerySource[] => gallerySources().filter((s) => s.id !== SAMPLE_ID).sort((a, b) => starterOrder(a.id, b.id));

export interface FirstRunProps {
  context: FirstRunContext;
  sources?: GallerySource[];
  /** After the site is made (the app reloads into the builder). */
  onDone?: (withTemplate: boolean) => void;
}

/** "/Users/rina/Documents/Crust/My site" → "/Users/rina/Documents/Crust". */
const parentFolder = (folder: string) => folder.replace(/[\\/][^\\/]*[\\/]?$/, "") || folder;

/** The value once it has stopped changing: the preview redraws after typing, not at every key. */
function useSettled<T>(value: T, ms = 350): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}

export function FirstRun({ context, sources: given, onDone = landInBuilder }: FirstRunProps) {
  const [sources] = useState(() => given ?? starterSources());
  const [question, setQuestion] = useState<Question>("kind");
  const [kindId, setKindId] = useState(siteKinds[0]!.id);
  const [seeAll, setSeeAll] = useState(false);
  const [loaded, setLoaded] = useState<Record<string, Loaded>>({});
  const asked = useRef(new Set<string>());
  const [picked, setPicked] = useState<string | null>(null);
  // null until typed: the field then follows the template.
  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  // Colours and pages belong to one template; they are kept per template, so Back loses nothing.
  const [looks, setLooks] = useState<Record<string, Pick<Answers, "colour" | "without">>>({});
  const [problems, setProblems] = useState<{ name?: string | null; phone?: string | null }>({});
  const [step, setStep] = useState<MakeStep | null>(null);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const ids = useId();

  // --- Templates: loaded when they are offered (each is megabytes) ---
  const kind = siteKinds.find((k) => k.id === kindId)!;
  const available = useMemo(() => sources.map((s) => s.id).filter((id) => loaded[id] !== null), [sources, loaded]);
  const offered = seeAll ? available : fitting(kind, available);
  const wanted = question === "kind" ? offered.slice(0, 1) : question === "template" ? offered : [];
  const wantedKey = wanted.join(",");
  useEffect(() => {
    for (const id of wantedKey.split(",").filter((w) => w && !asked.current.has(w))) {
      asked.current.add(id);
      setLoaded((all) => ({ ...all, [id]: "loading" }));
      void sources
        .find((s) => s.id === id)!
        .load()
        .then((r) => r.template)
        .catch(() => null)
        .then((template) => setLoaded((all) => ({ ...all, [id]: template })));
    }
  }, [wantedKey, sources]);

  const chosen = picked && offered.includes(picked) ? picked : (offered[0] ?? null);
  const at = chosen ? loaded[chosen] : null;
  const template = at && at !== "loading" ? at : null;
  const waiting = question !== "blank" && chosen !== null && !template;

  // --- Answers ---
  const look = (chosen && looks[chosen]) || noAnswers;
  const setLook = (next: Partial<Pick<Answers, "colour" | "without">>) =>
    chosen && setLooks((all) => ({ ...all, [chosen]: { colour: look.colour, without: look.without, ...next } }));
  const shownName = name ?? (question === "blank" ? BLANK_NAME : suggestedName(template));
  const answers = useMemo<Answers>(() => ({ name: name ?? "", phone, colour: look.colour, without: look.without }), [name, phone, look.colour, look.without]);
  const typedName = useSettled(answers.name);
  const typedPhone = useSettled(phone);
  const shown = useMemo(
    () => (template ? personalise(template, { name: typedName, phone: typedPhone, colour: look.colour, without: look.without }) : null),
    [template, typedName, typedPhone, look.colour, look.without],
  );

  // --- Moving between questions ---
  const working = step !== null;
  const number = QUESTIONS.indexOf(question) + 1;
  const title = {
    kind: "What is your website for?",
    template: "Pick a starting point",
    name: "What is it called?",
    look: "Colours and pages",
    blank: "What is it called?",
  }[question];
  useEffect(() => {
    document.title = `${title} · Crust`;
    headingRef.current?.focus();
  }, [title, question]);

  const go = (to: Question) => {
    setProblems({});
    setError(null);
    setQuestion(to);
  };

  const make = async (withTemplate: Template | null, with_: Answers, siteName: string) => {
    setError(null);
    const failed = await makeFirstSite(context, siteName, withTemplate && personalise(withTemplate, with_), setStep);
    if (failed) {
      setStep(null);
      setError(failed);
      return;
    }
    onDone(withTemplate !== null);
  };

  /** True when the name and phone can be used; otherwise says why, with focus on the field. */
  const checked = (): boolean => {
    const found = { name: siteNameProblem(shownName, []), phone: question === "name" ? phoneProblem(phone) : null };
    setProblems(found);
    if (found.name) nameRef.current?.focus();
    else if (found.phone) phoneRef.current?.focus();
    return !found.name && !found.phone;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (working) return;
    if (question === "kind") return go(offered.length ? "template" : "blank");
    if (question === "blank") return void (checked() && make(null, noAnswers, shownName));
    if (!template) return;
    if (question === "template") return go("name");
    if (question === "name") return void (checked() && go("look"));
    void make(template, answers, shownName);
  };

  const skip = () => {
    if (question === "name") {
      // Nothing typed here counts: the template's sample name and number stay.
      setName(null);
      setPhone("");
      return go("look");
    }
    if (!template || !chosen) return;
    setLooks((all) => ({ ...all, [chosen]: { colour: null, without: [] } }));
    void make(template, { ...answers, colour: null, without: [] }, shownName);
  };

  const back = () => go(question === "blank" ? "kind" : QUESTIONS[number - 2]!);
  const last = question === "look" || question === "blank";
  const hint = {
    kind: "We'll show templates that fit.",
    template: "You can change everything later.",
    name: "We put this on every page for you.",
    look: "Choose a colour, then keep the pages you need.",
    blank: "Crust opens one empty page, ready to fill.",
  }[question];

  const nameField = (
    <Field id={`${ids}-name`} label="Name" problem={problems.name} hint={`You can change it later. Sites are kept in ${parentFolder(context.folder)} on this computer.`}>
      {(described) => (
        <input
          ref={nameRef}
          id={`${ids}-name`}
          className="st-input fr-input"
          value={shownName}
          maxLength={MAX_NAME + 20}
          autoComplete="organization"
          disabled={working}
          aria-invalid={problems.name ? true : undefined}
          aria-describedby={described}
          onChange={(e) => {
            setName(e.currentTarget.value);
            setProblems((p) => ({ ...p, name: null }));
          }}
        />
      )}
    </Field>
  );

  return (
    <div className="st fr sx">
      <main className="fr-main sx-side">
        <form className="fr-form" onSubmit={submit} noValidate aria-busy={working || undefined}>
          <p className="fr-brand">Welcome to Crust</p>
          {number ? (
            <div className="fr-dots" aria-hidden="true">
              {QUESTIONS.map((q, i) => (
                <i key={q} className={i < number ? "fr-dot-on" : undefined} />
              ))}
            </div>
          ) : null}
          <div>
            <h1 className="st-title fr-title" ref={headingRef} tabIndex={-1} aria-describedby={`${ids}-lede`}>
              {title}
            </h1>
            <p className="fr-lede" id={`${ids}-lede`}>
              {number ? `Step ${number} of ${QUESTIONS.length}. ` : ""}
              {hint}
            </p>
          </div>

          <div className="fr-body">
            {question === "kind" ? (
              <fieldset className="fr-set">
                <legend className="pg-sr">{title}</legend>
                {siteKinds.map((k) => (
                  <Pick
                    key={k.id}
                    name={`${ids}-kind`}
                    value={k.id}
                    checked={k.id === kindId}
                    onPick={() => {
                      setKindId(k.id);
                      setSeeAll(false);
                      setPicked(null);
                    }}
                  >
                    <strong>{k.label}</strong>
                  </Pick>
                ))}
              </fieldset>
            ) : null}

            {question === "template" ? (
              <>
                <fieldset className="fr-set" aria-busy={offered.some((id) => !loaded[id] || loaded[id] === "loading") || undefined}>
                  <legend className="pg-sr">{title}</legend>
                  {offered.map((id) => {
                    const l = loaded[id];
                    const t = l && l !== "loading" ? l : null;
                    return (
                      <Pick key={id} name={`${ids}-template`} value={id} checked={id === chosen} disabled={!t} onPick={() => setPicked(id)} picture={t ? <Thumbnail template={t} /> : <span className="tp-thumb" aria-hidden="true" />}>
                        <strong>{t?.name ?? "Loading a template…"}</strong>
                        {t ? (
                          <>
                            <span className="fr-desc">{audienceOf(id) ?? oneLine(t.description)}</span>
                            <span className="fr-facts">{templateFacts(t)}</span>
                          </>
                        ) : null}
                      </Pick>
                    );
                  })}
                </fieldset>
                {!seeAll && offered.length < available.length ? (
                  <button
                    type="button"
                    className="st-button fr-all"
                    onClick={() => {
                      setPicked(chosen);
                      setSeeAll(true);
                      // The button goes away: focus goes to the question, above the longer list.
                      headingRef.current?.focus();
                    }}
                  >
                    See all {available.length} templates
                  </button>
                ) : null}
              </>
            ) : null}

            {question === "blank" ? nameField : null}
            {question === "name" ? (
              <>
                {nameField}
                <Field id={`${ids}-phone`} label="Phone (optional)" problem={problems.phone} hint="Goes in the footer and wherever the template shows a number. Left empty, any sample number stays.">
                  {(described) => (
                    <input
                      ref={phoneRef}
                      id={`${ids}-phone`}
                      type="tel"
                      className="st-input fr-input"
                      value={phone}
                      autoComplete="tel"
                      aria-invalid={problems.phone ? true : undefined}
                      aria-describedby={described}
                      onChange={(e) => {
                        setPhone(e.currentTarget.value);
                        setProblems((p) => ({ ...p, phone: null }));
                      }}
                    />
                  )}
                </Field>
              </>
            ) : null}

            {question === "look" && template ? <LookQuestion template={template} answers={answers} disabled={working} name={ids} onChange={setLook} /> : null}
          </div>

          <p className="fr-status" role="status">
            {step ? stepText(step) : waiting && question !== "kind" ? "Loading the template…" : ""}
          </p>
          {error ? (
            <p className="st-error fr-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="fr-nav">
            {question === "kind" ? (
              <button type="button" className="st-button fr-quiet" onClick={() => go("blank")}>
                Start blank
              </button>
            ) : (
              <button type="button" className="st-button" disabled={working} onClick={back}>
                Back
              </button>
            )}
            {question === "name" || question === "look" ? (
              <button type="button" className="st-button fr-quiet" disabled={working || waiting} onClick={skip}>
                Skip
              </button>
            ) : null}
            <button type="submit" className="st-button st-button-primary fr-go" disabled={working || (waiting && question !== "kind")}>
              {last ? "Make my site" : question === "template" ? "Use this" : "Next"}
            </button>
          </div>
        </form>
      </main>

      <section className="sx-view" aria-label="Preview">
        {question === "blank" ? (
          <div className="fr-blank-view">
            <p>An empty page to fill with sections of your own.</p>
          </div>
        ) : shown ? (
          <>
            <div className="sx-view-bar">
              <h2>{shown.name}</h2>
              <p>{templateFacts(shown)}</p>
            </div>
            <TemplatePreview key={chosen} template={shown} target={HOME} width={1280} height={800} title={`${shown.name}: Home page, desktop width`} />
          </>
        ) : null}
      </section>
    </div>
  );
}

const HOME = { kind: "page", path: "/" } as const;

/** One choice: a real radio button (or checkbox) with the whole row as its label. */
function Pick({
  name,
  value,
  checked,
  disabled,
  onPick,
  picture,
  type = "radio",
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  disabled?: boolean;
  onPick: () => void;
  picture?: ReactNode;
  type?: "radio" | "checkbox";
  children: ReactNode;
}) {
  return (
    <label className={`fr-choice${checked ? " fr-on" : ""}${picture ? " fr-choice-pic" : ""}`}>
      <input type={type} name={name} value={value} checked={checked} disabled={disabled} onChange={onPick} />
      {picture}
      <span className="fr-meta">{children}</span>
    </label>
  );
}

function Field({ id, label, problem, hint, children }: { id: string; label: string; problem?: string | null; hint: string; children: (describedBy: string) => ReactNode }) {
  return (
    <div className="fr-field">
      <label className="fr-legend" htmlFor={id}>
        {label}
      </label>
      {children(`${id}-hint`)}
      <p id={`${id}-hint`} className={problem ? "st-error" : "fr-hint"}>
        {problem ?? hint}
      </p>
    </div>
  );
}

function LookQuestion({
  template,
  answers,
  disabled,
  name,
  onChange,
}: {
  template: Template;
  answers: Answers;
  disabled: boolean;
  name: string;
  onChange: (next: Partial<Pick<Answers, "colour" | "without">>) => void;
}) {
  const colours = useMemo(() => colourways(template), [template]);
  const pages = useMemo(() => pageChoices(template), [template]);
  const colour = answers.colour ?? colours[0]?.id;
  return (
    <>
      {colours.length > 1 ? (
        <fieldset className="fr-set" disabled={disabled}>
          <legend className="fr-legend">Colours</legend>
          {colours.map((c) => (
            <Pick key={c.id} name={`${name}-colour`} value={c.id} checked={c.id === colour} onPick={() => onChange({ colour: c.own ? null : c.id })}>
              <span className="fr-colour">
                <strong>{c.name}</strong>
                <span className="fr-swatches" aria-hidden="true">
                  {(["background", "surface", "primary", "text"] as const).map((role) => (
                    <i key={role} style={{ background: c.tokens.colors[role] }} />
                  ))}
                </span>
              </span>
            </Pick>
          ))}
        </fieldset>
      ) : null}
      {pages.optional.length ? (
        <fieldset className="fr-set" disabled={disabled} aria-describedby={`${name}-always`}>
          <legend className="fr-legend">Pages</legend>
          <div className="fr-pages">
            {pages.optional.map((p) => {
              const on = !answers.without.includes(p.path);
              return (
                <Pick
                  key={p.path}
                  type="checkbox"
                  name={`${name}-page`}
                  value={p.path}
                  checked={on}
                  onPick={() => onChange({ without: on ? [...answers.without, p.path] : answers.without.filter((w) => w !== p.path) })}
                >
                  {p.title}
                </Pick>
              );
            })}
          </div>
          <p id={`${name}-always`} className="fr-hint">
            {pages.always.join(" and ")} {pages.always.length > 1 ? "are" : "is"} always included. You can add or remove pages later.
          </p>
        </fieldset>
      ) : null}
    </>
  );
}

/** F060: one plain line; the gallery keeps the full text. */
export function oneLine(text: string, max = 80): string {
  const first = (text.trim().split(/(?<=[.!?])\s/)[0] ?? "").replace(/\s+/g, " ");
  if (first.length <= max) return first;
  const cut = first.slice(0, max - 1).replace(/[\s,;:–-]+\S*$/, "");
  return `${cut}…`;
}
