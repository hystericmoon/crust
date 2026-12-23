/** F141: who is invited and what they sent, once for the whole builder (the People screen, Publish, and the count on its button). */
import { useSyncExternalStore } from "react";
import { getPeople, type People, type Person } from "./api";

export interface PeopleState extends People {
  status: "idle" | "loading" | "ready" | "error";
  error: string;
}
const empty: PeopleState = { status: "idle", error: "", available: false, missing: [], owners: [], people: [], requests: [] };
let state = empty;
let asking: Promise<void> | null = null;
const listeners = new Set<() => void>();
const set = (patch: Partial<PeopleState>) => {
  state = { ...state, ...patch };
  for (const l of listeners) l();
};

/** Asks the server. What was on screen stays there meanwhile. */
export function loadPeople(): Promise<void> {
  asking ??= (async () => {
    if (state.status !== "ready") set({ status: "loading" });
    const res = await getPeople();
    if (res.ok) set({ status: "ready", error: "", available: res.available, missing: res.missing, owners: res.owners, people: res.people, requests: res.requests });
    else set({ status: "error", error: res.error });
    asking = null;
  })();
  return asking;
}
export const setPeople = (people: Person[]) => set({ people, requests: state.requests.filter((r) => people.some((p) => p.id === r.person.id)) });
/** For tests. */
export const resetPeople = () => set(empty);

export const usePeople = (): PeopleState =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );

export const sentWords = (n: number) => `${n === 1 ? "1 page" : `${n} pages`} with changes sent to you`;
