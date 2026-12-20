import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPasswordSync, passwordFingerprint, verifyPassword, verifyPasswordSync } from "./password.ts";

test("hash then verify round-trips, wrong password fails", async () => {
  const hash = hashPasswordSync("correct horse battery");
  assert.equal(await verifyPassword("correct horse battery", hash), true);
  assert.equal(await verifyPassword("wrong password", hash), false);
  assert.equal(verifyPasswordSync("correct horse battery", hash), true);
});

test("each hash uses a fresh salt", () => {
  assert.notEqual(hashPasswordSync("same-password-123"), hashPasswordSync("same-password-123"));
});

test("malformed stored hashes never verify", async () => {
  assert.equal(await verifyPassword("x", ""), false);
  assert.equal(await verifyPassword("x", "nocolon"), false);
  assert.equal(await verifyPassword("x", "a:b:c"), false);
});

test("fingerprint changes when the hash changes", () => {
  assert.notEqual(passwordFingerprint("salt:one"), passwordFingerprint("salt:two"));
  assert.equal(passwordFingerprint("salt:one"), passwordFingerprint("salt:one"));
});
