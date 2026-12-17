import { getPool } from "@/lib/db";
import { createOpaqueToken, hashToken, isAdminEmail } from "@/lib/security";
import { readToken, SESSION_DURATION_SECONDS, writeToken } from "@/lib/sessionCookie";

export interface AuthUser {
  id: string;
  email: string;
  role: "admin";
  displayName: string;
}

export async function createSession(userId: string): Promise<void> {
  const token = createOpaqueToken(48);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  await getPool().query(
    "INSERT INTO auth_sessions(token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
    [hashToken(token), userId, expiresAt],
  );
  await writeToken("admin", token);
}

export async function destroySession(): Promise<void> {
  const token = await readToken("admin");
  if (token) {
    await getPool().query("DELETE FROM auth_sessions WHERE token_hash = $1", [hashToken(token)]);
  }
  await writeToken("admin", "");
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = await readToken("admin");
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
