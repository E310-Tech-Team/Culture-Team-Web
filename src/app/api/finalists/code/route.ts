import { setTimeout as wait } from "node:timers/promises";
import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rateLimit";
import { readJsonBody } from "@/lib/readJsonBody";
import { readCompanyEmail } from "@/lib/security";
import { writeToken } from "@/lib/sessionCookie";
import { sendVoteCode } from "@/lib/voteMail";
import { issueCode, withdrawCode } from "@/lib/voteProof";

// A refused mailbox answers sooner than a real one. Waiting at least this long hides which it was.
const MIN_REPLY_MS = 1_000;

/** Sends a code to a company address. The reply never says whether the mailbox exists. */
export async function POST(request: Request) {
  const limited = enforceRateLimit("code", request);
  if (limited) return limited;

  try {
    const email = readCompanyEmail((await readJsonBody(request)).email);
    if (!email) {
      return NextResponse.json({ success: false, error: "Enter a valid @r4cglobal.org email address." }, { status: 400 });
    }

    const issued = await issueCode(email);
    if (issued.kind === "alreadySent") return NextResponse.json({ success: true, alreadySent: true });
    if (issued.kind === "tooMany") {
      const minutes = Math.ceil(issued.retryAfterSeconds / 60);
      const when = minutes > 60 ? "tomorrow" : `in ${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
      return NextResponse.json(
        { success: false, error: `Too many codes were requested for this address. Use the newest one, or try again ${when}.` },
        { status: 429, headers: { "Retry-After": String(issued.retryAfterSeconds) } },
      );
    }

    try {
      await Promise.all([sendVoteCode(email, issued.code), wait(MIN_REPLY_MS)]);
    } catch (error) {
      console.error("Sending a voting code failed:", error);
      await withdrawCode(issued.token);
      return NextResponse.json(
        { success: false, error: "We can't send codes right now. Try again in a few minutes, or tell the Culture Team." },
        { status: 503 },
      );
    }
    await writeToken("vote", issued.token);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Preparing a voting code failed:", error);
    return NextResponse.json({ success: false, error: "Unable to send a code right now." }, { status: 500 });
  }
}
