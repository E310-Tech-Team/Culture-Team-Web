"use client";

import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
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
    <section className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm">
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 mt-0.5 text-[#091420] shrink-0" />
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-serif font-bold text-[#091420]">Enter your work email</h2>
          <form onSubmit={continueWithEmail} className="mt-5">
            <label htmlFor="staff-work-email" className="sr-only">R4C work email</label>
            <input
              id="staff-work-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@r4cglobal.org"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm"
            />
            <button type="submit" disabled={loading} className="mt-4 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#091420] text-white text-sm font-bold disabled:opacity-60">
              {loading ? "Continuing..." : "Continue"} <ArrowRight className="w-4 h-4 text-[#D2F844]" />
            </button>
          </form>
          {error && <p role="alert" className="mt-3 text-xs text-rose-700">{error}</p>}
        </div>
      </div>
    </section>
  );
}
