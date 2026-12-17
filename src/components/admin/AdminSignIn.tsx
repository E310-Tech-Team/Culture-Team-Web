"use client";

import { useState } from "react";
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
    <form onSubmit={signIn} className="max-w-md rounded-3xl border border-line bg-white p-6 shadow-lg sm:p-9">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-ink font-serif text-2xl font-bold text-brand" aria-hidden="true">R</div>
      <h1 className="wide text-title">Culture Team sign-in</h1>
      <div className="mt-8 space-y-5">
        <div>
          <label htmlFor="admin-email" className="label">Authorized admin email</label>
          <input id="admin-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@r4cglobal.org" className="field" />
        </div>
        <div>
          <label htmlFor="admin-access-password" className="label">Admin password</label>
          <input id="admin-access-password" type="password" autoComplete="current-password" required maxLength={512} value={password} onChange={(event) => setPassword(event.target.value)} className="field" />
        </div>
      </div>
      {error && <p role="alert" className="error mt-5">{error}</p>}
      <button type="submit" disabled={busy} className="btn mt-7">{busy ? "Signing in" : "Sign in"}</button>
    </form>
  );
}
