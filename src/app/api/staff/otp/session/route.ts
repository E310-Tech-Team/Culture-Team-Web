import { NextResponse } from "next/server";
import { getVerifiedStaffEmail, type StaffEmailPurpose } from "@/lib/staffAuth";

function isPurpose(value: string | null): value is StaffEmailPurpose {
  return value === "nominations" || value === "finalists";
}

export async function GET(request: Request) {
  try {
    const purpose = new URL(request.url).searchParams.get("purpose");
    if (!isPurpose(purpose)) {
      return NextResponse.json({ success: false, error: "Choose a valid verification purpose." }, { status: 400 });
    }
    const email = await getVerifiedStaffEmail(purpose);
    return NextResponse.json({ success: true, email });
  } catch (error) {
    console.error("Staff email session lookup failed:", error);
    return NextResponse.json({ success: false, error: "Unable to check email verification." }, { status: 500 });
  }
}
