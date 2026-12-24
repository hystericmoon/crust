// @vitest-environment happy-dom
/** F149: the Photos screen. */
import type { MediaItem } from "@crust/blocks";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
});
afterEach(() => cleanup());

const card = (name: RegExp) => screen.getByRole("button", { name });
const show = async () => {
  render(<MediaScreen />);
  await screen.findByRole("list", { name: "Photos (3)" });
};
const details = () => screen.queryByRole("region", { name: "Photo details" });
const description = () => screen.getByLabelText("What does it show?") as HTMLTextAreaElement;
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
    expect([...document.querySelectorAll(".ph-card")].map((c) => c.textContent)).toEqual([
      "Boats in the harbour at dawnOn Home",
      "Clay mugs on a shelfNot used yet",
      "workshop.jpgNot used yetNo description",
    ]);
  });

  it("opens the details with the keyboard on their heading, and closes them back to the photo", async () => {
    await show();
    fireEvent.click(card(/^Clay mugs/));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2, name: "Clay mugs on a shelf" })));
    expect(card(/^Clay mugs/).getAttribute("aria-current")).toBe("true");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(details()).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(card(/^Clay mugs/)));
  });

  it("counts the photos without a description and leads to the field", async () => {
    api.setMediaAlt.mockResolvedValue(describeAs("workshop.jpg", "A potter at work"));
    await show();
    expect(screen.getByText("1 photo has no description.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Describe it" }));
    await waitFor(() => expect(document.activeElement).toBe(description()));
    type("A potter at work");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByText("1 photo has no description.")).toBeNull());
    expect(api.setMediaAlt).toHaveBeenCalledWith("workshop.jpg", "A potter at work");
    expect(screen.getByRole("status").textContent).toContain("Description saved.");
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
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect((await screen.findByRole("alert")).textContent).toContain("No connection.");
    expect(description().value).toBe("Three mugs");
  });

  it("does not save an emptied description", async () => {
    await show();
    fireEvent.click(card(/^Clay mugs/));
    type(" ");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Write a few words about what the photo shows.")).toBeTruthy();
    expect(description().getAttribute("aria-invalid")).toBe("true");
    expect(api.setMediaAlt).not.toHaveBeenCalled();
  });

  it("saves the part that stays in view together with the description", async () => {
    api.setMediaDetails.mockResolvedValue({ ok: true, item: { ...photo("mugs.jpg", "Clay mugs on a shelf"), focus: { x: 55, y: 50 } } });
    await show();
    fireEvent.click(card(/^Clay mugs/));
    fireEvent.keyDown(screen.getByRole("application", { hidden: true }), { key: "ArrowRight" });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(api.setMediaDetails).toHaveBeenCalledWith("mugs.jpg", "Clay mugs on a shelf", { x: 55, y: 50 }));
  });

  it("links to each place a photo is used, and has no Delete for it", async () => {
    await show();
    fireEvent.click(card(/^Boats/));
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("#/edit?path=%2F");
    expect(screen.getByText(/Choose another one in the place above first/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  });

  it("asks before deleting; Keep it and Escape go back to Delete", async () => {
    api.deleteMedia.mockResolvedValue({ ok: true });
    await show();
    fireEvent.click(card(/^Clay mugs/));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Delete this photo? You can’t undo this.")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("button", { name: "Keep it" }), { key: "Escape" });
    expect(details()).toBeTruthy();
    expect(api.deleteMedia).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete photo" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Deleted mugs.jpg."));
    expect(details()).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(card(/^Boats/)));
  });

  it("adds photos and asks what they show right away", async () => {
    api.uploadMedia.mockResolvedValue({ ok: true, item: photo("new.jpg", "") });
    await show();
    fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [new File(["x"], "new.jpg", { type: "image/jpeg" })] } });
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Added new.jpg. Now say what it shows."));
    await waitFor(() => expect(document.activeElement).toBe(description()));
  });

  it("finds a photo by its description or file name, once there are seven", async () => {
    await show();
    expect(screen.queryByLabelText("Find a photo")).toBeNull();
    await act(async () => resetMediaStore({ status: "ready", items: [...library, ...["a", "b", "c", "d"].map((n) => photo(`${n}.jpg`, `Letter ${n}`))] }));
    fireEvent.change(screen.getByLabelText("Find a photo"), { target: { value: "mugs" } });
    expect(document.querySelectorAll(".ph-card")).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Find a photo"), { target: { value: "zzz" } });
    expect(screen.getByText("No photos match “zzz”.")).toBeTruthy();
  });

  it("says what to do when there are no photos yet", async () => {
    api.listMedia.mockResolvedValue({ ok: true, items: [], usage: {} });
    render(<MediaScreen />);
    expect(await screen.findByRole("heading", { name: "No photos yet" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add your first photos" })).toBeTruthy();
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
