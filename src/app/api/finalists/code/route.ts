import { setTimeout as wait } from "node:timers/promises";
import { after, NextResponse } from "next/server";
import { WHICH_EMAIL } from "@/lib/companyEmail";
import { enforceRateLimit } from "@/lib/rateLimit";
import { readJsonBody } from "@/lib/readJsonBody";
import { readCompanyEmail, readPersonalEmail } from "@/lib/security";
import { writeToken } from "@/lib/sessionCookie";
import { findWorkEmail } from "@/lib/staffList";
import { sendVoteCode } from "@/lib/voteMail";
import { issueCode, withdrawCode } from "@/lib/voteProof";

// A refused mailbox answers sooner than a real one. Waiting at least this long hides which it was.
const MIN_REPLY_MS = 1_000;

/**
 * Sends a code to a company address, or to a personal one an admin linked to somebody. The reply never says whether
 * the mailbox exists, or whether the address is linked.
 */
export async function POST(request: Request) {
  const limited = enforceRateLimit("code", request);
  if (limited) return limited;

  try {
    const { email } = await readJsonBody(request);
    const company = readCompanyEmail(email);
    const address = company ?? readPersonalEmail(email);
    if (!address) return NextResponse.json({ success: false, error: WHICH_EMAIL }, { status: 400 });

    const workEmail = company ?? await findWorkEmail(address);
    const issued = await issueCode(address, workEmail);
    if (issued.kind === "alreadySent") return NextResponse.json({ success: true, alreadySent: true });
    if (issued.kind === "tooMany") {
      const minutes = Math.ceil(issued.retryAfterSeconds / 60);
      const when = minutes > 60 ? "tomorrow" : `in ${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
      return NextResponse.json(
        { success: false, error: `Too many codes were requested for this address. Use the newest one, or try again ${when}.` },
        { status: 429, headers: { "Retry-After": String(issued.retryAfterSeconds) } },
      );
    }

    // Only a linked address has mail to wait for, or to fail, so a personal one is never told about either.
    if (!company && workEmail) {
      const sending = sendVoteCode(address, issued.code).catch((error: unknown) => console.error("Sending a code to a personal address failed:", error));
      after(() => sending);
    }
    try {
      await Promise.all([company && sendVoteCode(address, issued.code), wait(MIN_REPLY_MS)]);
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
