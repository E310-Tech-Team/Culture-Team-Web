import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { isCalendarDay } from "@/lib/closingDates";
import { getPool } from "@/lib/db";

const isDayOrNone = (value: unknown) => value === null || isCalendarDay(value);

/** Separate from the ballot, so a deadline can be moved while voting is open. */
export async function PUT(request: Request) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const { nominationsCloseOn, votingClosesOn } = await request.json();
    if (!isDayOrNone(nominationsCloseOn) || !isDayOrNone(votingClosesOn)) {
      return NextResponse.json({ success: false, error: "Choose a real date, or leave it empty." }, { status: 400 });
    }
    await getPool().query(
      "UPDATE ballot_settings SET nominations_close_on = $1, voting_closes_on = $2, updated_at = now() WHERE singleton = TRUE",
      [nominationsCloseOn, votingClosesOn],
    );
    return NextResponse.json({ success: true, nominationsCloseOn, votingClosesOn });
  } catch (error) {
    console.error("Closing dates save failed:", error);
    return NextResponse.json({ success: false, error: "Unable to save the dates." }, { status: 500 });
  }
}
