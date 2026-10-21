import { NextResponse } from "next/server";
import { getAllNominations, saveNomination, getNominationStats } from "@/lib/dataStore";

export async function GET() {
  try {
    const nominations = getAllNominations();
    const stats = getNominationStats();
    return NextResponse.json({
      success: true,
      nominations,
      stats,
    });
  } catch (error) {
    console.error("GET nominations error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch nominations" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.nomineeName || !body.nomineeName.trim()) {
      return NextResponse.json(
        { success: false, error: "Nominee name is required" },
        { status: 400 }
      );
    }

    const saved = saveNomination(body);
    return NextResponse.json({
      success: true,
      nomination: saved,
    });
  } catch (error) {
    console.error("POST nomination error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit nomination" },
      { status: 500 }
    );
  }
}
