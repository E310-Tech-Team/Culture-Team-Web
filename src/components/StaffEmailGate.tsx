"use client";

import { useState } from "react";
import { StaffCodeStep } from "@/components/StaffCodeStep";
import { readCompanyEmail, readPersonalEmail, WHICH_EMAIL } from "@/lib/companyEmail";
import { requestJson, sendJson } from "@/lib/requestJson";

type Props = {
  /** Called once the person has entered a code sent to the address. */
  onContinue: () => void | Promise<void>;
  /** The work email of the one person who may continue, when that is settled already. */
  knownEmail?: string;
};

export function StaffEmailGate({ onContinue, knownEmail = "" }: Props) {
  const [email, setEmail] = useState(knownEmail);
  const [sentTo, setSentTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    const address = readCompanyEmail(email) ?? readPersonalEmail(email);
    if (!address) {
      setError(WHICH_EMAIL);
      return;
    }

    setError("");
    setLoading(true);
    try {
      await requestJson("/api/finalists/code", sendJson("POST", { email: address }));
      setSentTo(address);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Unable to continue.");
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return <StaffCodeStep email={sentTo} signsInAs={knownEmail} onProven={onContinue} onOtherEmail={() => setSentTo("")} />;
  }

  return (
    <form onSubmit={sendCode} noValidate className="max-w-xl">
      <label htmlFor="staff-work-email" className="label text-lead">{knownEmail ? "Your email" : "Enter your work email"}</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="staff-work-email"
          type="email"
          autoComplete="email"
          required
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
      <p id="staff-work-email-why" className="mt-4 text-muted">The code goes to your own inbox, so nobody can use your name for cruise. Can&apos;t open your work email? Ask the Culture Team to link your Gmail to your name, then enter it here.</p>
    </form>
  );
}
