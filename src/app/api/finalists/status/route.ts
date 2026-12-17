import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";

export async function GET() {
  try {
    const { rows } = await getPool().query(
      `SELECT is_live AS "isLive", to_char(nominations_close_on, 'YYYY-MM-DD') AS "nominationsCloseOn",
              to_char(voting_closes_on, 'YYYY-MM-DD') AS "votingClosesOn"
         FROM ballot_settings WHERE singleton = TRUE`,
    );
    return NextResponse.json({
      success: true,
      isLive: Boolean(rows[0]?.isLive),
      nominationsCloseOn: rows[0]?.nominationsCloseOn ?? null,
      votingClosesOn: rows[0]?.votingClosesOn ?? null,
    });
  } catch (error) {
    console.error("Finalist ballot status read failed:", error);
    return NextResponse.json({ success: false, error: "Unable to check finalist voting status." }, { status: 500 });
  }
}