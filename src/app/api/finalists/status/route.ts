import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";

export async function GET() {
  try {
    const { rows } = await getPool().query(
      "SELECT is_live AS \"isLive\" FROM ballot_settings WHERE singleton = TRUE",
    );
    return NextResponse.json({ success: true, isLive: Boolean(rows[0]?.isLive) });
  } catch (error) {
    console.error("Finalist ballot status read failed:", error);
    return NextResponse.json({ success: false, error: "Unable to check finalist voting status." }, { status: 500 });
  }
}