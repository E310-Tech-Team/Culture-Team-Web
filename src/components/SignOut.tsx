"use client";

import { useState } from "react";
import { setDraftAside } from "@/lib/nominationDraft";
import { requestJson, sendJson } from "@/lib/requestJson";

/** People stay signed in on their own device. On a shared one, this hands it over. */
export function SignOut({ label = "Not you? Sign out", onDone }: { label?: string; onDone: () => void }) {
  const [error, setError] = useState("");

  const signOut = async () => {
    setError("");
    try {
      await requestJson("/api/staff/sign-out", sendJson("POST", {}));
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Unable to sign out.");
      return;
    }
    try {
      setDraftAside();
    } catch {
      // Storage is blocked, so nothing was kept on this device.
    }
    onDone();
  };

  return (
    <>
      <button type="button" onClick={() => void signOut()} className="link min-h-11 text-sm">{label}</button>
      {error && <p role="alert" className="error text-sm">{error}</p>}
    </>
  );
}
