"use client";

import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { requestJson, sendJson } from "@/lib/requestJson";

export function AdminSignIn({ onSignedIn }: { onSignedIn: () => Promise<void> }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestJson("/api/auth/login", sendJson("POST", { email: email.trim().toLowerCase(), password }));
      await onSignedIn();
    } catch (signInError) {
      setError(signInError instanceof Error ? signInError.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={signIn} className="mx-auto my-12 max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#091420] text-[#D2F844]">
        <LockKeyhole className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="font-serif text-2xl font-bold text-[#091420] sm:text-3xl">Culture Team sign-in</h1>
      <div className="mt-8 space-y-5">
        <div>
          <label htmlFor="admin-email" className="label text-left">Authorized admin email</label>
          <input id="admin-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@r4cglobal.org" className="field" />
        </div>
        <div>
          <label htmlFor="admin-access-password" className="label text-left">Admin password</label>
          <input id="admin-access-password" type="password" autoComplete="current-password" required maxLength={512} value={password} onChange={(event) => setPassword(event.target.value)} className="field" />
        </div>
      </div>
      {error && <p role="alert" className="error mt-5">{error}</p>}
      <button type="submit" disabled={busy} className="btn mt-7 w-full">{busy ? "Signing in" : "Sign in"}</button>
    </form>
  );
}
