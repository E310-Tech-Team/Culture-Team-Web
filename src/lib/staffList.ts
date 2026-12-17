import { getPool } from "@/lib/db";
import type { StaffRow } from "@/lib/staffFile";

/** Everyone on the staff list who has not been turned off. */
export async function readActiveStaff(): Promise<StaffRow[]> {
  const { rows } = await getPool().query(
    "SELECT email, display_name AS name, department FROM staff_roster WHERE active = TRUE ORDER BY display_name, department",
  );
  return rows;
}
