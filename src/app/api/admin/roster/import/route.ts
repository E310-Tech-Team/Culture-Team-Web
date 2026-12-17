import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { readJsonBody } from "@/lib/readJsonBody";
import { readCompanyEmail } from "@/lib/security";
import type { StaffRow } from "@/lib/staffFile";

const MOST_PEOPLE = 2000;
const LONGEST_NAME = 200;
const LONGEST_DEPARTMENT = 160;

function readPerson(value: unknown): StaffRow | null {
  const { name, email, department } = (value ?? {}) as Record<string, unknown>;
  const address = readCompanyEmail(email);
  if (!address || typeof name !== "string" || typeof department !== "string") return null;
  const person = { email: address, name: name.trim().replace(/\s+/g, " "), department: department.trim() };
  return person.name && person.name.length <= LONGEST_NAME && person.department.length <= LONGEST_DEPARTMENT ? person : null;
}

/** Adds and corrects people from HR's staff file. It never changes who is a manager, or who was turned off. */
export async function POST(request: Request) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const { people: sent } = await readJsonBody(request);
    const people = Array.isArray(sent) && sent.length <= MOST_PEOPLE ? sent.map(readPerson).filter((person) => person !== null) : [];
    if (!Array.isArray(sent) || !people.length || new Set(people.map(({ email }) => email)).size !== sent.length) {
      return NextResponse.json(
        { success: false, error: "Nothing was saved. Every person needs a name and an @r4cglobal.org email of their own." },
        { status: 400 },
      );
    }
    const { rows } = await getPool().query(
      `INSERT INTO staff_roster(email, display_name, department, role)
       SELECT email, name, department, 'staff' FROM unnest($1::text[], $2::text[], $3::text[]) AS file(email, name, department)
       ON CONFLICT(email) DO UPDATE SET display_name = EXCLUDED.display_name, department = EXCLUDED.department
       RETURNING (xmax = 0) AS added, active`,
      [people.map(({ email }) => email), people.map(({ name }) => name), people.map(({ department }) => department)],
    );
    const added = rows.filter((row) => row.added).length;
    return NextResponse.json({ success: true, added, updated: rows.length - added, turnedOff: rows.filter((row) => !row.active).length });
  } catch (error) {
    console.error("Staff list upload failed:", error);
    return NextResponse.json({ success: false, error: "Unable to save the staff list." }, { status: 500 });
  }
}
