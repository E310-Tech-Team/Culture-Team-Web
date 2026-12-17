import { getPool } from "@/lib/db";
import type { StaffRow } from "@/lib/staffFile";

/** The work email of the person an admin linked this personal address to, or "" when it is nobody's. */
export async function findWorkEmail(personalEmail: string): Promise<string> {
  const { rows } = await getPool().query("SELECT email FROM staff_roster WHERE personal_email = $1", [personalEmail]);
  return rows[0]?.email ?? "";
}

/** Everyone on the staff list who has not been turned off. */
export async function readActiveStaff(): Promise<StaffRow[]> {
  const { rows } = await getPool().query(
    "SELECT email, display_name AS name, department FROM staff_roster WHERE active = TRUE ORDER BY display_name, department",
  );
  return rows;
}
