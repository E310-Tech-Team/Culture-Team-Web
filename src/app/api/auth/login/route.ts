import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rateLimit";
import { hashPassword, isAdminEmail, verifyPassword } from "@/lib/security";

export async function POST(request: Request) {
  const limited = enforceRateLimit("login", request);
  if (limited) return limited;

  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Email and password are required." }, { status: 400 });
    }

    const pool = getPool();
    if (!isAdminEmail(email)) {
      return NextResponse.json({ success: false, error: "Admin access is restricted." }, { status: 403 });
    }

    const result = await pool.query(
      "SELECT id, email, password_hash, role FROM users WHERE email = $1 AND active = TRUE AND role = 'admin'",
      [email],
    );
    let user = result.rows[0];

    if (!user && process.env.ADMIN_BOOTSTRAP_PASSWORD && password === process.env.ADMIN_BOOTSTRAP_PASSWORD) {
      const { rows } = await pool.query(
        `INSERT INTO users(email, password_hash, role, display_name)
         VALUES($1, $2, 'admin', $3)
         ON CONFLICT(email) DO UPDATE SET email = EXCLUDED.email
           WHERE users.role = 'admin' AND users.active = TRUE
         RETURNING id, email, password_hash, role`,
        [email, await hashPassword(password), email.split("@")[0]],
      );
      user = rows[0];
    }

    if (!user || user.role !== "admin" || !(await verifyPassword(password, user.password_hash))) {
      return NextResponse.json({ success: false, error: "Invalid email or password." }, { status: 401 });
    }

    await createSession(user.id);
    return NextResponse.json({ success: true, role: user.role });
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({ success: false, error: "Unable to sign in right now." }, { status: 500 });
  }
}
