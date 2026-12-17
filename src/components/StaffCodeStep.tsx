"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { focusOnArrival } from "@/components/Delivery";
import { isCompanyEmail } from "@/lib/companyEmail";
import { requestJson, sendJson } from "@/lib/requestJson";

type Props = {
  /** Where the code went: a work email, or a personal one that may be linked to somebody. */
  email: string;
  /** The work email it has to sign in, when only one person may continue. */
  signsInAs?: string;
  onProven: () => void | Promise<void>;
  onOtherEmail: () => void;
};

/** The second half of the email step: the code that shows the address is really theirs. */
export function StaffCodeStep({ email, signsInAs, onProven, onOtherEmail }: Props) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"" | "checking" | "sending">("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // A code works once. If what follows fails, trying again must not enter it a second time.
  const proven = useRef(false);
  // Leaving this step removes the focused field. Whatever comes next starts from the top of the page content.
  useLayoutEffect(() => () => focusOnArrival(document.querySelector("main")), []);

  const run = async (kind: "checking" | "sending", work: () => Promise<void>) => {
    setError("");
    setNotice("");
    setBusy(kind);
    try {
      await work();
    } catch (workError) {
      setError(workError instanceof Error ? workError.message : "Unable to continue.");
    } finally {
      setBusy("");
    }
  };

  const enterCode = (event: React.FormEvent) => {
    event.preventDefault();
    void run("checking", async () => {
      if (!proven.current) {
        const signedIn = await requestJson("/api/finalists/code/verify", sendJson("POST", { code }));
        if (signsInAs && signedIn.email !== signsInAs) throw new Error(`That email belongs to someone else. This is for ${signsInAs}, so use an email of theirs.`);
      }
      proven.current = true;
      await onProven();
    });
  };

  const sendAnother = () => run("sending", async () => {
    const data = await requestJson("/api/finalists/code", sendJson("POST", { email }));
    if (data.alreadySent !== true) {
      setCode("");
      proven.current = false;
    }
    setNotice(data.alreadySent === true
      ? "We sent a code less than a minute ago. Give it a moment to arrive."
      : "A new code is on its way. Only the newest one works.");
  });

  return (
    <form onSubmit={enterCode} noValidate className="max-w-xl">
      <label htmlFor="staff-code" className="label text-lead">
        Enter the code we sent to <span className="wrap-anywhere">{email}</span>
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          ref={focusOnArrival}
          id="staff-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "staff-code-error staff-code-help" : "staff-code-help"}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="6 digits"
          className="field text-lead tabular-nums"
        />
        <button type="submit" disabled={busy !== ""} className="btn">{busy === "checking" ? "Checking" : "Continue"}</button>
      </div>
      {error && <p id="staff-code-error" role="alert" className="error mt-4">{error}</p>}
      <p role="status" className="mt-4 font-bold empty:hidden">{notice}</p>
      <p id="staff-code-help" className="mt-4 text-muted">
        The code works for 10 minutes, in this browser only. After that you stay signed in here for 30 days.{" "}
        {isCompanyEmail(email)
          ? "Nothing yet? No wahala: look in your junk folder, and check that the address above is right."
          : "Nothing yet? Look in your junk folder. If it isn't there, ask the Culture Team whether this email is linked to your name."}
      </p>
      <div className="mt-2 flex flex-wrap gap-x-8">
        <button type="button" onClick={sendAnother} disabled={busy !== ""} className="link min-h-11">{busy === "sending" ? "Sending" : "Send a new code"}</button>
        <button type="button" onClick={onOtherEmail} className="link min-h-11">Use a different email</button>
      </div>
    </form>
  );
}
