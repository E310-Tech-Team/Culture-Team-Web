import { NextResponse } from "next/server";

/** The only 401 staff get. The page keeps what they wrote, asks for a new code, and sends the same thing again. */
export function codeNeeded(): NextResponse {
  return NextResponse.json(
    { success: false, codeNeeded: true, error: "Confirm your email with a code to continue." },
    { status: 401 },
  );
}
