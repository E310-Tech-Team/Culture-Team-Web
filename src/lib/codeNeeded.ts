import { NextResponse } from "next/server";

/** The only 401 a voter gets. The page keeps the ballot, asks for a new code, and sends the same ballot again. */
export function codeNeeded(): NextResponse {
  return NextResponse.json(
    { success: false, codeNeeded: true, error: "Confirm your email with a code to continue." },
    { status: 401 },
  );
}
