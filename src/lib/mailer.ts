import nodemailer, { type Transporter } from "nodemailer";

const DEFAULT_PORT = 587;
const IMPLICIT_TLS_PORT = 465;
const LOOPBACK = ["127.0.0.1", "::1", "localhost"];

const globalForMail = globalThis as typeof globalThis & { cultureMailer?: Transporter };

/** One mailer for the app: it keeps a few connections open, so a rush of people does not flood the mail server. */
function getMailer(): Transporter {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass, SMTP_FROM: from } = process.env;
  const port = Number(process.env.SMTP_PORT || DEFAULT_PORT);
  if (!host || !user || !pass || !from || !Number.isInteger(port)) {
    throw new Error("Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM to send mail.");
  }
  globalForMail.cultureMailer ??= nodemailer.createTransport({
    host,
    port,
    pool: true,
    secure: port === IMPLICIT_TLS_PORT,
    // The password and the messages never cross a network unencrypted.
    requireTLS: !LOOPBACK.includes(host),
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  }, { from: { name: "Reach All Hub Awards", address: from } });
  return globalForMail.cultureMailer;
}

/** Sends one message. An address the server refuses for good is not an error: there is nobody there to write to. */
export async function sendMail(message: { to: string; subject: string; text: string; html?: string }): Promise<void> {
  try {
    await getMailer().sendMail({ ...message, headers: { "Auto-Submitted": "auto-generated" } });
  } catch (error) {
    const { rejected, responseCode } = error as { rejected?: string[]; responseCode?: number };
    // A 4xx is the server's "not now", such as a full mailbox, so the caller has to know.
    if (!rejected?.length || !responseCode || responseCode < 500) throw error;
    console.warn(`The mail server refused an address (${responseCode}).`);
  }
}
