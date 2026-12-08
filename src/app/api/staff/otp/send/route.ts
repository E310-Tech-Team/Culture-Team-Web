import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { createEmailOtp, hashEmailOtp, isCompanyEmail } from "@/lib/security";
import type { StaffEmailPurpose } from "@/lib/staffAuth";

const OTP_LIFETIME_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_HOURLY_SENDS = 3;

function isPurpose(value: unknown): value is StaffEmailPurpose {
  return value === "nominations" || value === "finalists";
}

export async function POST(request: Request) {
  let email = "";
  let purpose: StaffEmailPurpose | null = null;
  let codeHash = "";
  try {
    const body = await request.json();
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    purpose = isPurpose(body.purpose) ? body.purpose : null;
    if (!isCompanyEmail(email) || !purpose) {
      return NextResponse.json({ success: false, error: "Enter a valid company email address." }, { status: 400 });
    }

    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPassword = process.env.SMTP_PASSWORD;
    const smtpFrom = process.env.SMTP_FROM;
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    if (!smtpHost || !smtpUser || !smtpPassword || !smtpFrom || !Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65_535) {
      throw new Error("SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, and a valid SMTP_PORT must be configured.");
    }

    const otp = createEmailOtp();
    codeHash = hashEmailOtp(email, purpose, otp);
    await getPool().query(
      `DELETE FROM staff_email_otp_challenges
        WHERE window_started_at <= now() - interval '1 hour'
          AND sent_at <= now() - interval '1 hour'`,
    );
    const { rows } = await getPool().query(
      `INSERT INTO staff_email_otp_challenges(
         email, purpose, code_hash, attempts, send_count, window_started_at, sent_at, expires_at
       ) VALUES ($1, $2, $3, 0, 1, now(), now(), now() + ($4 * interval '1 minute'))
       ON CONFLICT(email, purpose) DO UPDATE SET code_hash = EXCLUDED.code_hash,
         attempts = 0,
         send_count = CASE
           WHEN staff_email_otp_challenges.window_started_at <= now() - interval '1 hour' THEN 1
           ELSE staff_email_otp_challenges.send_count + 1
         END,
         window_started_at = CASE
           WHEN staff_email_otp_challenges.window_started_at <= now() - interval '1 hour' THEN now()
           ELSE staff_email_otp_challenges.window_started_at
         END,
         sent_at = now(), expires_at = EXCLUDED.expires_at
       WHERE staff_email_otp_challenges.sent_at <= now() - ($5 * interval '1 second')
         AND (staff_email_otp_challenges.window_started_at <= now() - interval '1 hour'
           OR staff_email_otp_challenges.send_count < $6)
       RETURNING email`,
      [email, purpose, codeHash, OTP_LIFETIME_MINUTES, RESEND_COOLDOWN_SECONDS, MAX_HOURLY_SENDS],
    );
    if (!rows.length) {
      return NextResponse.json(
        { success: false, error: "Please wait a minute before requesting another code." },
        { status: 429 },
      );
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      requireTLS: process.env.SMTP_REQUIRE_TLS !== "false" && smtpPort !== 465,
      auth: { user: smtpUser, pass: smtpPassword },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    try {
      await transporter.sendMail({
        from: smtpFrom,
        to: email,
        subject: "Your R4C awards verification code",
        text: `Your verification code is ${otp}. It expires in ${OTP_LIFETIME_MINUTES} minutes. If you did not request this, you can ignore this email.`,
        html: `<p>Your R4C awards verification code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${otp}</p><p>It expires in ${OTP_LIFETIME_MINUTES} minutes. If you did not request this, you can ignore this email.</p>`,
      });
    } catch (error) {
      await getPool().query(
        `UPDATE staff_email_otp_challenges SET code_hash = 'failed', attempts = 5, expires_at = now()
          WHERE email = $1 AND purpose = $2 AND code_hash = $3`,
        [email, purpose, codeHash],
      );
      throw error;
    } finally {
      transporter.close();
    }

    return NextResponse.json({ success: true, expiresInMinutes: OTP_LIFETIME_MINUTES });
  } catch (error) {
    console.error("Sending staff email verification code failed:", error);
    return NextResponse.json({ success: false, error: "Unable to send a verification code. Check email service configuration." }, { status: 500 });
  }
}
