import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rateLimit";
import {
  hasConfiguredAdminAccessPassword,
  hasConfiguredAdminEmails,
  isAdminEmail,
  isValidEmailAddress,
  verifyAdminAccessPassword,
} from "@/lib/security";

export async function POST(request: Request) {
  const limited = enforceRateLimit("login", request);
  if (limited) return limited;

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: "Enter your admin email and password." }, { status: 400 });
    }

    if (typeof body !== "object" || body === null) {
      return NextResponse.json({ success: false, error: "Enter your admin email and password." }, { status: 400 });
    }

    const requestBody = body as Record<string, unknown>;
    const email = typeof requestBody.email === "string" ? requestBody.email.trim().toLowerCase() : "";
    const password = typeof requestBody.password === "string" ? requestBody.password : "";
    if (!email || !password || password.length > 512) {
      return NextResponse.json({ success: false, error: "Enter your admin email and password." }, { status: 400 });
    }
    if (!isValidEmailAddress(email)) {
      return NextResponse.json({ success: false, error: "Enter a valid email address." }, { status: 400 });
    }
    if (!hasConfiguredAdminEmails() || !hasConfiguredAdminAccessPassword()) {
      return NextResponse.json({ success: false, error: "Admin sign-in is not configured. Contact the site administrator." }, { status: 503 });
    }
    const passwordMatches = verifyAdminAccessPassword(password);
    if (!isAdminEmail(email) || !passwordMatches) {
      return NextResponse.json({ success: false, error: "Email or temporary password is incorrect." }, { status: 401 });
    }

    const { rows } = await getPool().query(
      `INSERT INTO users(email, role, display_name)
       VALUES($1, 'admin', $2)
       ON CONFLICT(email) DO UPDATE SET email = EXCLUDED.email
         WHERE users.role = 'admin' AND users.active = TRUE
       RETURNING id, role`,
      [email, email.split("@")[0]],
    );
    const user = rows[0];
    if (!user || user.role !== "admin") {
      return NextResponse.json({ success: false, error: "Admin access is not available for this account." }, { status: 403 });
    }

    const response = NextResponse.json({ success: true, role: user.role });
    await createSession(user.id, response);
    return response;
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({ success: false, error: "Unable to sign in right now." }, { status: 500 });
  }
}
