import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { detectImageType, stripImageMetadata } from "./storage.ts";

test("detects types by magic bytes, not by name", async () => {
  const png = await sharp({ create: { width: 4, height: 4, channels: 3, background: "#888" } }).png().toBuffer();
  assert.equal(detectImageType(png)?.ext, ".png");
  assert.equal(detectImageType(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>")), null);
  assert.equal(detectImageType(Buffer.from("MZ\x90\x00not an image")), null);
});

test("EXIF/GPS metadata is stripped from re-encoded JPEGs", async () => {
  const withExif = await sharp({ create: { width: 8, height: 8, channels: 3, background: "#444" } })
    .withExif({ IFD0: { Copyright: "secret-owner", Make: "SecretCamera" } })
    .jpeg()
    .toBuffer();
  assert.ok((await sharp(withExif).metadata()).exif, "fixture should contain EXIF");

  const cleaned = await stripImageMetadata(withExif, ".jpg");
  const meta = await sharp(cleaned).metadata();
  assert.equal(meta.exif, undefined);
  assert.equal(cleaned.includes(Buffer.from("SecretCamera")), false);
  assert.equal(meta.width, 8);
});

test("a file with image magic bytes that does not decode is rejected", async () => {
  const fake = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from("not really a jpeg")]);
  await assert.rejects(() => stripImageMetadata(fake, ".jpg"));
});
