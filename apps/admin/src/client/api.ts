/** F141: the browser side of /api/client (a client's own work) and /api/people (the owner's). Types only from the server. */
import type { LinkedSectionFile, Page, Site } from "@crust/blocks";
import { call, post } from "../api-client";
import type { ClientEdit } from "./edits";

export type SentState = "sent" | "returned" | "added" | "live";
export interface ClientPageRow {
  path: string;
  title: string;
  state: SentState | null;
}
export interface ClientRequest {
  path: string;
  title: string;
  edits: ClientEdit[];
  note: string;
  sentAt: string;
  state: SentState;
  reply: string;
  decidedAt: string | null;
}
export interface ClientWork {
  page: Page;
  site: Site;
  sections: LinkedSectionFile[];
  request: ClientRequest | null;
}
export const getMyPages = () => call<{ name: string; pages: ClientPageRow[] }>("/api/client");
export const getMyPage = (path: string) => call<ClientWork>(`/api/client?path=${encodeURIComponent(path)}`);
export const sendChanges = (path: string, edits: ClientEdit[], note: string) => call<{ request: ClientRequest }>("/api/client", post({ action: "send", path, edits, note }));
export const takeBack = (path: string) => call("/api/client", post({ action: "takeBack", path }));

export interface Person {
  id: string;
  name: string;
  email: string;
  pages: "all" | string[];
  addedAt: string;
}
export interface SentToOwner extends ClientRequest {
  person: { id: string; name: string };
}
export interface People {
  /** false in the desktop app: nobody signs in there. */
  available: boolean;
  /** Settings client mode still needs. */
  missing: string[];
  owners: string[];
  people: Person[];
  requests: SentToOwner[];
}
export type PersonDetails = Pick<Person, "name" | "email" | "pages">;
export const getPeople = () => call<People>("/api/people");
export const invitePerson = (person: PersonDetails) => call<{ people: Person[] }>("/api/people", post({ action: "invite", person }));
export const updatePerson = (id: string, person: PersonDetails) => call<{ people: Person[] }>("/api/people", post({ action: "update", id, person }));
export const removePerson = (id: string) => call<{ people: Person[] }>("/api/people", post({ action: "remove", id }));
const about = (r: SentToOwner) => ({ id: r.person.id, path: r.path, sentAt: r.sentAt });
/** `take`/`keep`: for parts both sides changed, whose words were chosen. */
export const addChanges = (r: SentToOwner, take: string[], keep: string[]) => call<{ page: Page }>("/api/people", post({ action: "add", ...about(r), take, keep }));
export const returnChanges = (r: SentToOwner, reply: string) => call("/api/people", post({ action: "return", ...about(r), reply }));
