import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rateLimit";
import { readJsonBody } from "@/lib/readJsonBody";
import { proveWithCode } from "@/lib/voteProof";

export async function POST(request: Request) {
  const limited = enforceRateLimit("codeCheck", request);
  if (limited) return limited;

  try {
    const body = await readJsonBody(request);
    const code = typeof body.code === "string" ? body.code.replace(/\s/g, "") : "";
    if (!/^[0-9]{6}$/.test(code)) {
      return NextResponse.json({ success: false, error: "Enter the six digits from the email." }, { status: 400 });
    }
    const result = await proveWithCode(code);
    if (result.kind === "turnedOff") {
      return NextResponse.json(
        { success: false, error: "This email has been turned off for the awards. If that's a mistake, tell the Culture Team." },
        { status: 403 },
      );
    }
    if (result.kind === "wrong") {
      return NextResponse.json(
        { success: false, error: "That code didn't work. Check it against the newest email, or send a new code." },
        { status: 400 },
      );
    }
    return NextResponse.json({ success: true, email: result.email });
  } catch (error) {
    console.error("Checking a voting code failed:", error);
    return NextResponse.json({ success: false, error: "Unable to check the code right now." }, { status: 500 });
  }
}
