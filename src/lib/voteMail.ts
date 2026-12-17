import { sendMail } from "@/lib/mailer";
import { CODE_MINUTES } from "@/lib/voteProof";

/**
 * Sends a code. The person is told the same when the mail server refuses the address, so this cannot be used
 * to find out who works here.
 */
export async function sendVoteCode(email: string, code: string): Promise<void> {
  await sendMail({
    to: email,
    subject: `${code} is your code for the awards`,
    text: [
      `Your code is ${code}`,
      `Enter it on the page where you asked for it. It works for ${CODE_MINUTES} minutes, and only there.`,
      "If you did not ask for a code, ignore this message and do not pass the code on. Nobody can nominate or vote as you without it.",
      "Reach All Hub Awards",
    ].join("\n\n"),
  });
}
