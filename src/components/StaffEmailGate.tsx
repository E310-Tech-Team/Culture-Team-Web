"use client";

import { useState } from "react";
import { isCompanyEmail } from "@/lib/companyEmail";

type Props = {
  onContinue: (email: string) => void | Promise<void>;
};

export function StaffEmailGate({ onContinue }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      await onContinue(normalizedEmail);
    } catch (continueError) {
      setError(continueError instanceof Error ? continueError.message : "Unable to continue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={continueWithEmail} noValidate className="max-w-xl">
      <label htmlFor="staff-work-email" className="label text-lead">Enter your work email</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="staff-work-email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "staff-work-email-error" : undefined}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@r4cglobal.org"
          className="field"
        />
        <button type="submit" disabled={loading} className="btn">{loading ? "Checking" : "Continue"}</button>
      </div>
      {error && <p id="staff-work-email-error" role="alert" className="error mt-4">{error}</p>}
    </form>
  );
}
