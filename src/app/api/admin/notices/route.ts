import { after, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { sendDueNotices } from "@/lib/nomineeNotices";
import { readJsonBody } from "@/lib/readJsonBody";

/** Turns the daily message to nominees on or off. */
export async function PUT(request: Request) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const { tellNominees } = await readJsonBody(request);
    if (typeof tellNominees !== "boolean") {
      return NextResponse.json({ success: false, error: "Choose on or off." }, { status: 400 });
    }
    await getPool().query("UPDATE ballot_settings SET tell_nominees = $1, updated_at = now() WHERE singleton = TRUE", [tellNominees]);
    // Turned on late in the day, it starts now instead of at the next check.
    after(() => sendDueNotices().catch((error: unknown) => console.error("Telling nominees failed:", error)));
    return NextResponse.json({ success: true, tellNominees });
  } catch (error) {
    console.error("Nominee notices save failed:", error);
    return NextResponse.json({ success: false, error: "Unable to change this." }, { status: 500 });
  }
}
