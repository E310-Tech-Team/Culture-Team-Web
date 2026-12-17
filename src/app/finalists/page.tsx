"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import { COMMUNITY_AWARD_CATEGORIES, COMMUNITY_AWARD_DESCRIPTIONS } from "@/lib/types";
import { ArrowLeft, CheckCircle2, LockKeyhole, RefreshCw, ShieldCheck } from "lucide-react";
import { withBasePath } from "@/lib/basePath";

type Finalist = {
  id: string;
  displayName: string;
  department: string;
  details: string;
  photoUrl: string;
};

type BallotCategory = {
  id: string;
  title: string;
  description: string;
  finalists: Finalist[];
};

type Ballot = {
  title: string;
  instructions: string;
  categories: BallotCategory[];
};

export default function FinalistsPage() {
  const [email, setEmail] = useState("");
  const [hasAccess, setHasAccess] = useState(false);
  const [isLive, setIsLive] = useState<boolean | null>(null);
  const [ballot, setBallot] = useState<Ballot | null>(null);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const refreshBallotStatus = useCallback(async () => {
    try {
      const response = await fetch(withBasePath("/api/finalists/status"), { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success || typeof data.isLive !== "boolean") {
        throw new Error(data.error || "Unable to check finalist voting status.");
      }
      setIsLive(data.isLive);
      setStatusError("");
      if (!data.isLive) {
        setEmail("");
        setHasAccess(false);
        setBallot(null);
      }
    } catch (requestError) {
      setStatusError(requestError instanceof Error ? requestError.message : "Unable to check finalist voting status.");
    }
  }, []);

  useEffect(() => {
    const initialCheck = window.setTimeout(() => void refreshBallotStatus(), 0);
    const intervalId = window.setInterval(() => void refreshBallotStatus(), 15_000);
    return () => {
      window.clearTimeout(initialCheck);
      window.clearInterval(intervalId);
    };
  }, [refreshBallotStatus]);

  const handleStaffEmail = useCallback(async (staffEmail: string) => {
    setError("");
    setLoading(true);
    try {
      const response = await fetch(withBasePath(`/api/finalists?email=${encodeURIComponent(staffEmail)}`));
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to load finalist voting.");
      if (!data.isLive || !data.ballot) {
        setIsLive(false);
        setEmail("");
        setHasAccess(false);
        setBallot(null);
        return;
      }
      setEmail(staffEmail);
      setIsLive(data.isLive);
      setBallot(data.ballot);
      setHasAccess(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const submitVotes = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!ballot || ballot.categories.some((category) => !choices[category.id])) {
      setError("Choose one finalist in every category before submitting.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await fetch(withBasePath("/api/finalists/vote"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          votes: ballot.categories.map((category) => ({
            categoryId: category.id,
            finalistId: choices[category.id],
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || "Unable to submit your ballot.");
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to submit your ballot.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar />
      <main className="flex-1 py-10 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-8 text-center">
            <span className="text-xs uppercase tracking-[0.24em] font-bold text-slate-500">End-of-Year Awards</span>
            <h1 className="mt-2 text-3xl sm:text-5xl font-serif font-bold text-[#091420]">Finalist voting</h1>
            <p className="mt-3 text-sm text-slate-600">This ballot is available only while the Culture Team has opened finalist voting.</p>
          </header>

          {!hasAccess && isLive !== true ? (
            <section aria-live="polite" className="max-w-xl mx-auto p-8 sm:p-10 rounded-3xl bg-white border border-slate-200 text-center shadow-sm">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                <LockKeyhole className="w-7 h-7 text-slate-500" aria-hidden="true" />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                {statusError ? "Voting status unavailable" : "Voting locked"}
              </p>
              <h2 className="mt-2 text-xl font-serif font-bold text-[#091420]">
                {statusError ? "Unable to confirm finalist voting" : "Finalist voting is closed"}
              </h2>
              <p role={statusError ? "alert" : undefined} className="mt-2 text-sm text-slate-600">
                {statusError || "HR will unlock the ballot when finalist voting opens. Check back then."}
              </p>
              {statusError && (
                <button
                  type="button"
                  onClick={() => void refreshBallotStatus()}
                  className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#091420] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F844] focus-visible:ring-offset-2"
                >
                  <RefreshCw className="h-4 w-4 text-[#D2F844]" aria-hidden="true" />
                  Try again
                </button>
              )}
            </section>
          ) : !hasAccess ? (
            <div>
              <StaffEmailGate onContinue={handleStaffEmail} />
              {error && <p role="alert" className="mt-3 text-center text-xs text-rose-700">{error}</p>}
            </div>
          ) : isLive && ballot ? (
            submitted ? (
              <section className="max-w-xl mx-auto p-8 rounded-3xl border border-emerald-200 bg-emerald-50 text-center">
                <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-700" />
                <h2 className="mt-3 text-xl font-serif font-bold text-emerald-950">Ballot submitted</h2>
                <p className="mt-2 text-sm text-emerald-800">Your finalist choices have been recorded.</p>
              </section>
            ) : (
              <form onSubmit={submitVotes} className="space-y-6">
                <div className="p-6 rounded-3xl bg-[#091420] text-white">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D2F844]">
                    <ShieldCheck className="w-4 h-4" /> Staff finalist ballot
                  </div>
                  <h2 className="mt-3 text-2xl font-serif font-bold">{ballot.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{ballot.instructions}</p>
                </div>

                {ballot.categories.map((category) => {
                  const criteriaCategory = COMMUNITY_AWARD_CATEGORIES.find((awardCategory) => awardCategory === category.title);
                  const criteria = criteriaCategory ? COMMUNITY_AWARD_DESCRIPTIONS[criteriaCategory] : undefined;
                  return (
                    <section key={category.id} className="p-5 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-sm">
                      <h2 className="text-xl font-serif font-bold text-[#091420]">{category.title}</h2>
                      {(criteria || category.description) && (
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">{criteria || category.description}</p>
                      )}
                      {criteria && category.description && category.description !== criteria && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-500">Additional ballot notes: {category.description}</p>
                      )}
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {category.finalists.map((finalist) => {
                          const selected = choices[category.id] === finalist.id;
                          return (
                            <button
                              key={finalist.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setChoices((current) => ({ ...current, [category.id]: finalist.id }))}
                              className={`p-4 rounded-2xl border text-left transition-colors ${selected ? "border-[#091420] bg-[#091420] text-white" : "border-slate-200 bg-slate-50 text-[#091420] hover:border-slate-400"}`}
                            >
                              {finalist.photoUrl && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={withBasePath(finalist.photoUrl)} alt="" className="w-full h-40 object-cover rounded-xl mb-3" />
                              )}
                              <span className="block font-bold">{finalist.displayName}</span>
                              {finalist.department && <span className={`block mt-1 text-xs ${selected ? "text-slate-300" : "text-slate-500"}`}>{finalist.department}</span>}
                              {finalist.details && <span className={`block mt-2 text-xs leading-relaxed ${selected ? "text-slate-300" : "text-slate-600"}`}>{finalist.details}</span>}
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}

                {error && <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</div>}
                <button disabled={loading} className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#091420] text-white text-sm font-bold disabled:opacity-60">
                  {loading ? "Submitting..." : "Submit finalist ballot"}
                </button>
              </form>
            )
          ) : (
            <section className="max-w-xl mx-auto p-8 rounded-3xl bg-white border border-slate-200 text-center shadow-sm">
              <LockKeyhole className="w-7 h-7 mx-auto text-slate-500" />
              <h2 className="mt-3 text-xl font-serif font-bold text-[#091420]">Finalist voting is closed</h2>
              <p className="mt-2 text-sm text-slate-600">The Culture Team has not opened this ballot yet.</p>
            </section>
          )}

          <div className="mt-8 flex justify-center">
            <Link
              href="/voting"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#091420] shadow-sm transition-colors hover:border-[#091420] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F844] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Back to nominations
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
