import { NextResponse } from "next/server";
import { forgetProof } from "@/lib/voteProof";

export async function POST() {
  try {
    await forgetProof();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Staff sign-out failed:", error);
    return NextResponse.json({ success: false, error: "Unable to sign out right now." }, { status: 500 });
  }
}
