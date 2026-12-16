import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkRateLimit, clientIdentifier, RATE_LIMITS } from "../../src/lib/rateLimitCore.ts";

describe("rate limiter internals", () => {
  it("uses the client address at the configured trusted-proxy offset", () => {
    const request = new Request("http://localhost", {
      headers: { "x-forwarded-for": "192.0.2.10, 198.51.100.20" },
    });
    assert.equal(clientIdentifier(request), "198.51.100.20");
  });

  it("bounds tracked clients and resumes admitting clients after windows expire", () => {
    const now = Date.now();
    for (let index = 0; index < 10_000; index += 1) {
      assert.equal(checkRateLimit("vote", `capacity-test-${index}`, now).allowed, true);
    }

    const atCapacity = checkRateLimit("vote", "capacity-test-overflow", now);
    assert.equal(atCapacity.allowed, false);
    assert.ok(atCapacity.retryAfterSeconds > 0);

    const afterExpiry = checkRateLimit(
      "vote",
      "capacity-test-after-expiry",
      now + RATE_LIMITS.vote.windowMs,
    );
    assert.equal(afterExpiry.allowed, true);
  });
});
