import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BASE_PATH } from "../../src/lib/basePath.ts";
import {
  ADMIN_EMAIL,
  ADMIN_ACCESS_PASSWORD,
  api,
  loginAsAdmin,
  sessionCookie,
} from "./helpers.mts";
import type { LoginEnvelope } from "./helpers.mts";

const cookiePath = (setCookie: string) => /;\s*path=([^;]+)/i.exec(setCookie)?.[1];

interface MeEnvelope {
  success?: boolean;
  user: { email: string; role: string } | null;
}

describe("admin authentication", () => {
  it("answers 401 on every admin endpoint when no session cookie is sent", async () => {
    const protectedEndpoints: Array<["GET" | "PATCH" | "PUT" | "POST", string, unknown?]> = [
      ["GET", "/api/nominations"],
      ["GET", "/api/nominations/export"],
      ["GET", "/api/admin/ballot"],
      ["PUT", "/api/admin/ballot", { categories: [] }],
      ["PATCH", "/api/admin/ballot", { isLive: true }],
      ["PUT", "/api/admin/dates", { nominationsCloseOn: null, votingClosesOn: null }],
      ["GET", "/api/admin/roster"],
      ["POST", "/api/admin/roster", { email: "x@r4cglobal.org", displayName: "X", role: "staff" }],
      ["PATCH", "/api/admin/roster", { email: "x@r4cglobal.org", active: false }],
    ];
    for (const [method, path, body] of protectedEndpoints) {
      const result = await api(path, { method, body });
      assert.equal(result.status, 401, `${method} ${path} should be rejected without a session`);
    }
  });

  it("reports no user on /api/auth/me without a session", async () => {
    const result = await api<MeEnvelope>("/api/auth/me");
    assert.equal(result.status, 200);
    assert.equal(result.body.user, null);
  });

  it("requires an admin email and temporary password (400)", async () => {
    const result = await api("/api/auth/login", { method: "POST", body: {} });
    assert.equal(result.status, 400);
  });

  it("rejects a non-allowlisted email even with the correct password", async () => {
    const result = await api("/api/auth/login", {
      method: "POST",
      body: { email: "intruder@r4cglobal.org", password: ADMIN_ACCESS_PASSWORD },
    });
    assert.equal(result.status, 401);
    assert.equal(result.headers.get("set-cookie"), null);
  });

  it("rejects an incorrect temporary password without creating a session", async () => {
    const login = await api<LoginEnvelope>("/api/auth/login", {
      method: "POST",
      body: { email: ADMIN_EMAIL, password: `${ADMIN_ACCESS_PASSWORD}-incorrect` },
    });
    assert.equal(login.status, 401);
    assert.equal(login.headers.get("set-cookie"), null);
  });

  it("creates an HttpOnly session for an allowlisted email with the correct password", async () => {
    const login = await api<LoginEnvelope>("/api/auth/login", {
      method: "POST",
      body: { email: ADMIN_EMAIL.toUpperCase(), password: ADMIN_ACCESS_PASSWORD },
    });
    assert.equal(login.status, 200, JSON.stringify(login.body));
    assert.equal(login.body.success, true);
    assert.equal(login.body.role, "admin");

    const setCookie = login.headers.get("set-cookie") ?? "";
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);
    assert.equal(cookiePath(setCookie), BASE_PATH || "/");

    const cookie = sessionCookie(login.headers);
    const me = await api<MeEnvelope>("/api/auth/me", { cookie });
    assert.equal(me.status, 200);
    assert.equal(me.body.user?.email, ADMIN_EMAIL);
    assert.equal(me.body.user?.role, "admin");
  });

  it("destroys the session on logout so the cookie no longer grants access", async () => {
    const cookie = await loginAsAdmin();

    const before = await api("/api/nominations", { cookie });
    assert.equal(before.status, 200);

    const logout = await api("/api/auth/logout", { method: "POST", cookie });
    assert.equal(logout.status, 200);
    assert.equal(cookiePath(logout.headers.get("set-cookie") ?? ""), BASE_PATH || "/", "the browser only drops a cookie whose path matches");

    const after = await api("/api/nominations", { cookie });
    assert.equal(after.status, 401);
  });
});
