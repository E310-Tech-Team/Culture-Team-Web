import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ADMIN_ACCESS_PASSWORD, api, communityNomination, uniqueIp } from "./helpers.mts";
import type { HttpMethod } from "./helpers.mts";

// Keep these in step with RATE_LIMITS in src/lib/rateLimit.ts.
const LOGIN_LIMIT = 10;
const NOMINATION_LIMIT = 30;
const VOTE_LIMIT = 20;
const CODE_LIMIT = 100;

interface Scenario {
  path: string;
  method: HttpMethod;
  body: unknown;
  limit: number;
  /** Status every request gets while it is still being processed. */
  processedStatus: number;
}

async function expectLimitAfter({ path, method, body, limit, processedStatus }: Scenario): Promise<void> {
  const ip = uniqueIp();
  for (let attempt = 1; attempt <= limit; attempt += 1) {
    const result = await api(path, { method, body, ip });
    assert.equal(result.status, processedStatus, `attempt ${attempt} of ${limit} should still be processed`);
  }

  const limited = await api(path, { method, body, ip });
  assert.equal(limited.status, 429, `attempt ${limit + 1} should be rate limited`);
  assert.equal(limited.body.success, false);
  const retryAfter = Number(limited.headers.get("retry-after"));
  assert.ok(Number.isInteger(retryAfter) && retryAfter > 0, `Retry-After should be a positive integer, got ${limited.headers.get("retry-after")}`);

  const otherClient = await api(path, { method, body, ip: uniqueIp() });
  assert.equal(otherClient.status, processedStatus, "a different client address is not affected");
}

describe("rate limiting", () => {
  it(`processes ${LOGIN_LIMIT} sign-in attempts per client address, then answers 429`, async () => {
    await expectLimitAfter({
      path: "/api/auth/login",
      method: "POST",
      body: { email: "nobody@r4cglobal.org", password: ADMIN_ACCESS_PASSWORD },
      limit: LOGIN_LIMIT,
      processedStatus: 401,
    });
  });

  it(`processes ${NOMINATION_LIMIT} nomination submissions per client address, then answers 429`, async () => {
    await expectLimitAfter({
      path: "/api/nominations",
      method: "POST",
      body: communityNomination({ voterEmail: "flood@r4cglobal.com" }),
      limit: NOMINATION_LIMIT,
      processedStatus: 401,
    });
  });

  it(`processes ${VOTE_LIMIT} vote submissions per client address, then answers 429`, async () => {
    await expectLimitAfter({
      path: "/api/finalists/vote",
      method: "POST",
      body: { email: "flood@r4cglobal.com", votes: [] },
      limit: VOTE_LIMIT,
      processedStatus: 401,
    });
  });

  it(`processes ${CODE_LIMIT} requests for a code, and ${CODE_LIMIT} tries at one, then answers 429`, async () => {
    const shared = { method: "POST", limit: CODE_LIMIT, processedStatus: 400 } as const;
    await expectLimitAfter({ ...shared, path: "/api/finalists/code", body: { email: "flood@r4cglobal.com" } });
    await expectLimitAfter({ ...shared, path: "/api/finalists/code/verify", body: { code: "000000" } });
  });

  it("counts malformed requests against the limit too", async () => {
    const ip = uniqueIp();
    for (let attempt = 1; attempt <= LOGIN_LIMIT; attempt += 1) {
      const result = await api("/api/auth/login", { method: "POST", body: { nonsense: true }, ip });
      assert.equal(result.status, 400);
    }
    const limited = await api("/api/auth/login", { method: "POST", body: { nonsense: true }, ip });
    assert.equal(limited.status, 429);
  });
});
