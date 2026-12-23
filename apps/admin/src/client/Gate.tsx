/** F141: the first screen decides who is here: the owner gets the builder, a client their page, anyone else a plain answer. */
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { SIGN_OUT_URL } from "../sign-out";
import { askWho, rememberedOwner, type Who } from "./who";
import "./client.css";

const ClientApp = lazy(() => import("./ClientApp").then((m) => ({ default: m.ClientApp })));

const Opening = () => (
  <main className="cm-note-screen">
    <p role="status">Opening…</p>
  </main>
);

export function Gate({ children }: { children: ReactNode }) {
  const [who, setWho] = useState<Who | null>(() => (rememberedOwner() ? { kind: "owner" } : null));
  useEffect(() => {
    let here = true;
    void askWho().then((w) => here && setWho((was) => (was?.kind === "owner" && w.kind === "owner" ? was : w)));
    return () => {
      here = false;
    };
  }, []);

  if (!who) return <Opening />;
  if (who.kind === "owner") return children;
  if (who.kind === "client")
    return (
      <Suspense fallback={<Opening />}>
        <ClientApp person={who} />
      </Suspense>
    );
  return (
    <main className="cm-note-screen">
      <h1>You’re not invited yet</h1>
      <p>{who.message}</p>
      <p>Signed in with another email address before? Sign out and use that one, or ask the person who made this website to invite this address.</p>
      <a className="cm-button" href={SIGN_OUT_URL}>
        Sign out
      </a>
    </main>
  );
}
