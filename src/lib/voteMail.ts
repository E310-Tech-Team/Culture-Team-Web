import nodemailer, { type Transporter } from "nodemailer";
import { CODE_MINUTES } from "@/lib/voteProof";

const DEFAULT_PORT = 587;
const IMPLICIT_TLS_PORT = 465;
const LOOPBACK = ["127.0.0.1", "::1", "localhost"];

const globalForMail = globalThis as typeof globalThis & { cultureMailer?: Transporter };

/** One mailer for the app: it keeps a few connections open, so a rush of voters does not flood the mail server. */
function getMailer(): Transporter {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass, SMTP_FROM: from } = process.env;
  const port = Number(process.env.SMTP_PORT || DEFAULT_PORT);
  if (!host || !user || !pass || !from || !Number.isInteger(port)) {
    throw new Error("Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM to send voting codes.");
  }
  globalForMail.cultureMailer ??= nodemailer.createTransport({
    host,
    port,
    pool: true,
    secure: port === IMPLICIT_TLS_PORT,
    // The password and the codes never cross a network unencrypted.
    requireTLS: !LOOPBACK.includes(host),
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  }, { from: { name: "Reach All Hub Awards", address: from } });
  return globalForMail.cultureMailer;
}

/**
 * Sends a code. A mailbox the server refuses is not an error for the caller: the person is told the
 * same either way, so this cannot be used to find out who works here.
 */
export async function sendVoteCode(email: string, code: string): Promise<void> {
  try {
    await getMailer().sendMail({
      to: email,
      subject: `${code} is your code for the awards`,
      text: [
        `Your code is ${code}`,
        `Enter it on the page where you asked for it. It works for ${CODE_MINUTES} minutes, and only there.`,
        "If you did not ask for a code, ignore this message and do not pass the code on. Nobody can nominate or vote as you without it.",
        "Reach All Hub Awards",
      ].join("\n\n"),
      headers: { "Auto-Submitted": "auto-generated" },
    });
  } catch (error) {
    const { rejected, responseCode } = error as { rejected?: string[]; responseCode?: number };
    // A 4xx is the server's "not now", such as a full mailbox: say so, or the person waits for nothing.
    if (!rejected?.length || !responseCode || responseCode < 500) throw error;
    console.warn(`The mail server refused a voting code's address (${responseCode}).`);
  }
}
