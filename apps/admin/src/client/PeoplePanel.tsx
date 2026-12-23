/** F141: People, in Your site. Who may change words and photos, on which pages. Crust sends no emails: the owner passes the link on. */
import { useEffect, useId, useRef, useState } from "react";
import { invitePerson, removePerson, updatePerson, type Person, type PersonDetails } from "./api";
import { loadPeople, setPeople, usePeople } from "./people-store";
import "./client.css";

type PageName = { path: string; title: string };
type Mode = { kind: "list" } | { kind: "form"; person: Person | null } | { kind: "remove"; person: Person };

export function PeoplePanel({ pages }: { pages: PageName[] }) {
  const { status, error, available, missing, owners, people } = usePeople();
  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const [said, setSaid] = useState("");
  const [invited, setInvited] = useState<string | null>(null);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    void loadPeople();
  }, []);
  const focus = (selector: string) => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(selector)?.focus());
  const back = (words: string, selector: string) => {
    setMode({ kind: "list" });
    setSaid(words);
    focus(selector);
  };
  const nameOf = (path: string) => pages.find((p) => p.path === path)?.title || path;

  let body: React.ReactNode;
  if (status === "idle" || status === "loading") body = <p className="af-panel-note">Loading…</p>;
  else if (status === "error")
    body = (
      <p className="af-panel-note">
        {error}{" "}
        <button type="button" className="cm-link" onClick={() => void loadPeople()}>
          Try again
        </button>
      </p>
    );
  else if (!available) body = <p className="af-panel-note">Inviting people needs the web editor: in the app on your computer nobody signs in.</p>;
  else if (missing.length) body = <SetUp missing={missing} />;
  else if (mode.kind === "form")
    body = (
      <PersonForm
        key={mode.person?.id ?? "new"}
        person={mode.person}
        pages={pages}
        onCancel={() => back("", mode.person ? `[data-person="${mode.person.id}"] button` : ".cm-invite")}
        onSaved={(list, details) => {
          setPeople(list);
          const id = mode.person?.id ?? list.find((p) => p.email.toLowerCase() === details.email.trim().toLowerCase())?.id ?? null;
          if (!mode.person) setInvited(id);
          back(mode.person ? `Saved. ${details.name} can change ${details.pages === "all" ? "every page" : details.pages.map(nameOf).join(", ")}.` : `${details.name} is on the list. Two steps are left, below.`, `[data-person="${id}"] ${mode.person ? "button" : "summary"}`);
        }}
      />
    );
  else
    body = (
      <>
        <ul className="cm-people">
          <li className="cm-person">
            <strong>You</strong>
            <span className="cm-hint cm-words">{owners.join(", ")}</span>
            <span>Everything</span>
          </li>
          {people.map((p) => (
            <li key={p.id} className="cm-person" data-person={p.id}>
              <strong>{p.name}</strong>
              <span className="cm-hint cm-words">{p.email}</span>
              <span>Words, photos and tables on {p.pages === "all" ? "every page" : p.pages.map(nameOf).join(", ")}</span>
              {mode.kind === "remove" && mode.person.id === p.id ? (
                <Remove
                  person={p}
                  onKeep={() => back("", `[data-person="${p.id}"] button`)}
                  onRemoved={(list) => {
                    setPeople(list);
                    back(`${p.name} can’t open this site any more.`, ".cm-invite");
                  }}
                />
              ) : (
                <>
                  <div className="cm-row cm-start">
                    <button type="button" className="cm-button" aria-label={`Change what ${p.name} may do`} onClick={() => setMode({ kind: "form", person: p })}>
                      Change
                    </button>
                    <button type="button" className="cm-link" aria-label={`Remove ${p.name}`} onClick={() => setMode({ kind: "remove", person: p })}>
                      Remove…
                    </button>
                  </div>
                  <GetIn person={p} open={invited === p.id} />
                </>
              )}
            </li>
          ))}
        </ul>
        {people.length ? null : <p className="af-panel-note">Invite the person whose website this is. They change words and photos right on their page and send them to you; you put them live. They can’t touch the design.</p>}
        <button type="button" className="cm-button cm-primary cm-invite" onClick={() => setMode({ kind: "form", person: null })}>
          Invite a person
        </button>
      </>
    );
  return (
    <section className="af-panel cm-people-panel" aria-label="People" ref={box}>
      <h2 className="af-panel-title">People</h2>
      <p className="cm-said" role="status">
        {said}
      </p>
      {body}
    </section>
  );
}

function PersonForm({ person, pages, onSaved, onCancel }: { person: Person | null; pages: PageName[]; onSaved: (people: Person[], details: PersonDetails) => void; onCancel: () => void }) {
  const [name, setName] = useState(person?.name ?? "");
  const [email, setEmail] = useState(person?.email ?? "");
  const [every, setEvery] = useState(person?.pages === "all");
  const [picked, setPicked] = useState<string[]>(person && person.pages !== "all" ? person.pages : []);
  const [problem, setProblem] = useState<{ field?: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const id = useId();
  useEffect(() => form.current?.querySelector("input")?.focus(), []);

  const save = async () => {
    setBusy(true);
    setProblem(null);
    const details: PersonDetails = { name: name.trim(), email: email.trim(), pages: every ? "all" : picked };
    const res = await (person ? updatePerson(person.id, details) : invitePerson(details));
    setBusy(false);
    if (res.ok) return onSaved(res.people, details);
    setProblem({ field: res.field, text: res.error });
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-field="${res.field}"]`)?.focus());
  };
  const bad = (field: string) => problem?.field === field;
  const said = (field: string) => (bad(field) ? <span id={`${id}-${field}`} className="cm-problem">{problem!.text}</span> : null);
  const input = (field: "name" | "email", label: string, value: string, set: (v: string) => void, type: string) => (
    <label className="cm-field">
      <span>{label}</span>
      <input data-field={field} type={type} autoComplete="off" value={value} aria-invalid={bad(field)} aria-describedby={bad(field) ? `${id}-${field}` : undefined} onChange={(e) => set(e.target.value)} />
      {said(field)}
    </label>
  );
  return (
    <form
      ref={form}
      className="cm-form"
      noValidate
      aria-label={person ? `Change what ${person.name} may do` : "Invite a person"}
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy) void save();
      }}
    >
      {input("name", "Name", name, setName, "text")}
      {input("email", "Email address they sign in with", email, setEmail, "email")}
      <fieldset className="cm-choice" aria-describedby={bad("pages") ? `${id}-pages` : undefined}>
        <legend>Pages they may change</legend>
        <label className="cm-check">
          <input type="checkbox" data-field="pages" checked={every} onChange={(e) => setEvery(e.target.checked)} />
          Every page, also new ones
        </label>
        {every
          ? null
          : pages.map((p) => (
              <label key={p.path} className="cm-check">
                <input type="checkbox" checked={picked.includes(p.path)} onChange={(e) => setPicked((l) => (e.target.checked ? [...l, p.path] : l.filter((x) => x !== p.path)))} />
                {p.title || p.path}
              </label>
            ))}
        {said("pages")}
      </fieldset>
      {problem && !["name", "email", "pages"].includes(problem.field ?? "") ? (
        <p className="cm-problem" role="alert">
          {problem.text}
        </p>
      ) : null}
      <div className="cm-row cm-start">
        <button type="submit" className="cm-button cm-primary" disabled={busy}>
          {busy ? "Saving…" : person ? "Save" : "Invite"}
        </button>
        <button type="button" className="cm-link" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function Remove({ person, onKeep, onRemoved }: { person: Person; onKeep: () => void; onRemoved: (people: Person[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const remove = async () => {
    setBusy(true);
    const res = await removePerson(person.id);
    setBusy(false);
    if (res.ok) onRemoved(res.people);
    else setProblem(res.error);
  };
  return (
    <div className="cm-choice" role="group" aria-label={`Remove ${person.name}?`}>
      <p className="cm-said">
        {person.name}’s access stops right away. Changes they sent that you haven’t added are dropped; what you added stays. You can take their address out of Cloudflare too.
      </p>
      {problem ? (
        <p className="cm-problem" role="alert">
          {problem}
        </p>
      ) : null}
      <div className="cm-row cm-start">
        <button type="button" className="cm-button cm-danger" disabled={busy} autoFocus onClick={() => void remove()}>
          Remove {person.name}
        </button>
        <button type="button" className="cm-link" onClick={onKeep}>
          Keep
        </button>
      </div>
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [said, setSaid] = useState("");
  return (
    <>
      <button
        type="button"
        className="cm-button"
        onClick={() =>
          void Promise.resolve()
            .then(() => navigator.clipboard.writeText(text))
            .then(
              () => setSaid("Copied."),
              () => setSaid("Couldn’t copy. Select the text and copy it yourself."),
            )
        }
      >
        {label}
      </button>
      <span className="cm-hint" role="status">
        {said}
      </span>
    </>
  );
}

/** The two steps Crust can't do itself: the door in front of the editor is Cloudflare's, and Crust sends no email. */
function GetIn({ person, open }: { person: Person; open: boolean }) {
  const link = `${location.origin}/`;
  return (
    <details className="cm-getin" open={open || undefined}>
      <summary>How {person.name} gets in</summary>
      <ol>
        <li>
          In Cloudflare, open <strong>Zero Trust → Access → Applications → Crust admin → Policies</strong> and add <span className="cm-code">{person.email}</span> to the addresses that may sign in.
        </li>
        <li>
          Send {person.name} this link. They sign in with a code sent to their email: <span className="cm-code">{link}</span>
          <div className="cm-row cm-start">
            <CopyButton label="Copy an invitation" text={`Hi ${person.name}, you can now change the words and photos on your website yourself. Open ${link} and sign in with ${person.email}. You get a code by email. Send me your changes when you’re done, and I’ll put them live.`} />
          </div>
        </li>
      </ol>
    </details>
  );
}

const randomKey = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");

/** Before the first invitation: two settings only the owner can make. */
function SetUp({ missing }: { missing: string[] }) {
  const [key, setKey] = useState("");
  return (
    <>
      <p className="af-panel-note">Invite the person whose website this is, to change words and photos themselves. It takes one setup first, about five minutes, and costs nothing.</p>
      <ol className="cm-steps">
        <li>
          In Cloudflare, open <strong>Workers &amp; Pages → crust-admin → Settings → Variables and Secrets</strong>.
        </li>
        {missing.includes("OWNER_EMAIL") ? (
          <li>
            Add <span className="cm-code">OWNER_EMAIL</span> with the email address you sign in with yourself. Everyone else gets only what you give them.
          </li>
        ) : null}
        {missing.includes("PEOPLE_KEY") ? (
          <li>
            Add <span className="cm-code">PEOPLE_KEY</span> as a <strong>secret</strong>. It locks your clients’ names and addresses. Use a password made here and keep a copy in your password manager: without it the list can’t be opened again.
            {key ? <span className="cm-code">{key}</span> : null}
            <div className="cm-row cm-start">
              {key ? (
                <CopyButton label="Copy it" text={key} />
              ) : (
                <button type="button" className="cm-button" onClick={() => setKey(randomKey())}>
                  Make a password
                </button>
              )}
            </div>
          </li>
        ) : null}
        <li>
          Save, then open <strong>Deployments</strong>, and choose <strong>Retry deployment</strong> on the newest one. Reload this page after a minute or two.
        </li>
      </ol>
    </>
  );
}
