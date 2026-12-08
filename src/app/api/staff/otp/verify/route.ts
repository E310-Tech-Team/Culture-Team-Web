import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { createOpaqueToken, hashToken, isCompanyEmail, verifyEmailOtp } from "@/lib/security";
import { staffSessionCookieName, type StaffEmailPurpose } from "@/lib/staffAuth";

const MAX_ATTEMPTS = 5;
const SESSION_HOURS = 4;

function isPurpose(value: unknown): value is StaffEmailPurpose {
  return value === "nominations" || value === "finalists";
}

export async function POST(request: Request) {
  const client = await getPool().connect();
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const purpose = isPurpose(body.purpose) ? body.purpose : null;
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!isCompanyEmail(email) || !purpose || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ success: false, error: "Enter the six-digit code sent to your company email." }, { status: 400 });
    }

    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT code_hash, attempts, expires_at > now() AS "isValid"
         FROM staff_email_otp_challenges
        WHERE email = $1 AND purpose = $2 FOR UPDATE`,
      [email, purpose],
    );
    const challenge = rows[0];
    if (!challenge || !challenge.isValid || challenge.attempts >= MAX_ATTEMPTS) {
      await client.query("ROLLBACK");
      return NextResponse.json({ success: false, error: "That code is invalid or has expired. Request a new code." }, { status: 400 });
    }

    if (!verifyEmailOtp(email, purpose, code, challenge.code_hash)) {
      await client.query(
        "UPDATE staff_email_otp_challenges SET attempts = attempts + 1 WHERE email = $1 AND purpose = $2",
        [email, purpose],
      );
      await client.query("COMMIT");
      return NextResponse.json({ success: false, error: "That code is incorrect. Check it and try again." }, { status: 400 });
    }

    const token = createOpaqueToken(48);
    const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
    await client.query(
      "INSERT INTO staff_email_sessions(token_hash, email, purpose, expires_at) VALUES ($1, $2, $3, $4)",
      [hashToken(token), email, purpose, expiresAt],
    );
    await client.query(
      `UPDATE staff_email_otp_challenges SET code_hash = 'consumed', attempts = $3, expires_at = now()
        WHERE email = $1 AND purpose = $2`,
      [email, purpose, MAX_ATTEMPTS],
    );
    await client.query("COMMIT");

    const response = NextResponse.json({ success: true, email, expiresInHours: SESSION_HOURS });
    response.cookies.set(staffSessionCookieName(purpose), token, {
      httpOnly: true,
      secure: process.env.SESSION_COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });
    return response;
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Verifying staff email code failed:", error);
    return NextResponse.json({ success: false, error: "Unable to verify your email right now." }, { status: 500 });
  } finally {
    client.release();
  }
}
