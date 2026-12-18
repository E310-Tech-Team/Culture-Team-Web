"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminMenu } from "@/components/admin/AdminMenu";
import { AdminSignIn } from "@/components/admin/AdminSignIn";
import { AwardStandings } from "@/components/admin/AwardStandings";
import { NominationRecords } from "@/components/admin/NominationRecords";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { withBasePath } from "@/lib/basePath";
import { peopleNominated } from "@/lib/overview";
import { RequestError, requestJson } from "@/lib/requestJson";
import { tallyByAward } from "@/lib/tally";
import type { NominationSubmission } from "@/lib/types";

export default function AdminNominationsPage() {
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

  const chooseAward = (next: string) => {
    setAward(next);
    setPerson("");
  };

  const tally = tallyByAward(nominations ?? []);
  const people = peopleNominated(nominations ?? []);
  const summary = nominations?.length
    ? `${nominations.length} so far, for ${people} ${people === 1 ? "person" : "people"}.`
    : nominations ? "None yet." : error ? "Not loaded." : "Loading";

  return (
    <>
      <Navbar />
      <main className="wrap py-10 sm:py-16">
        {signedOut ? <AdminSignIn onSignedIn={load} /> : (
          <>
            <AdminMenu />
            <header className="mb-12 flex flex-col gap-6">
              <div>
                <h1 className="wide text-display">Nominations</h1>
                <p className="mt-4 text-lead text-muted">{summary}</p>
              </div>
              {nominations && (
                <div>
                  <a href={withBasePath("/api/nominations/export")} download className="btn btn-small">Download spreadsheet</a>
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
