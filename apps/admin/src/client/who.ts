/** F141: which Crust opens in this browser: the builder, or a client's own page. The server decides what anyone may do; this only picks the screen. */
import { getStatus } from "../api-client";
import { desktopContent } from "../desktop/content";

export type Who = { kind: "owner" } | { kind: "client"; id: string; name: string } | { kind: "stranger"; message: string };
const KEY = "crust:who";

/** The owner's builder opens without waiting for the server once this browser has seen them. */
export function rememberedOwner(): boolean {
  try {
    return !!desktopContent() || localStorage.getItem(KEY) === "owner";
  } catch {
    return false;
  }
}

export async function askWho(): Promise<Who> {
  if (desktopContent()) return { kind: "owner" };
  const s = await getStatus();
  const who: Who = s.ok ? (s.client ? { kind: "client", ...s.client } : { kind: "owner" }) : s.notInvited ? { kind: "stranger", message: s.error } : { kind: "owner" };
  try {
    // A failed answer says nothing about who this is.
    if (s.ok && s.configured && who.kind === "owner") localStorage.setItem(KEY, "owner");
    else if (who.kind !== "owner") localStorage.removeItem(KEY);
  } catch {
    /* Private window: it asks again next time. */
  }
  return who;
}
