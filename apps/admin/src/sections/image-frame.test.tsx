// @vitest-environment happy-dom
/** F123: the Image block's shape (radio buttons) and focal point (keyboard sliders) in the editor. */
import { config, type Components } from "@crust/blocks";
import type { Config } from "@puckeditor/core";
import { describe, expect, it } from "vitest";
import { resetMediaStore } from "../media/store";
import { imageFocusFor, withSectionEditing } from "./editing";

describe("Image shape and focal point fields (F123)", () => {
  const image = withSectionEditing(config as unknown as Config<Components>).components.Image!;
  const fields = image.fields as Record<string, { type: string; options?: { value: string }[] }>;

  it("offers the shapes as radio buttons, with the whole photo first", () => {
    expect(fields.shape!.type).toBe("radio");
    expect(fields.shape!.options!.map((o) => o.value)).toEqual(["original", "tall", "portrait", "square", "wide"]);
  });

  it("adds a focal point field after the shape", () => {
    const keys = Object.keys(fields);
    expect(fields.focus!.type).toBe("custom");
    expect(keys.indexOf("focus")).toBeGreaterThan(keys.indexOf("shape"));
  });

  it("shows the focal point only when a shape crops a photo, starting at the library's point", () => {
    resetMediaStore({ items: [{ file: "loaf.jpg", alt: "A loaf", width: 1600, height: 1200, bytes: 1, uploadedAt: "", focus: { x: 30, y: 60 } }] });
    expect(imageFocusFor({ src: "/media/loaf.jpg" })).toBeNull();
    expect(imageFocusFor({ src: "/media/loaf.jpg", shape: "original" })).toBeNull();
    expect(imageFocusFor({ src: "", shape: "tall" })).toBeNull();
    expect(imageFocusFor({ src: "/media/loaf.jpg", shape: "tall" })).toEqual({ src: "/media/loaf.jpg", start: { x: 30, y: 60 } });
    expect(imageFocusFor({ src: "/media/loaf.jpg", shape: "square", focus: { x: 5, y: 5 } })?.start).toEqual({ x: 5, y: 5 });
    expect(imageFocusFor({ src: "https://example.test/a.jpg", shape: "wide" })).toEqual({ src: "https://example.test/a.jpg", start: undefined });
  });
});
