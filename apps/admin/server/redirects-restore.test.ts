import { describe, expect, it } from "vitest";
import { restoreRedirectNote } from "../src/pages-panel/usePagesData";
import { redirectsAfterDelete, redirectsAfterRename, redirectsAfterRestore } from "./content";

// F120: rename -> delete -> restore keeps old links working.
const pages = (...paths: string[]) => new Set(paths);

describe("redirects: rename, delete, restore (F120)", () => {
  const start = [{ from: "/other", to: "/contact" }];
  const renamed = redirectsAfterRename(start, "/about", "/about-us");
  const deleted = redirectsAfterDelete(renamed, "/about-us");

  it("brings the old address back after delete and restore", () => {
    expect(renamed).toContainEqual({ from: "/about", to: "/about-us" });
    expect(deleted).toEqual(start);
    expect(redirectsAfterRestore(deleted, renamed, "/about-us", pages("/", "/contact"))).toEqual(renamed);
  });

  it("does not add the old address back when another page uses it now", () => {
    const after = redirectsAfterRestore(deleted, renamed, "/about-us", pages("/", "/about"));
    expect(after).toEqual(start);
    expect(restoreRedirectNote([], ["/about"])).toBe(" /about was not added back because it is used by another page or sends visitors somewhere else now.");
  });

  it("never makes duplicates, even when restoring twice", () => {
    const once = redirectsAfterRestore(deleted, renamed, "/about-us", pages("/"));
    const twice = redirectsAfterRestore(once, renamed, "/about-us", pages("/"));
    expect(twice).toEqual(once);
    expect(twice.filter((r) => r.from === "/about")).toHaveLength(1);
  });

  it("never loops: nothing redirects away from the restored page", () => {
    const after = redirectsAfterRestore([{ from: "/about-us", to: "/about" }], renamed, "/about-us", pages("/"));
    expect(after.some((r) => r.from === "/about-us")).toBe(false);
    expect(after).toContainEqual({ from: "/about", to: "/about-us" });
  });

  it("says plainly what came back", () => {
    expect(restoreRedirectNote(["/a", "/b"], [])).toBe(" Old links to /a, /b work again.");
    expect(restoreRedirectNote([], [])).toBe("");
  });
});
