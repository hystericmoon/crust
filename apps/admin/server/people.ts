/**
 * F141 client mode: who may do what. The owner is named in the server's settings (OWNER_EMAIL), never in a file, so
 * nothing kept with the site can lock the owner out or make someone else the owner.
 *
 * The site's files may be readable by anyone (a public repository), so people and their unpublished changes are
 * encrypted with PEOPLE_KEY before they are saved, and commit messages name nobody. Files:
 *   content/clients/people.json         who is invited
 *   content/clients/<person id>.json    what that person sent, by page
 */
import type { ClientEdit } from "../src/client/edits";
import type { Env } from "./api";
import { isValidPagePath } from "./content";
import { readFile } from "./github";
import type { FileChange, Repo } from "./store";

export const PEOPLE_FILE = "content/clients/people.json";
export const changesFileFor = (id: string) => `content/clients/${id}.json`;

export interface Person {
  id: string;
  name: string;
  email: string;
  /** The pages they may change; "all" includes pages made later. */
  pages: "all" | string[];
  addedAt: string;
}

export interface ClientRequest {
  path: string;
  title: string;
  edits: ClientEdit[];
  note: string;
  sentAt: string;
  /** "sent": waiting for the owner. "returned": sent back with a reply. "added": on the page, live after the next publish. */
  state: "sent" | "returned" | "added";
  reply: string;
  decidedAt: string | null;
}

export const normalEmail = (v: string) => v.trim().toLowerCase();
export const ownerEmails = (env: Env): string[] => (env.OWNER_EMAIL ?? "").split(",").map(normalEmail).filter(Boolean);

/** Which settings client mode still needs, for the People screen. */
export function missingForPeople(env: Env): string[] {
  return [...(ownerEmails(env).length ? [] : ["OWNER_EMAIL"]), ...((env.PEOPLE_KEY ?? "").length >= 20 ? [] : ["PEOPLE_KEY"])];
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export class PeopleError extends Error {}

// --- Encryption (AES-GCM; the file's own path is part of the seal, so one file can't stand in for another) ---

const toB64 = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function keyOf(env: Env): Promise<CryptoKey> {
  if ((env.PEOPLE_KEY ?? "").length < 20) throw new PeopleError("Client mode isn't set up yet: PEOPLE_KEY is missing or too short.");
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`crust-people:${env.PEOPLE_KEY}`));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function seal(env: Env, path: string, value: unknown): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(path) }, await keyOf(env), new TextEncoder().encode(JSON.stringify(value)));
  return `${JSON.stringify({ sealed: 1, iv: toB64(iv), data: toB64(new Uint8Array(data)) }, null, 2)}\n`;
}

export async function unseal(env: Env, path: string, text: string): Promise<unknown> {
  const key = await keyOf(env);
  try {
    const { iv, data } = JSON.parse(text) as { iv: string; data: string };
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(iv), additionalData: new TextEncoder().encode(path) }, key, fromB64(data)))) as unknown;
  } catch {
    throw new PeopleError("The list of people can't be opened. PEOPLE_KEY has probably changed since it was saved.");
  }
}

// --- Reading ---

export async function readPeople(env: Env, cfg: Repo, fetchFn: typeof fetch): Promise<Person[]> {
  const text = await readFile(cfg, PEOPLE_FILE, fetchFn);
  if (text === null) return [];
  const value = await unseal(env, PEOPLE_FILE, text);
  return isObject(value) && Array.isArray(value.people) ? (value.people as Person[]) : [];
}

export async function readRequests(env: Env, cfg: Repo, id: string, fetchFn: typeof fetch): Promise<ClientRequest[]> {
  const file = changesFileFor(id);
  const text = await readFile(cfg, file, fetchFn);
  if (text === null) return [];
  const value = await unseal(env, file, text);
  return isObject(value) && Array.isArray(value.requests) ? (value.requests as ClientRequest[]) : [];
}

export const peopleFile = async (env: Env, people: Person[]): Promise<FileChange> => ({ path: PEOPLE_FILE, content: await seal(env, PEOPLE_FILE, { people }) });
export const requestsFile = async (env: Env, id: string, requests: ClientRequest[]): Promise<FileChange> => ({
  path: changesFileFor(id),
  content: requests.length ? await seal(env, changesFileFor(id), { requests }) : null,
});

export const mayEdit = (person: Person, path: string) => person.pages === "all" || person.pages.includes(path);

/** A page's new address follows into who may change it and what was sent for it. Without client mode: nothing. */
export async function renamedForPeople(env: Env, cfg: Repo, from: string, to: string, fetchFn: typeof fetch): Promise<FileChange[]> {
  if (env.store || missingForPeople(env).length) return [];
  let people: Person[];
  try {
    people = await readPeople(env, cfg, fetchFn);
  } catch (e) {
    // A list that can't be opened mustn't stop a rename; nobody but the owner gets in until it's put right.
    if (e instanceof PeopleError) return [];
    throw e;
  }
  const changes: FileChange[] = [];
  if (people.some((p) => p.pages !== "all" && p.pages.includes(from)))
    changes.push(await peopleFile(env, people.map((p) => (p.pages === "all" ? p : { ...p, pages: p.pages.map((x) => (x === from ? to : x)) }))));
  for (const p of people) {
    const requests = await readRequests(env, cfg, p.id, fetchFn);
    if (requests.some((r) => r.path === from)) changes.push(await requestsFile(env, p.id, requests.map((r) => (r.path === from ? { ...r, path: to } : r))));
  }
  return changes;
}

// --- Checking what the owner types ---

export function checkPerson(v: unknown, others: Person[], owners: string[]): { ok: true; person: Pick<Person, "name" | "email" | "pages"> } | { ok: false; field: "name" | "email" | "pages"; problem: string } {
  const p = isObject(v) ? v : {};
  const name = typeof p.name === "string" ? p.name.trim() : "";
  const email = typeof p.email === "string" ? normalEmail(p.email) : "";
  if (!name || name.length > 60) return { ok: false, field: "name", problem: "Write their name (up to 60 characters)." };
  if (email.length > 200 || !/^[^\s@,<>"]+@[^\s@,<>"]+\.[^\s@,<>"]+$/.test(email)) return { ok: false, field: "email", problem: "Write an email address like name@example.com." };
  if (owners.includes(email)) return { ok: false, field: "email", problem: "That's your own address. You can already change everything." };
  if (others.some((o) => o.email === email)) return { ok: false, field: "email", problem: "Someone with this address is already invited." };
  if (p.pages === "all") return { ok: true, person: { name, email, pages: "all" } };
  if (!Array.isArray(p.pages) || !p.pages.length || !p.pages.every(isValidPagePath)) return { ok: false, field: "pages", problem: "Choose at least one page." };
  return { ok: true, person: { name, email, pages: [...new Set(p.pages as string[])].sort() } };
}
