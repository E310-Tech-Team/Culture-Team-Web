"use client";

import { useState } from "react";
import { StaffCodeStep } from "@/components/StaffCodeStep";
import { isCompanyEmail } from "@/lib/companyEmail";
import { requestJson, sendJson } from "@/lib/requestJson";

type Props = {
  /** Called once the person has entered a code sent to the address. */
  onContinue: () => void | Promise<void>;
  /** The address is settled already, so only a code is asked for. */
  knownEmail?: string;
};

export function StaffEmailGate({ onContinue, knownEmail = "" }: Props) {
  const [email, setEmail] = useState(knownEmail);
  const [sentTo, setSentTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!isCompanyEmail(normalizedEmail)) {
      setError("Enter a valid @r4cglobal.org email address.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await requestJson("/api/finalists/code", sendJson("POST", { email: normalizedEmail }));
      setSentTo(normalizedEmail);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Unable to continue.");
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return <StaffCodeStep email={sentTo} onProven={onContinue} onOtherEmail={knownEmail ? undefined : () => setSentTo("")} />;
  }

  return (
    <form onSubmit={sendCode} noValidate className="max-w-xl">
      <label htmlFor="staff-work-email" className="label text-lead">{knownEmail ? "Your work email" : "Enter your work email"}</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="staff-work-email"
          type="email"
          autoComplete="email"
          required
          readOnly={Boolean(knownEmail)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "staff-work-email-error staff-work-email-why" : "staff-work-email-why"}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@r4cglobal.org"
          className="field"
        />
        <button type="submit" disabled={loading} className="btn whitespace-nowrap">{loading ? "Sending" : "Email me a code"}</button>
      </div>
      {error && <p id="staff-work-email-error" role="alert" className="error mt-4">{error}</p>}
      <p id="staff-work-email-why" className="mt-4 text-muted">The code goes to your own inbox, so nobody can use your name for cruise.</p>
    </form>
  );
}
