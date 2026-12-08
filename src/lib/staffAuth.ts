import { cookies } from "next/headers";
import { getPool } from "@/lib/db";
import { hashToken } from "@/lib/security";

export type StaffEmailPurpose = "nominations" | "finalists";

export function staffSessionCookieName(purpose: StaffEmailPurpose): string {
  return purpose === "nominations" ? "staff_nominations_session" : "staff_finalists_session";
}

export async function getVerifiedStaffEmail(purpose: StaffEmailPurpose): Promise<string | null> {
  const token = (await cookies()).get(staffSessionCookieName(purpose))?.value;
  if (!token) return null;

  const { rows } = await getPool().query(
    `SELECT email FROM staff_email_sessions
      WHERE token_hash = $1 AND purpose = $2 AND expires_at > now()`,
    [hashToken(token), purpose],
  );
  return rows[0]?.email ?? null;
}