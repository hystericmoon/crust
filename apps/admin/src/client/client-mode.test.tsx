// @vitest-environment happy-dom
/** F141 client mode, the screens: who gets which one, typing on the page, sending, and the owner's side (Sent to you, People). */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { blocksV3Limits, defaultFooter, defaultHeader, defaultTokens, richParagraphs, type Page, type Site } from "@crust/blocks";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLocalDraft, saveLocalDraft } from "../pages/store";
import type { ClientWork, Person, SentToOwner } from "./api";
import { ClientApp } from "./ClientApp";
import { keepDraft, readDraft, startingDraft, withEdit } from "./draft";
import { applyEdits, clientFields, clientLimits, plainValue, reviewEdits } from "./edits";
import { Gate } from "./Gate";
import { PeoplePanel } from "./PeoplePanel";
import { resetPeople } from "./people-store";
import { SentToYou } from "./SentToYou";
import { FIELD, LOCKED, nextPart, PHOTO, readyPage } from "./surface";

const api = vi.hoisted(() => ({
  getStatus: vi.fn(), getPage: vi.fn(),
  getMyPages: vi.fn(), getMyPage: vi.fn(), sendChanges: vi.fn(), takeBack: vi.fn(),
  getPeople: vi.fn(), invitePerson: vi.fn(), updatePerson: vi.fn(), removePerson: vi.fn(), addChanges: vi.fn(), returnChanges: vi.fn(),
}));
vi.mock("../api-client", async (orig) => ({ ...(await orig<typeof import("../api-client")>()), getStatus: api.getStatus, getPage: api.getPage }));
vi.mock("./api", async (orig) => {
  const { getStatus: _s, getPage: _p, ...mine } = api;
  return { ...(await orig<typeof import("./api")>()), ...mine };
});
vi.stubGlobal("fetch", async () => new Response("{}", { status: 404 }));

const block = (type: string, id: string, props: Record<string, unknown> = {}) => ({ type, props: { id, ...props } });
const page = (words = "Bread"): Page =>
  ({
    path: "/", title: "Home", description: "",
    puck: {
      root: { props: {} },
      content: [
        block("Heading", "h", { text: words, level: "h1", align: "left" }),
        block("Text", "t", { text: richParagraphs("Baked every day") }),
        block("Image", "i", { src: "/media/loaf.jpg", alt: "A loaf", caption: "" }),
        block("Button", "b", { label: "Order", href: "/", variant: "primary", align: "left" }),
        block("Table", "hours", { caption: "Hours", rows: [["Day", "Open"], ["", ""], ["Monday", "8 to 4"]] }),
      ],
    },
  }) as unknown as Page;
const site = { name: "Lamp Street", baseUrl: "https://example.com", language: "en", tokens: defaultTokens, header: defaultHeader("Lamp Street", [{ path: "/", title: "Home" }]), footer: defaultFooter } as unknown as Site;
const request = { path: "/", title: "Home", edits: [{ id: "h:text", was: "Bread", now: "Cake" }], note: "Can it be green?", sentAt: "2026-12-22T09:00:00Z", state: "sent" as const, reply: "", decidedAt: null };
const work = (over: Partial<ClientWork> = {}): ClientWork => ({ page: page(), site, sections: [], request: null, ...over });
const rosa: Person = { id: "c1", name: "Rosa", email: "rosa@bakery.example", pages: ["/"], addedAt: "2026-12-01T10:00:00Z" };
const sent: SentToOwner = { ...request, person: { id: "c1", name: "Rosa" } };
const people = (over: object = {}) => ({ ok: true, available: true, missing: [], owners: ["owner@example.com"], people: [rosa], requests: [sent], ...over });
const button = (name: string | RegExp) => screen.findByRole("button", { name });

beforeEach(() => {
  for (const f of Object.values(api)) f.mockReset();
  api.getStatus.mockResolvedValue({ ok: true, configured: true });
  api.getPage.mockResolvedValue({ ok: true, page: page() });
  api.getMyPages.mockResolvedValue({ ok: true, name: "Rosa", pages: [{ path: "/", title: "Home", state: null }] });
  api.getMyPage.mockResolvedValue({ ok: true, ...work() });
  api.getPeople.mockResolvedValue(people());
});
afterEach(() => {
  cleanup();
  resetPeople();
  localStorage.clear();
  location.hash = "";
});

describe("client-mode: what may change", () => {
  it("offers words, photos and table cells, never buttons, and uses the Table block's own limits", () => {
    const ids = clientFields(page()).map((f) => f.id);
    expect(ids).toEqual(expect.arrayContaining(["h:text", "t:text", "i:src", "i:alt", "hours:rows:2:1"]));
    expect(ids.filter((id) => id.startsWith("b:") || id.startsWith("hours:rows:1:"))).toEqual([]);
    expect(clientLimits).toMatchObject({ tableRows: blocksV3Limits.tableRows, tableColumns: blocksV3Limits.tableColumns, tableCell: blocksV3Limits.tableCell });
  });

  it("tells a change that fits from one both made, one already there and one whose part is gone", () => {
    const e = (id: string, was: string, now: string) => ({ id, was, now });
    const states = reviewEdits(page(), [e("h:text", "Bread", "Cake"), e("h:text", "Old", "Cake"), e("h:text", "Old", "Bread"), e("x:text", "a", "b")]).map((l) => l.state);
    expect(states).toEqual(["ready", "conflict", "done", "gone"]);
  });

  it("changes only the named parts", () => {
    const next = applyEdits(page(), [{ id: "hours:rows:2:1", was: "8 to 4", now: "9 to 5" }]);
    const expected = page();
    ((expected.puck as unknown as { content: { props: { rows: string[][] } }[] }).content[4]!.props.rows[2] as string[])[1] = "9 to 5";
    expect(next).toEqual(expected);
  });
});

describe("client-mode: what is typed", () => {
  const field = clientFields(page())[0]!;
  it("is one edit per part, and none once the words are back as they were", () => {
    const one = withEdit([], field, "Cake");
    expect(withEdit(one, field, "Cakes")).toEqual([{ id: "h:text", was: "Bread", now: "Cakes" }]);
    expect(withEdit(one, field, "Bread")).toEqual([]);
  });

  it("is kept in this browser per person, and comes before what was sent", () => {
    keepDraft("c1", "/", { edits: [{ id: "h:text", was: "Bread", now: "Buns" }], note: "" });
    expect(readDraft("c2", "/")).toBeNull();
    expect(startingDraft(work({ request }), readDraft("c1", "/")).edits[0]!.now).toBe("Buns");
    expect(startingDraft(work({ request }), null).edits[0]!.now).toBe("Cake");
    expect(startingDraft(work({ page: page("Cake"), request }), null).edits).toEqual([]);
  });
});

describe("client-mode: the page to type on", () => {
  const ready = () => new DOMParser().parseFromString(readyPage({ site, tokens: defaultTokens }, page(), [], clientFields(page())).html, "text/html");

  it("opens the words for typing, and gives every other part a reason that can be reached by keyboard", () => {
    const doc = ready();
    const words = doc.querySelector(`h1 [${FIELD}="h:text"]`)!;
    expect(words.getAttribute("contenteditable")).toBe("true");
    expect(words.getAttribute("aria-label")).toBeTruthy();
    expect(doc.querySelector(`[${PHOTO}="i:src"]`)).toBeTruthy();
    const locked = [...doc.querySelectorAll(`[${LOCKED}]`)];
    expect(locked.map((el) => el.getAttribute(LOCKED))).toEqual(expect.arrayContaining(["Header and menu", "Button “Order”", "Footer"]));
    expect(locked.every((el) => el.getAttribute("tabindex") === "0")).toBe(true);
  });

  it("lets no script run in it", () => {
    expect(ready().querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute("content")).toContain("script-src 'none'");
  });

  it("goes from one part to the next, and round again", () => {
    const doc = ready();
    const first = nextPart(doc, null)!;
    expect(first.getAttribute(FIELD)).toBe("h:text");
    expect(nextPart(doc, first)).not.toBe(first);
  });
});

describe("client-mode: who gets which screen", () => {
  const gate = () => render(<Gate><p>The builder</p></Gate>);
  it("the builder for the owner", async () => {
    gate();
    expect(await screen.findByText("The builder")).toBeTruthy();
  });

  it("their pages for a client, also when this browser once had the owner", async () => {
    localStorage.setItem("crust:who", "owner");
    api.getStatus.mockResolvedValue({ ok: true, configured: true, client: { id: "c1", name: "Rosa" } });
    api.getMyPages.mockResolvedValue({ ok: true, name: "Rosa", pages: [{ path: "/", title: "Home", state: "returned" }, { path: "/menu", title: "Menu", state: null }] });
    gate();
    expect(await screen.findByRole("link", { name: /Home/ })).toBeTruthy();
    expect(screen.queryByText("The builder")).toBeNull();
    expect(localStorage.getItem("crust:who")).toBeNull();
  });

  it("a plain answer and a way out for anyone else", async () => {
    api.getStatus.mockResolvedValue({ ok: false, notInvited: true, error: "Not invited to this site." });
    gate();
    expect(await screen.findByRole("heading", { name: "You’re not invited yet" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sign out" })).toBeTruthy();
  });
});

describe("client-mode: sending", () => {
  const open = async () => {
    location.hash = "#/my-page?path=%2F";
    render(<ClientApp person={{ id: "c1", name: "Rosa" }} />);
    await screen.findByRole("button", { name: "All parts in a list" });
  };
  const type = async (words: string) => {
    fireEvent.click(screen.getByRole("button", { name: "All parts in a list" }));
    const box = await screen.findByDisplayValue("Bread");
    fireEvent.change(box, { target: { value: words } });
    fireEvent.click(within(box.closest("dialog")!).getByRole("button", { name: "Close" }));
  };

  it("keeps what is typed, sends only the parts that changed, and says who has it", async () => {
    api.sendChanges.mockImplementation(async (_p, edits, note) => ({ ok: true, request: { ...request, edits, note } }));
    await open();
    await type("Cake");
    expect(screen.getByText(/1 change · Only you see this/)).toBeTruthy();
    expect(readDraft("c1", "/")!.edits).toEqual([{ id: "h:text", was: "Bread", now: "Cake" }]);
    fireEvent.click(screen.getByRole("button", { name: "Send to designer" }));
    const dialog = await screen.findByRole("dialog", { name: "Send to your designer" });
    fireEvent.change(within(dialog).getByLabelText(/Note for your designer/), { target: { value: "Thanks" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Send to designer" }));
    await waitFor(() => expect(api.sendChanges).toHaveBeenCalledWith("/", [{ id: "h:text", was: "Bread", now: "Cake" }], "Thanks"));
    expect((await screen.findAllByText(/Your designer is looking/)).length).toBeGreaterThan(0);
    expect(readDraft("c1", "/")).toBeNull();
  });

  it("shows the designer's note when it comes back", async () => {
    api.getMyPage.mockResolvedValue({ ok: true, ...work({ request: { ...request, state: "returned", reply: "Shorter, please" } }) });
    await open();
    expect(screen.getByText("Shorter, please")).toBeTruthy();
  });
});

describe("client-mode: sent to you", () => {
  const look = async (props: Parameters<typeof SentToYou>[0] = {}) => {
    render(<SentToYou {...props} />);
    fireEvent.click(await button("Look at it: Rosa, Home"));
    return screen.findByRole("dialog", { name: "Rosa: Home" });
  };

  it("takes no room when nothing was sent", async () => {
    api.getPeople.mockResolvedValue(people({ requests: [] }));
    const { container } = render(<SentToYou />);
    await waitFor(() => expect(api.getPeople).toHaveBeenCalled());
    await act(async () => {});
    expect(container.textContent).toBe("");
  });

  it("shows then and now, puts it on the open page too, and publishes", async () => {
    api.addChanges.mockResolvedValue({ ok: true, page: page("Cake") });
    const [apply, onPublish, onAdded] = [vi.fn(), vi.fn(), vi.fn()];
    const dialog = await look({ open: { path: "/", apply }, onPublish, onAdded });
    expect(await within(dialog).findByText("Cake")).toBeTruthy();
    expect(within(dialog).getByText("Bread")).toBeTruthy();
    expect(within(dialog).getByText(/your own saved changes go live too/)).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Add and publish" }));
    await waitFor(() => expect(onPublish).toHaveBeenCalled());
    expect(api.addChanges).toHaveBeenCalledWith(sent, [], []);
    expect(apply).toHaveBeenCalledWith(request.edits);
    expect(onAdded).toHaveBeenCalled();
  });

  it("keeps the owner's own unsaved work on that page, with the client's words on top", async () => {
    api.addChanges.mockResolvedValue({ ok: true, page: page("Cake") });
    const mine = applyEdits(page(), [{ id: "t:text", was: richParagraphs("Baked every day"), now: richParagraphs("Mine") }]);
    saveLocalDraft(mine, false);
    const onPublish = vi.fn();
    const dialog = await look({ onPublish });
    fireEvent.click(await within(dialog).findByRole("button", { name: "Add to the page only" }));
    await screen.findByText(/Added to Home/);
    const draft = getLocalDraft("/")!;
    expect(draft.savedToGitHub).toBe(false);
    expect(clientFields(draft.page).slice(0, 2).map((f) => plainValue(f.value))).toEqual(["Cake", "Mine"]);
    expect(onPublish).not.toHaveBeenCalled();
  });

  it("asks which words stay when both changed a part, before anything is added", async () => {
    api.getPage.mockResolvedValue({ ok: true, page: page("Mine") });
    api.addChanges.mockResolvedValue({ ok: true, page: page("Mine") });
    const apply = vi.fn();
    const dialog = await look({ open: { path: "/", apply } });
    const add = await within(dialog).findByRole("button", { name: "Add to the page only" });
    fireEvent.click(add);
    expect((await within(dialog).findByRole("alert")).textContent).toContain("you both changed");
    expect(api.addChanges).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("radio", { name: "Keep the page’s" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Mark as done" }));
    await waitFor(() => expect(api.addChanges).toHaveBeenCalledWith(sent, [], ["h:text"]));
    expect(apply).toHaveBeenCalledWith([]);
  });

  it("sends back only with a note", async () => {
    api.returnChanges.mockResolvedValue({ ok: true });
    const dialog = await look();
    fireEvent.click(await within(dialog).findByRole("button", { name: "Send back…" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Send back to Rosa" }));
    expect(api.returnChanges).not.toHaveBeenCalled();
    fireEvent.change(within(dialog).getByLabelText(/Note for Rosa/), { target: { value: "Shorter" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Send back to Rosa" }));
    await waitFor(() => expect(api.returnChanges).toHaveBeenCalledWith(sent, "Shorter"));
  });

  it("stops when the client changed or took back what is on screen", async () => {
    api.addChanges.mockResolvedValue({ ok: false, changed: true, error: "Rosa changed or took back what they sent." });
    const apply = vi.fn();
    const dialog = await look({ open: { path: "/", apply } });
    fireEvent.click(await within(dialog).findByRole("button", { name: "Add and publish" }));
    expect(await within(dialog).findByRole("button", { name: "Close and look again" })).toBeTruthy();
    expect(within(dialog).queryByRole("button", { name: "Add and publish" })).toBeNull();
    expect(apply).not.toHaveBeenCalled();
  });
});

describe("client-mode: people", () => {
  const pages = [{ path: "/", title: "Home" }, { path: "/menu", title: "Menu" }];

  it("invites someone to the pages picked, then says what is left to do", async () => {
    api.getPeople.mockResolvedValue(people({ people: [], requests: [] }));
    api.invitePerson.mockResolvedValue({ ok: true, people: [{ ...rosa, pages: ["/menu"] }] });
    render(<PeoplePanel pages={pages} />);
    fireEvent.click(await button("Invite a person"));
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Rosa" } });
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: "rosa@bakery.example" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Invite" }));
    await waitFor(() => expect(api.invitePerson).toHaveBeenCalledWith({ name: "Rosa", email: "rosa@bakery.example", pages: ["/menu"] }));
    expect(await screen.findByText("Rosa is on the list. Two steps are left, below.")).toBeTruthy();
    expect(screen.getByText("How Rosa gets in").closest("details")!.open).toBe(true);
  });

  it("ties a problem to its box", async () => {
    api.invitePerson.mockResolvedValue({ ok: false, field: "email", error: "Write an email address like name@example.com." });
    render(<PeoplePanel pages={pages} />);
    fireEvent.click(await button("Invite a person"));
    fireEvent.click(screen.getByRole("button", { name: "Invite" }));
    const email = await waitFor(() => {
      const box = screen.getByLabelText(/Email address/);
      expect(box.getAttribute("aria-invalid")).toBe("true");
      return box;
    });
    expect(document.getElementById(email.getAttribute("aria-describedby")!)!.textContent).toContain("name@example.com");
  });

  it("removes only after asking", async () => {
    api.removePerson.mockResolvedValue({ ok: true, people: [] });
    render(<PeoplePanel pages={pages} />);
    const ask = await button("Remove Rosa");
    fireEvent.click(ask);
    expect(api.removePerson).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole("group", { name: "Remove Rosa?" })).getByRole("button", { name: "Remove Rosa" }));
    expect(await screen.findByText("Rosa can’t open this site any more.")).toBeTruthy();
  });

  it("explains the one-time setup, and makes the password only on this screen", async () => {
    api.getPeople.mockResolvedValue(people({ missing: ["OWNER_EMAIL", "PEOPLE_KEY"], people: [], requests: [], owners: [] }));
    render(<PeoplePanel pages={pages} />);
    fireEvent.click(await button("Make a password"));
    expect(screen.getByText(/^[0-9a-f]{48}$/)).toBeTruthy();
    expect(JSON.stringify({ ...localStorage })).not.toMatch(/[0-9a-f]{48}/);
    expect(screen.queryByRole("button", { name: "Invite a person" })).toBeNull();
  });
});
