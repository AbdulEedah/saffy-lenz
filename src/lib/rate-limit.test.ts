import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { checkRateLimit, resetRateLimits } from "./rate-limit.ts";

beforeEach(() => resetRateLimits());

test("allows up to the limit then blocks with a retry hint", () => {
  const t0 = 1_000_000;
  for (let i = 0; i < 3; i++) assert.equal(checkRateLimit("k", 3, 60_000, t0 + i).allowed, true);
  const blocked = checkRateLimit("k", 3, 60_000, t0 + 10);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1 && blocked.retryAfterSeconds <= 60);
});

test("window slides: allowed again after it expires", () => {
  const t0 = 5_000_000;
  for (let i = 0; i < 2; i++) checkRateLimit("k", 2, 1000, t0);
  assert.equal(checkRateLimit("k", 2, 1000, t0 + 500).allowed, false);
  assert.equal(checkRateLimit("k", 2, 1000, t0 + 1001).allowed, true);
});

test("keys are independent", () => {
  checkRateLimit("a", 1, 1000, 1);
  assert.equal(checkRateLimit("a", 1, 1000, 2).allowed, false);
  assert.equal(checkRateLimit("b", 1, 1000, 2).allowed, true);
});
