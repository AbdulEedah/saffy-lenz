import assert from "node:assert/strict";
import { test } from "node:test";
import { createBookingSchema, loginSchema, sanitizePlainText, updateReviewSchema } from "./validation.ts";

test("sanitizePlainText keeps ordinary punctuation but removes control characters", () => {
  assert.equal(sanitizePlainText("  I <3 this shoot\u0000!  "), "I <3 this shoot !");
});

test("booking schema accepts a valid inquiry and defaults the honeypot", () => {
  const parsed = createBookingSchema.parse({
    clientName: "Ada Lovelace",
    clientEmail: "ada@example.com",
    categorySlug: "wedding",
    message: "We would love a monochrome wedding story.",
  });
  assert.equal(parsed.website, "");
});

test("booking schema rejects short messages and bad emails", () => {
  const r = createBookingSchema.safeParse({
    clientName: "A",
    clientEmail: "nope",
    categorySlug: "wedding",
    message: "short",
  });
  assert.equal(r.success, false);
});

test("login schema no longer enforces a minimum length", () => {
  assert.equal(loginSchema.safeParse({ email: "a@b.co", password: "x" }).success, true);
  assert.equal(loginSchema.safeParse({ email: "a@b.co", password: "" }).success, false);
});

test("review update allows editing more than the quote, but not nothing", () => {
  assert.equal(updateReviewSchema.safeParse({ rating: 4, clientName: "Grace Hopper" }).success, true);
  assert.equal(updateReviewSchema.safeParse({}).success, false);
});
