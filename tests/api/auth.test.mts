import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ADMIN_EMAIL, ADMIN_PASSWORD, api, sessionCookie } from "./helpers.mts";
import type { LoginEnvelope } from "./helpers.mts";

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

  it("requires both email and password (400)", async () => {
    const result = await api("/api/auth/login", { method: "POST", body: { email: ADMIN_EMAIL } });
    assert.equal(result.status, 400);
  });

  it("refuses sign-in for an address outside ADMIN_EMAILS (403)", async () => {
    const result = await api("/api/auth/login", {
      method: "POST",
      body: { email: "intruder@r4cglobal.org", password: ADMIN_PASSWORD },
    });
    assert.equal(result.status, 403);
    assert.equal(result.body.success, false);
  });

  it("refuses the wrong password for an allowlisted address (401)", async () => {
    const result = await api("/api/auth/login", {
      method: "POST",
      body: { email: ADMIN_EMAIL, password: "definitely-not-the-password" },
    });
    assert.equal(result.status, 401);
  });

  it("signs in with the bootstrap password and sets an HttpOnly, SameSite=Lax session cookie", async () => {
    const login = await api<LoginEnvelope>("/api/auth/login", {
      method: "POST",
      body: { email: ADMIN_EMAIL.toUpperCase(), password: ADMIN_PASSWORD },
    });
    assert.equal(login.status, 200, JSON.stringify(login.body));
    assert.equal(login.body.role, "admin");

    const setCookie = login.headers.get("set-cookie") ?? "";
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);

    const cookie = sessionCookie(login.headers);
    const me = await api<MeEnvelope>("/api/auth/me", { cookie });
    assert.equal(me.status, 200);
    assert.equal(me.body.user?.email, ADMIN_EMAIL);
    assert.equal(me.body.user?.role, "admin");
  });

  it("destroys the session on logout so the cookie no longer grants access", async () => {
    const login = await api("/api/auth/login", {
      method: "POST",
      body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    const cookie = sessionCookie(login.headers);

    const before = await api("/api/nominations", { cookie });
    assert.equal(before.status, 200);

    const logout = await api("/api/auth/logout", { method: "POST", cookie });
    assert.equal(logout.status, 200);

    const after = await api("/api/nominations", { cookie });
    assert.equal(after.status, 401);
  });
});
