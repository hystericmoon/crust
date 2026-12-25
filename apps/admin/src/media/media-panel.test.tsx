// @vitest-environment happy-dom
/** F149, F152: the Photos screen: the grid beside the chosen photo, and the to-do list of photos without a description. */
import type { MediaItem } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { forgetChosen } from "../browse/browse";
import { isLogo, photosToDescribe, tabsFor } from "./filters";
import { resetMediaStore } from "./store";
import { isLogoShaped } from "./PhotoGrid";
import { MediaScreen } from "./MediaScreen";
import { usedWords, whereHref } from "./where-used";

const api = vi.hoisted(() => ({
  listMedia: vi.fn(),
  uploadMedia: vi.fn(),
  setMediaAlt: vi.fn(),
  setMediaDetails: vi.fn(),
  deleteMedia: vi.fn(),
}));
vi.mock("../api-client", async (orig) => ({ ...(await orig<typeof import("../api-client")>()), ...api }));
vi.mock("../media/shrink", async (orig) => ({
  ...(await orig<typeof import("../media/shrink")>()),
  prepareUpload: async (file: File) => ({ ok: true, name: file.name, base64: "AAAA", width: 10, height: 10 }),
}));

const photo = (file: string, alt: string): MediaItem => ({ file, alt, width: 2400, height: 1600, bytes: 512000, uploadedAt: "2026-10-30T00:00:00Z" });
const library = [photo("harbour.jpg", "Boats in the harbour at dawn"), photo("mugs.jpg", "Clay mugs on a shelf"), photo("workshop.jpg", "")];

beforeEach(() => {
  Object.values(api).forEach((f) => f.mockReset());
  api.listMedia.mockResolvedValue({ ok: true, items: library, usage: { "harbour.jpg": [{ path: "/", title: "Home" }] } });
  resetMediaStore();
  forgetChosen();
  history.replaceState(null, "", "#/media");
});
afterEach(() => cleanup());

const card = (name: RegExp) => screen.getByRole("button", { name });
const show = async () => {
  render(<MediaScreen />);
  await screen.findByRole("list", { name: "Photos (3)" });
};
const cards = () => [...document.querySelectorAll<HTMLElement>("[data-pick]")];
const chosen = () => document.querySelector<HTMLElement>("[data-detail]")!.dataset.detail;
const tab = (name: string | RegExp) => screen.getByRole("radio", { name });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const add = (...names: string[]) => fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: names.map((n) => new File(["x"], n, { type: "image/jpeg" })) } });
const description = () => screen.getByLabelText("Description") as HTMLTextAreaElement;
const type = (text: string) => fireEvent.change(description(), { target: { value: text } });
const describeAs = (file: string, alt: string) => ({ ok: true, item: photo(file, alt) });

describe("logos in the library", () => {
  it("shows a strip whole, and crops only ordinary photos", () => {
    expect(isLogoShaped({ width: 684, height: 82 })).toBe(true);
    expect(isLogoShaped({ width: 1920, height: 1200 })).toBe(false);
    expect(isLogoShaped({ width: 1280, height: 1600 })).toBe(false);
  });
});

describe("Photos screen", () => {
  it("lists every photo with what it shows and where it is used, and labels only what is missing", async () => {
    await show();
    expect(cards().map((c) => c.textContent)).toEqual([
      "Boats in the harbour at dawnOn Home",
      "Clay mugs on a shelfNot used yet",
      "workshop.jpgNot used yetNo description",
    ]);
  });

  it("shows the first photo's details at once; a photo pressed takes the keyboard along, and Escape goes back to it", async () => {
    await show();
    expect(chosen()).toBe("harbour.jpg");
    fireEvent.click(card(/^Clay mugs/));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "mugs.jpg" })));
    expect(card(/^Clay mugs/).getAttribute("aria-current")).toBe("true");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(document.activeElement).toBe(card(/^Clay mugs/));
  });

  it("saves what you typed when you go on to another photo", async () => {
    api.setMediaAlt.mockResolvedValue(describeAs("mugs.jpg", "Three mugs"));
    await show();
    fireEvent.click(card(/^Clay mugs/));
    type("Three mugs");
    fireEvent.click(card(/^Boats/));
    await waitFor(() => expect(card(/^Three mugs/)).toBeTruthy());
    expect(api.setMediaAlt).toHaveBeenCalledWith("mugs.jpg", "Three mugs");
  });

  it("keeps what you typed when saving fails, and says so", async () => {
    api.setMediaAlt.mockResolvedValue({ ok: false, error: "No connection." });
    await show();
    fireEvent.click(card(/^Clay mugs/));
    type("Three mugs");
    press("Save");
    expect((await screen.findByRole("alert")).textContent).toContain("No connection.");
    expect(description().value).toBe("Three mugs");
  });

  it("names the photo when saving fails after you went on, and keeps what you typed", async () => {
    api.setMediaAlt.mockResolvedValue({ ok: false, error: "No connection." });
    await show();
    fireEvent.click(card(/^Clay mugs/));
    type("Three mugs");
    fireEvent.click(card(/^Boats/));
    expect((await screen.findByRole("alert")).textContent).toContain("mugs.jpg: No connection.");
    fireEvent.click(card(/^Clay mugs/));
    expect(description().value).toBe("Three mugs");
  });

  it("does not save an emptied description", async () => {
    await show();
    fireEvent.click(card(/^Clay mugs/));
    type(" ");
    press("Save");
    expect(screen.getByText("Write a few words about what the photo shows.")).toBeTruthy();
    expect(description().getAttribute("aria-invalid")).toBe("true");
    expect(api.setMediaAlt).not.toHaveBeenCalled();
  });

  it("saves the part that stays in view together with the description", async () => {
    api.setMediaDetails.mockResolvedValue({ ok: true, item: { ...photo("mugs.jpg", "Clay mugs on a shelf"), focus: { x: 55, y: 50 } } });
    await show();
    fireEvent.click(card(/^Clay mugs/));
    fireEvent.keyDown(screen.getByRole("application", { hidden: true }), { key: "ArrowRight" });
    press("Save");
    await waitFor(() => expect(api.setMediaDetails).toHaveBeenCalledWith("mugs.jpg", "Clay mugs on a shelf", { x: 55, y: 50 }));
  });

  it("links to each place a photo is used, and has no Delete for it", async () => {
    await show();
    fireEvent.click(card(/^Boats/));
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("#/edit?path=%2F");
    expect(screen.getByText(/Choose another one in the place above first/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Delete photo" })).toBeNull();
  });

  it("asks before deleting, then goes to the photo beside it", async () => {
    api.deleteMedia.mockResolvedValue({ ok: true });
    await show();
    fireEvent.click(card(/^Clay mugs/));
    press("Delete photo");
    const ask = () => screen.getByRole("dialog", { hidden: true });
    expect(ask().textContent).toContain("You can’t undo this.");
    fireEvent.click(within(ask()).getByRole("button", { name: "Keep photo", hidden: true }));
    expect(api.deleteMedia).not.toHaveBeenCalled();
    press("Delete photo");
    fireEvent.click(within(ask()).getByRole("button", { name: "Delete photo", hidden: true }));
    await screen.findByText("Deleted mugs.jpg.");
    expect(chosen()).toBe("harbour.jpg");
    await waitFor(() => expect(document.activeElement).toBe(card(/^Boats/)));
  });

  it("adds a photo and asks what it shows right away", async () => {
    api.uploadMedia.mockResolvedValue({ ok: true, item: photo("new.jpg", "") });
    await show();
    add("new.jpg");
    await screen.findByText("Added new.jpg. Now say what it shows.");
    await waitFor(() => expect(document.activeElement).toBe(description()));
    expect(tab(/^All/).getAttribute("aria-checked")).toBe("true");
  });

  it("several added at once open the list of photos to describe", async () => {
    api.uploadMedia.mockResolvedValueOnce({ ok: true, item: photo("a.jpg", "") }).mockResolvedValueOnce({ ok: true, item: photo("b.jpg", "") });
    await show();
    add("a.jpg", "b.jpg");
    await screen.findByText("Added 2 photos. Now say what they show.");
    expect(cards().map((c) => c.dataset.pick)).toEqual(["b.jpg", "a.jpg", "workshop.jpg"]);
    expect(chosen()).toBe("b.jpg");
  });

  it("finds a photo by its description or file name, once there are seven", async () => {
    await show();
    expect(screen.queryByLabelText("Find a photo")).toBeNull();
    await act(async () => resetMediaStore({ status: "ready", items: [...library, ...["a", "b", "c", "d"].map((n) => photo(`${n}.jpg`, `Letter ${n}`))] }));
    fireEvent.change(screen.getByLabelText("Find a photo"), { target: { value: "mugs" } });
    expect(cards()).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Find a photo"), { target: { value: "zzz" } });
    expect(screen.getByText("No photos match “zzz”.")).toBeTruthy();
    press("Show all photos");
    expect(cards()).toHaveLength(7);
  });

  it("says when what you look for is in another tab, and shows it", async () => {
    await show();
    await act(async () => resetMediaStore({ status: "ready", items: [...library, ...["a", "b", "c", "d"].map((n) => photo(`${n}.jpg`, `Letter ${n}`))] }));
    fireEvent.click(tab(/^No description/));
    fireEvent.change(screen.getByLabelText("Find a photo"), { target: { value: "mugs" } });
    expect(screen.getByText("No photos here match “mugs”, but 1 other photo does.")).toBeTruthy();
    press("Show it");
    expect(cards().map((c) => c.dataset.pick)).toEqual(["mugs.jpg"]);
  });

  it("says what to do when there are no photos yet", async () => {
    api.listMedia.mockResolvedValue({ ok: true, items: [], usage: {} });
    render(<MediaScreen />);
    expect(await screen.findByRole("heading", { name: "No photos yet" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add your first photos" })).toBeTruthy();
  });
});

describe("photos without a description, as a to-do list", () => {
  const two = [...library, photo("yard.jpg", "")];
  const start = async () => {
    api.listMedia.mockResolvedValue({ ok: true, items: two, usage: {} });
    api.setMediaAlt.mockImplementation(async (file: string, alt: string) => describeAs(file, alt));
    render(<MediaScreen />);
    await screen.findByRole("list", { name: /^Photos/ });
  };

  it("opens the next one after each save, says how many are left, and ends on all photos", async () => {
    await start();
    fireEvent.click(tab("No description 2"));
    expect(cards().map((c) => c.dataset.pick)).toEqual(["workshop.jpg", "yard.jpg"]);
    expect(chosen()).toBe("workshop.jpg");
    type("A potter at work");
    press("Save and next");
    await screen.findByText("Saved. 1 more photo needs a description.");
    expect(chosen()).toBe("yard.jpg");
    await waitFor(() => expect(document.activeElement).toBe(description()));
    expect(description().value).toBe("");
    type("The yard in the rain");
    press("Save");
    await screen.findByText("Saved. Every photo has a description.");
    expect(chosen()).toBe("yard.jpg");
    expect(screen.queryByRole("radio", { name: /^No description/ })).toBeNull();
    expect(cards()).toHaveLength(4);
  });

  it("stays on the photo when it is described from all photos", async () => {
    await start();
    fireEvent.click(card(/^workshop/));
    type("A potter at work");
    press("Save");
    await screen.findByText("Saved. 1 more photo needs a description.");
    expect(chosen()).toBe("workshop.jpg");
  });

  it("opens from the dashboard's link, on the first one", async () => {
    location.hash = photosToDescribe;
    await start();
    expect(tab("No description 2").getAttribute("aria-checked")).toBe("true");
    expect(chosen()).toBe("workshop.jpg");
  });
});

describe("the tabs", () => {
  it("counts each kind and leaves out the empty ones", () => {
    expect(tabsFor(library, { "harbour.jpg": [{ path: "/", title: "Home" }] }).map((t) => t.label)).toEqual(["All 3", "No description 1", "Not used 2"]);
  });
  it("knows a logo by its name or as a strip of PNG, and not a panorama", () => {
    const is = (file: string, width: number, height: number) => isLogo({ file, width, height });
    expect([is("logo-atlas.png", 200, 200), is("acme_logo.webp", 200, 200), is("wordmark.png", 684, 82), is("coast.jpg", 3000, 900), is("biologost.jpg", 200, 200)]).toEqual([true, true, true, false, false]);
  });
});

describe("on a narrow screen", () => {
  beforeEach(() => vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("max-width"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })));
  afterEach(() => vi.unstubAllGlobals());

  it("saves what you typed when the browser's Back closes the details", async () => {
    api.setMediaAlt.mockResolvedValue(describeAs("mugs.jpg", "Three mugs"));
    await show();
    fireEvent.click(card(/^Clay mugs/));
    type("Three mugs");
    act(() => {
      history.replaceState(null, "");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await waitFor(() => expect(api.setMediaAlt).toHaveBeenCalledWith("mugs.jpg", "Three mugs"));
  });
});

describe("where a photo is used", () => {
  it("leads to the screen where it can be changed", () => {
    const at = (path: string, title = "x") => whereHref({ path, title });
    expect(at("/about")).toBe("#/edit?path=%2Fabout");
    expect(at("/blog/first/")).toBe("#/post?slug=first");
    expect(at("section:cta")).toContain("#/section?id=cta&from=");
    expect(at("design:blog")).toBe("#/design?kind=blog");
    expect(at("site", "Site header")).toBe("#/design?part=site-header");
    expect(at("site", "Site settings")).toBe("#/settings");
    expect(at("layout:hero")).toBeNull();
  });
  it("in a few words", () => {
    const use = (...titles: string[]) => usedWords(titles.map((title) => ({ path: "/", title })));
    expect([use(), use("Home"), use("Home", "Work"), use("Home", "Work", "Studio"), use("Home", "Home")]).toEqual(["Not used yet", "On Home", "On Home and Work", "On Home and 2 more", "On Home"]);
  });
});
