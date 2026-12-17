import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { readPersonalEmail } from "@/lib/security";

const UNIQUE_VIOLATION = "23505";

export async function GET() {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const { rows } = await getPool().query(
      `SELECT r.email, r.display_name AS "displayName", r.department, r.role, r.active, r.personal_email AS "personalEmail"
         FROM staff_roster r
        ORDER BY r.display_name`,
    );
    return NextResponse.json({ success: true, staff: rows });
  } catch (error) {
    console.error("Roster read failed:", error);
    return NextResponse.json({ success: false, error: "Unable to load the staff roster." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const client = await getPool().connect();
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
    const department = typeof body.department === "string" ? body.department.trim() : "";
    const role = body.role === "manager" ? "manager" : body.role === "staff" ? "staff" : null;
    if (!/^[^\s@]+@r4cglobal\.org$/i.test(email) || !displayName || !role) {
      return NextResponse.json({ success: false, error: "Provide an @r4cglobal.org email, name, and staff or manager role." }, { status: 400 });
    }

    await client.query(
      `INSERT INTO staff_roster(email, display_name, department, role, active)
       VALUES ($1, $2, $3, $4, TRUE)
       ON CONFLICT(email) DO UPDATE SET display_name = EXCLUDED.display_name,
         department = EXCLUDED.department, role = EXCLUDED.role, active = TRUE`,
      [email, displayName, department, role],
    );
    return NextResponse.json({
      success: true,
      staff: { email, displayName, department, role, active: true },
    }, { status: 200 });
  } catch (error) {
    console.error("Roster invite creation failed:", error);
    return NextResponse.json({ success: false, error: "Unable to update the staff roster." }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function PATCH(request: Request) {
  const client = await getPool().connect();
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email && body.personalEmail !== undefined) return await linkPersonalEmail(email, body.personalEmail);
    const active = typeof body.active === "boolean" ? body.active : null;
    if (!email || active === null) {
      return NextResponse.json({ success: false, error: "Email and active state are required." }, { status: 400 });
    }
    await client.query("BEGIN");
    const result = await client.query("UPDATE staff_roster SET active = $2 WHERE email = $1", [email, active]);
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return NextResponse.json({ success: false, error: "Staff member not found." }, { status: 404 });
    }
    // Signed out, they cannot get back in: a code is refused while the address is turned off.
    if (!active) await client.query("DELETE FROM vote_email_proofs WHERE email = $1", [email]);
    await client.query("COMMIT");
    return NextResponse.json({ success: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Roster update failed:", error);
    return NextResponse.json({ success: false, error: "Unable to update staff access." }, { status: 500 });
  } finally {
    client.release();
  }
}

/** Codes for this person can go here too, or nowhere but work when it is "". Anyone signed in through another address is signed out. */
async function linkPersonalEmail(email: string, value: unknown): Promise<NextResponse> {
  const personalEmail = value === "" ? null : readPersonalEmail(value);
  if (value !== "" && !personalEmail) {
    return NextResponse.json({ success: false, error: "Enter a personal email such as name@gmail.com. Their @r4cglobal.org one works already." }, { status: 400 });
  }
  try {
    // One statement, so an address can't be taken off someone while whoever used it stays signed in as them.
    const { rowCount } = await getPool().query(
      `WITH linked AS (
         UPDATE staff_roster SET personal_email = $2 WHERE email = $1 RETURNING email
       ), signed_out AS (
         DELETE FROM vote_email_proofs USING linked
          WHERE vote_email_proofs.email = linked.email AND sent_to <> linked.email AND sent_to IS DISTINCT FROM $2
       )
       SELECT email FROM linked`,
      [email, personalEmail],
    );
    if (!rowCount) return NextResponse.json({ success: false, error: "Staff member not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    if ((error as { code?: string }).code !== UNIQUE_VIOLATION) throw error;
    return NextResponse.json({ success: false, error: "That personal email is already linked to someone else on the list." }, { status: 409 });
  }
}
