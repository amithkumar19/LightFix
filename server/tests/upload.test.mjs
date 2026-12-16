import test from "node:test";
import assert from "node:assert/strict";

process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
process.env.CLOUDINARY_API_KEY = "test-key";
process.env.CLOUDINARY_API_SECRET = "test-secret";

const { isApprovedImage, cloudinaryConfigured, cloudinaryDeliveryUrl } = await import("../src/lib/upload.js");

test("image signature checks", () => {
  assert.equal(isApprovedImage(Buffer.from([0xff, 0xd8, 0xff, 0xd9]))?.mime, "image/jpeg");
  assert.equal(isApprovedImage(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.mime, "image/png");
  assert.equal(isApprovedImage(Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBP")]))?.mime, "image/webp");
  assert.equal(isApprovedImage(Buffer.from("not an image")), null);
});

test("cloudinary config and signed delivery URL", () => {
  assert.equal(cloudinaryConfigured(), true);
  const url = cloudinaryDeliveryUrl("ritvya/complaints/abc123");
  assert.match(url, /^https:\/\/res\.cloudinary\.com\/test-cloud\//);
  assert.match(url, /\/s--[A-Za-z0-9_-]+--\//);
});
