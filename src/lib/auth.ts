import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BASE_PATH } from "@/lib/basePath";
import { getPool } from "@/lib/db";
import { createOpaqueToken, hashToken, isAdminEmail } from "@/lib/security";

export const SESSION_COOKIE = "culture_session";
// Under a base path the domain belongs to another app too, which must not receive this cookie.
const SESSION_COOKIE_PATH = BASE_PATH || "/";
const SESSION_DURATION_SECONDS = 60 * 60 * 8;

export interface AuthUser {
  id: string;
  email: string;
  role: "admin";
  displayName: string;
}

export async function createSession(userId: string, response?: NextResponse): Promise<void> {
  const token = createOpaqueToken(48);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  await getPool().query(
    "INSERT INTO auth_sessions(token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
    [hashToken(token), userId, expiresAt],
  );
  const options = {
    httpOnly: true,
    secure: process.env.SESSION_COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: SESSION_COOKIE_PATH,
    expires: expiresAt,
  } as const;
  if (response) {
    response.cookies.set(SESSION_COOKIE, token, options);
  } else {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, options);
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await getPool().query("DELETE FROM auth_sessions WHERE token_hash = $1", [hashToken(token)]);
  }
  cookieStore.delete({ name: SESSION_COOKIE, path: SESSION_COOKIE_PATH });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const { rows } = await getPool().query(
    `SELECT u.id, u.email, u.role, u.display_name AS "displayName"
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > now() AND u.active = TRUE`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}

export async function requireAdmin(): Promise<AuthUser | null> {
  const user = await getCurrentUser();
  return user?.role === "admin" && isAdminEmail(user.email) ? user : null;
}
