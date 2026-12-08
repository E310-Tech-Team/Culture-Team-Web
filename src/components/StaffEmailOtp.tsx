"use client";

import { useEffect, useState } from "react";
import { ArrowRight, MailCheck, ShieldCheck } from "lucide-react";
import type { StaffEmailPurpose } from "@/lib/staffAuth";

type Props = {
  purpose: StaffEmailPurpose;
  onVerified: (email: string) => void | Promise<void>;
};

export function StaffEmailOtp({ purpose, onVerified }: Props) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/staff/otp/session?purpose=${purpose}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || "Unable to check verification.");
        if (active && typeof data.email === "string") {
          setEmail(data.email);
          setVerifiedEmail(data.email);
          setCodeSent(true);
          await onVerified(data.email);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Unable to check verification.");
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [onVerified, purpose]);

  const sendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/staff/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), purpose }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to send a verification code.");
      setEmail(email.trim().toLowerCase());
      setCodeSent(true);
      setCode("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to send a verification code.");
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/staff/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, purpose }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to verify your email.");
      setVerifiedEmail(data.email);
      await onVerified(data.email);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to verify your email.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return <p className="py-5 text-center text-sm text-slate-500">Checking email verification...</p>;
  }

  return (
    <section className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 mt-0.5 text-[#091420] shrink-0" />
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-serif font-bold text-[#091420]">Verify your work email</h2>
          <p className="mt-1 text-sm text-slate-600">We’ll email you a one-time code to confirm it’s yours.</p>
          <form onSubmit={sendCode} className="mt-5">
            <input
              type="email"
              aria-label="R4C work email"
              autoComplete="email"
              required
              disabled={codeSent || loading}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@r4cglobal.org"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm disabled:bg-slate-50"
            />
            {!codeSent && (
              <button type="submit" disabled={loading} className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#091420] text-white text-sm font-bold disabled:opacity-60">
                {loading ? "Sending code..." : "Email me a code"} <ArrowRight className="w-4 h-4 text-[#D2F844]" />
              </button>
            )}
          </form>

          {codeSent && (
            verifiedEmail ? (
              <div className="mt-5">
                <p className="mb-3 inline-flex items-center gap-2 text-sm text-emerald-800">
                  <MailCheck className="w-4 h-4 shrink-0" /> Email verified.
                </p>
                <button type="button" disabled={loading} onClick={() => {
                  setLoading(true);
                  setError("");
                  Promise.resolve(onVerified(verifiedEmail))
                    .catch((requestError: unknown) => setError(requestError instanceof Error ? requestError.message : "Unable to continue."))
                    .finally(() => setLoading(false));
                }} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#091420] text-white text-sm font-bold disabled:opacity-60">
                  {loading ? "Continuing..." : "Continue"} <ArrowRight className="w-4 h-4 text-[#D2F844]" />
                </button>
              </div>
            ) : (
            <form onSubmit={verifyCode} className="mt-5">
              <p className="mb-3 inline-flex items-center gap-2 text-sm text-emerald-800">
                <MailCheck className="w-4 h-4 shrink-0" /> Code sent. It expires in 10 minutes.
              </p>
              <label htmlFor={`otp-${purpose}`} className="sr-only">Six-digit email code</label>
              <input
                id={`otp-${purpose}`}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit code"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm tracking-[0.3em]"
              />
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button type="submit" disabled={loading || code.length !== 6} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#091420] text-white text-sm font-bold disabled:opacity-60">
                  {loading ? "Verifying..." : "Verify email"}
                </button>
                <button type="button" disabled={loading} onClick={() => { setCodeSent(false); setCode(""); setError(""); }} className="px-3 py-2 text-xs font-semibold text-slate-600 underline underline-offset-4">
                  Use a different email
                </button>
              </div>
            </form>
            )
          )}
          {error && <p role="alert" className="mt-3 text-xs text-rose-700">{error}</p>}
        </div>
      </div>
    </section>
  );
}