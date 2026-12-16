import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rateLimit";
import { isAdminEmail } from "@/lib/security";

export async function POST(request: Request) {
  const limited = enforceRateLimit("login", request);
  if (limited) return limited;

  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email) {
      return NextResponse.json({ success: false, error: "Enter an admin email address." }, { status: 400 });
    }
    if (!isAdminEmail(email)) {
      return NextResponse.json({ success: false, error: "Admin access is restricted." }, { status: 403 });
    }

    const { rows } = await getPool().query(
      `INSERT INTO users(email, role, display_name)
       VALUES($1, 'admin', $2)
       ON CONFLICT(email) DO UPDATE SET email = EXCLUDED.email
         WHERE users.role = 'admin' AND users.active = TRUE
       RETURNING id, email, role`,
      [email, email.split("@")[0]],
    );
    const user = rows[0];
    if (!user || user.role !== "admin") {
      return NextResponse.json({ success: false, error: "This admin account is inactive." }, { status: 403 });
    }

    await createSession(user.id);
    return NextResponse.json({ success: true, role: user.role });
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({ success: false, error: "Unable to sign in right now." }, { status: 500 });
  }
}
