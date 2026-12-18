"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Envelope } from "@/components/Envelope";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SignOut } from "@/components/SignOut";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import { posterHref } from "@/lib/awardsContent";
import { RequestError, requestJson } from "@/lib/requestJson";

export default function MailPage() {
  const [awards, setAwards] = useState<string[] | null>(null);
  const [isSignedOut, setIsSignedOut] = useState(false);
  const [error, setError] = useState("");

  const openMail = useCallback(async () => {
    setError("");
    try {
      setAwards((await requestJson("/api/staff/mail")).awards as string[]);
      setIsSignedOut(false);
    } catch (openError) {
      if (openError instanceof RequestError && openError.status === 401) setIsSignedOut(true);
      else setError(openError instanceof Error ? openError.message : "Unable to open your mail.");
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => void openMail(), 0);
    return () => window.clearTimeout(first);
  }, [openMail]);

  return (
    <>
      <Navbar />
      <main tabIndex={-1} className="wrap py-10 outline-none sm:py-16">
        {error ? (
          <>
            <h1 className="wide max-w-[14ch] text-display">We can&apos;t open your mail</h1>
            <p role="alert" className="mt-6 max-w-[52ch] text-lead text-muted">{error}</p>
            <button type="button" onClick={() => void openMail()} className="btn mt-8">Try again</button>
          </>
        ) : isSignedOut ? (
          <>
            <h1 className="wide max-w-[14ch] text-display">Is there mail for you?</h1>
            <p className="mt-6 mb-10 max-w-[52ch] text-lead text-muted">Your letters are only for you, so we check your work email first.</p>
            <StaffEmailGate onContinue={openMail} />
          </>
        ) : !awards ? (
          <p role="status" className="text-lead">Looking for your mail</p>
        ) : (
          <>
            <h1 className="wide max-w-[14ch] text-display">{awards.length ? "You've got mail" : "No mail yet"}</h1>
            <p className="mt-6 max-w-[52ch] text-lead text-muted">
              {awards.length
                ? "Somebody picked you for an award. Break the seal to see which one."
                : "No wahala. When somebody picks you for an award, a letter lands here in the afternoon, and we'll email you too. Until then, begging your colleagues is allowed."}
            </p>
            {awards.length > 0 && (
              <ul className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
                {awards.map((award, index) => (
                  <li key={award}><Envelope award={award} label={awards.length === 1 ? "Open your letter" : `Open letter ${index + 1} of ${awards.length}`} /></li>
                ))}
              </ul>
            )}
            {awards.length > 0 && (
              <p className="mt-14 max-w-[52ch] text-lead">Want it badly? <Link href={posterHref(awards[0])} className="link">Make your campaign poster</Link> and beg with style.</p>
            )}
            <p className={`max-w-[52ch] text-lead ${awards.length ? "mt-6" : "mt-14"}`}>Who would you pick? It takes a few minutes.</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/voting" className="btn">Nominate a colleague</Link>
              <SignOut onDone={() => { setAwards(null); setIsSignedOut(true); }} />
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
