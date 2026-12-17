import { NextResponse } from "next/server";
import { codeNeeded } from "@/lib/codeNeeded";
import { getPool } from "@/lib/db";
import { getProvenEmail } from "@/lib/voteProof";

/** The awards the person signed in was told about. One they have not been told about yet is not given away here. */
export async function GET() {
  try {
    const email = await getProvenEmail();
    if (!email) return codeNeeded();
    const { rows } = await getPool().query("SELECT award_category FROM nominee_notices WHERE email = $1 ORDER BY told_at, award_category", [email]);
    return NextResponse.json(
      { success: true, awards: rows.map((row) => row.award_category) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Nominee mail read failed:", error);
    return NextResponse.json({ success: false, error: "Unable to open your mail." }, { status: 500 });
  }
}
