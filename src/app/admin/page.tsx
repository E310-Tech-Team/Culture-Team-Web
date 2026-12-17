"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminSignIn } from "@/components/admin/AdminSignIn";
import { AwardStandings } from "@/components/admin/AwardStandings";
import { NominationRecords } from "@/components/admin/NominationRecords";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { withBasePath } from "@/lib/basePath";
import { RequestError, requestJson } from "@/lib/requestJson";
import { tallyByAward } from "@/lib/tally";
import type { NominationSubmission } from "@/lib/types";

export default function AdminPortalPage() {
  const [signedOut, setSignedOut] = useState(false);
  const [nominations, setNominations] = useState<NominationSubmission[] | null>(null);
  const [error, setError] = useState("");
  const [award, setAward] = useState("");
  const [person, setPerson] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await requestJson("/api/nominations");
      setNominations(data.nominations as NominationSubmission[]);
      setSignedOut(false);
    } catch (loadError) {
      const needsSignIn = loadError instanceof RequestError && loadError.status === 401;
      setSignedOut(needsSignIn);
      if (!needsSignIn) setError(loadError instanceof Error ? loadError.message : "Unable to load nominations.");
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load]);

  const signOut = async () => {
    try {
      await requestJson("/api/auth/logout", { method: "POST" });
      setNominations(null);
      setSignedOut(true);
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Unable to sign out.");
    }
  };

  const chooseAward = (next: string) => {
    setAward(next);
    setPerson("");
  };

  const tally = tallyByAward(nominations ?? []);
  const people = new Set([...tally.values()].flatMap((standings) => standings.map(({ key }) => key))).size;
  const summary = nominations?.length
    ? `${nominations.length} so far, for ${people} ${people === 1 ? "person" : "people"}.`
    : nominations ? "None yet." : error ? "Not loaded." : "Loading";

  return (
    <>
      <Navbar />
      <main className="wrap py-10 sm:py-16">
        {signedOut ? <AdminSignIn onSignedIn={load} /> : (
          <>
            <header className="mb-12 flex flex-col gap-6">
              <div>
                <h1 className="wide text-display">Nominations</h1>
                <p className="mt-4 text-lead text-muted">{summary}</p>
              </div>
              {nominations && (
                <div className="flex flex-wrap items-center gap-3">
                  <a href={withBasePath("/api/nominations/export")} download className="btn btn-small">Download spreadsheet</a>
                  <Link href="/admin/staff" className="btn btn-quiet btn-small">Staff list</Link>
                  <Link href="/admin/ballot" className="btn btn-quiet btn-small">Finalist ballot</Link>
                  <button type="button" onClick={signOut} className="link px-2 py-3">Sign out</button>
                </div>
              )}
            </header>
            {error && (
              <div role="alert" className="mb-10">
                <p className="error">{error}</p>
                <button type="button" onClick={() => void load()} className="btn btn-small mt-4">Try again</button>
              </div>
            )}
            {nominations && (
              <>
                <AwardStandings tally={tally} award={award} person={person} onAward={chooseAward} onPerson={setPerson} />
                <NominationRecords nominations={nominations} award={award} person={person} onAward={chooseAward} onPerson={setPerson} />
              </>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
