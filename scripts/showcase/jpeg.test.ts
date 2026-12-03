/** F106 fix: the showcase photos are checked by their pixel size, not their byte count. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { jpegSize } from "./jpeg";

const jpeg = (width: number, height: number, sof = 0xc2) =>
  new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, // APP0, 2 bytes of data
    0xff, 0xc4, 0x00, 0x04, 0x00, 0x00, // DHT: not a frame header
    0xff, sof, 0x00, 0x11, 0x08, height >> 8, height & 255, width >> 8, width & 255, 0x03, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ]);

describe("showcase photo check", () => {
  it("reads the width and height from baseline and progressive JPEGs", () => {
    expect(jpegSize(jpeg(2400, 1600))).toEqual({ width: 2400, height: 1600 });
    expect(jpegSize(jpeg(1600, 2400, 0xc0))).toEqual({ width: 1600, height: 2400 });
  });

  it("says no for anything that is not a JPEG", () => {
    expect(jpegSize(new TextEncoder().encode("<html>Not found</html>"))).toBeNull();
    expect(jpegSize(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });

  it("checks each download's pixel size against the list, not its byte count", () => {
    const src = readFileSync("scripts/showcase/fetch-photos.ts", "utf8");
    expect(src).toMatch(/size\?\.width === p\.width && size\.height === p\.height/);
    expect(src).not.toMatch(/length !== p\.bytes/);
  });
});
