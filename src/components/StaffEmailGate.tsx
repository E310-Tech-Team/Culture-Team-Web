"use client";

import { useState } from "react";
import { StaffCodeStep } from "@/components/StaffCodeStep";
import { isCompanyEmail } from "@/lib/companyEmail";
import { requestJson, sendJson } from "@/lib/requestJson";

type Props = {
  onContinue: (email: string) => void | Promise<void>;
  /** Continue only once the person has entered a code sent to the address. */
  withCode?: boolean;
  /** The address is settled already, so only a code is asked for. */
  knownEmail?: string;
};

export function StaffEmailGate({ onContinue, withCode = false, knownEmail = "" }: Props) {
  const [email, setEmail] = useState(knownEmail);
  const [sentTo, setSentTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const needsCode = withCode || Boolean(knownEmail);

  const continueWithEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!isCompanyEmail(normalizedEmail)) {
      setError("Enter a valid @r4cglobal.org email address.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      if (needsCode) {
        await requestJson("/api/finalists/code", sendJson("POST", { email: normalizedEmail }));
        setSentTo(normalizedEmail);
      } else {
        await onContinue(normalizedEmail);
      }
    } catch (continueError) {
      setError(continueError instanceof Error ? continueError.message : "Unable to continue.");
    } finally {
      setLoading(false);
    }
  };

  if (sentTo) {
    return <StaffCodeStep email={sentTo} onProven={onContinue} onOtherEmail={knownEmail ? undefined : () => setSentTo("")} />;
  }

  const action = needsCode ? { ready: "Email me a code", busy: "Sending" } : { ready: "Continue", busy: "Checking" };
  return (
    <form onSubmit={continueWithEmail} noValidate className="max-w-xl">
      <label htmlFor="staff-work-email" className="label text-lead">{knownEmail ? "Your work email" : "Enter your work email"}</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="staff-work-email"
          type="email"
          autoComplete="email"
          required
          readOnly={Boolean(knownEmail)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "staff-work-email-error" : undefined}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@r4cglobal.org"
          className="field"
        />
        <button type="submit" disabled={loading} className="btn whitespace-nowrap">{loading ? action.busy : action.ready}</button>
      </div>
      {error && <p id="staff-work-email-error" role="alert" className="error mt-4">{error}</p>}
    </form>
  );
}
