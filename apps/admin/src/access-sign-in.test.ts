/** F139: what the owner reads when the sign-in runs out while Crust is open, whichever way they signed in. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { saveContent } from "./api-client";
import { saveFailed, saveMessage } from "./save-messages";

const respond = (body: unknown, type: string, status: number) =>
  vi.fn(async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "Content-Type": type } }));

afterEach(() => vi.unstubAllGlobals());

describe("access: the sign-in has run out", () => {
  // F139: Cloudflare Access answers with a web page, Crust's own server with JSON; both mean the same to the owner.
  it.each([
    ["Cloudflare Access", "<!doctype html>", "text/html"],
    ["Crust's server", { ok: false, error: "Access token has expired. Reload the page." }, "application/json; charset=utf-8"],
  ])("says how to carry on when the sign-in has run out (%s)", async (_, body, type) => {
    vi.stubGlobal("fetch", respond(body, type, 401));
    const result = await saveContent({ kind: "site", site: {} as never });
    expect(result).toMatchObject({ ok: false, signedOut: true });
    expect(saveFailed(result)).toBe(true);
    expect(saveMessage(result, true, "Page")).toBe(
      "Page not saved: Your sign-in has run out. Open Crust in a new tab and sign in, then come back here and try again. A copy is kept in this browser.",
    );
  });

  it("asks Cloudflare Access for an answer instead of a redirect", async () => {
    const fetchMock = respond({ ok: true }, "application/json", 200);
    vi.stubGlobal("fetch", fetchMock);
    await saveContent({ kind: "site", site: {} as never });
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.headers).toMatchObject({ "X-Crust": "1", "X-Requested-With": "XMLHttpRequest" });
  });
});
