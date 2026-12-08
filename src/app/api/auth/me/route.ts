import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireAdmin();
    if (!user) return NextResponse.json({ success: true, user: null });
    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Session lookup failed:", error);
    return NextResponse.json({ success: false, error: "Unable to check sign-in status." }, { status: 500 });
  }
}
