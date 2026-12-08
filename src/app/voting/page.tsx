"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Dropdown } from "@/components/Dropdown";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import { COMMUNITY_AWARD_CATEGORIES, CULTURE_QUESTIONS, LEGACY_PILLARS } from "@/lib/types";
import { isCompanyEmail } from "@/lib/companyEmail";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

type AwardTrack = "community" | "legacy";

const NOMINATION_DRAFT_KEY = "culture-awards:nomination-draft:v1";

const EMPTY_LEGACY_RESPONSES: Record<string, string> = {
  goodExample: "",
  integrity: "",
  consistency: "",
  workEthic: "",
  pressureHandling: "",
  ownershipAccountability: "",
  helpingOthers: "",
  respectConsideration: "",
  initiative: "",
  leadershipMoment: "",
  workplaceImpact: "",
  whyChampion: "",
};

type NominationDraft = {
  track: AwardTrack;
  category: string;
  nomineeName: string;
  nomineeDepartment: string;
  voterEmail: string;
  nominatorName: string;
  nominatorDepartment: string;
  legacyResponses: Record<string, string>;
  reason: string;
  cliqueMembers: string;
  selectedPillars: string[];
  isAnonymous: boolean;
  selfNomination: boolean;
  acceptedRules: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNominationDraft(value: unknown): NominationDraft | null {
  if (!isRecord(value)) return null;

  const legacyResponses = isRecord(value.legacyResponses) ? value.legacyResponses : {};
  const stringFields = [
    value.category,
    value.nomineeName,
    value.nomineeDepartment,
    value.voterEmail,
    value.nominatorName,
    value.nominatorDepartment,
    value.reason,
    value.cliqueMembers,
    ...Object.keys(EMPTY_LEGACY_RESPONSES).map((key) => legacyResponses[key]),
  ];

  if (
    !stringFields.every((field) => typeof field === "string") ||
    typeof value.category !== "string" ||
    typeof value.nomineeName !== "string" ||
    typeof value.nomineeDepartment !== "string" ||
    typeof value.voterEmail !== "string" ||
    typeof value.nominatorName !== "string" ||
    typeof value.nominatorDepartment !== "string" ||
    typeof value.reason !== "string" ||
    typeof value.cliqueMembers !== "string" ||
    (value.track !== "community" && value.track !== "legacy") ||
    !COMMUNITY_AWARD_CATEGORIES.some((item) => item === value.category) ||
    typeof value.isAnonymous !== "boolean" ||
    typeof value.selfNomination !== "boolean" ||
    typeof value.acceptedRules !== "boolean" ||
    !Array.isArray(value.selectedPillars) ||
    !value.selectedPillars.every(
      (pillar): pillar is string => typeof pillar === "string" && LEGACY_PILLARS.some((item) => item === pillar),
    )
  ) {
    return null;
  }

  const savedLegacyResponses: Record<string, string> = {};
  for (const key of Object.keys(EMPTY_LEGACY_RESPONSES)) {
    const response = legacyResponses[key];
    if (typeof response !== "string") return null;
    savedLegacyResponses[key] = response;
  }

  return {
    track: value.track,
    category: value.category,
    nomineeName: value.nomineeName,
    nomineeDepartment: value.nomineeDepartment,
    voterEmail: value.voterEmail,
    nominatorName: value.nominatorName,
    nominatorDepartment: value.nominatorDepartment,
    legacyResponses: savedLegacyResponses,
    reason: value.reason,
    cliqueMembers: value.cliqueMembers,
    selectedPillars: value.selectedPillars,
    isAnonymous: value.isAnonymous,
    selfNomination: value.selfNomination,
    acceptedRules: value.acceptedRules,
  };
}

export default function VotingPage() {
  const [track, setTrack] = useState<AwardTrack>("community");
  const [category, setCategory] = useState<string>(COMMUNITY_AWARD_CATEGORIES[0]);
  const [nomineeName, setNomineeName] = useState("");
  const [nomineeDepartment, setNomineeDepartment] = useState("");
  const [voterEmail, setVoterEmail] = useState("");
  const [emailAccessGranted, setEmailAccessGranted] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [draftStorageError, setDraftStorageError] = useState("");
  const [nominatorName, setNominatorName] = useState("");
  const [nominatorDepartment, setNominatorDepartment] = useState("");
  const [legacyResponses, setLegacyResponses] = useState(EMPTY_LEGACY_RESPONSES);
  const [reason, setReason] = useState("");
  const [cliqueMembers, setCliqueMembers] = useState("");
  const [selectedPillars, setSelectedPillars] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selfNomination, setSelfNomination] = useState(false);
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const nominationFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      try {
        const savedDraft = window.sessionStorage.getItem(NOMINATION_DRAFT_KEY);
        if (savedDraft) {
          const draft = readNominationDraft(JSON.parse(savedDraft));
          if (draft) {
            setTrack(draft.track);
            setCategory(draft.category);
            setNomineeName(draft.nomineeName);
            setNomineeDepartment(draft.nomineeDepartment);
            setVoterEmail(draft.voterEmail);
            setEmailAccessGranted(isCompanyEmail(draft.voterEmail));
            setNominatorName(draft.nominatorName);
            setNominatorDepartment(draft.nominatorDepartment);
            setLegacyResponses(draft.legacyResponses);
            setReason(draft.reason);
            setCliqueMembers(draft.cliqueMembers);
            setSelectedPillars(draft.selectedPillars);
            setIsAnonymous(draft.isAnonymous);
            setSelfNomination(draft.selfNomination);
            setAcceptedRules(draft.acceptedRules);
          } else {
            window.sessionStorage.removeItem(NOMINATION_DRAFT_KEY);
          }
        }
      } catch {
        window.setTimeout(() => {
          setDraftStorageError("This browser could not restore your saved draft. Your current entries will still be available until you leave this page.");
        }, 0);
      } finally {
        setDraftReady(true);
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (!draftReady || !emailAccessGranted) return;

    try {
      const draft: NominationDraft = {
        track,
        category,
        nomineeName,
        nomineeDepartment,
        voterEmail,
        nominatorName,
        nominatorDepartment,
        legacyResponses,
        reason,
        cliqueMembers,
        selectedPillars,
        isAnonymous,
        selfNomination,
        acceptedRules,
      };
      window.sessionStorage.setItem(NOMINATION_DRAFT_KEY, JSON.stringify(draft));
      window.setTimeout(() => setDraftStorageError(""), 0);
    } catch {
      window.setTimeout(() => {
        setDraftStorageError("Your draft could not be saved in this browser session. Keep this page open to avoid losing your entries.");
      }, 0);
    }
  }, [
    draftReady,
    emailAccessGranted,
    track,
    category,
    nomineeName,
    nomineeDepartment,
    voterEmail,
    nominatorName,
    nominatorDepartment,
    legacyResponses,
    reason,
    cliqueMembers,
    selectedPillars,
    isAnonymous,
    selfNomination,
    acceptedRules,
  ]);

  useEffect(() => {
    if (!emailAccessGranted) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    nominationFormRef.current?.scrollIntoView({ behavior, block: "start" });
  }, [emailAccessGranted]);

  const switchTrack = (nextTrack: AwardTrack) => {
    setTrack(nextTrack);
    setError("");
    setSuccess(false);
  };

  const togglePillar = (pillar: string) => {
    setSelectedPillars((current) =>
      current.includes(pillar) ? current.filter((item) => item !== pillar) : [...current, pillar]
    );
  };

  const handleStaffEmail = useCallback((email: string) => {
    setVoterEmail(email);
    setEmailAccessGranted(true);
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!nomineeName.trim()) {
      setError("Enter the nominee's full name.");
      return;
    }
    if (track === "community" && !reason.trim()) {
      setError("Share a brief, respectful reason for this nomination.");
      return;
    }
    if (track === "legacy" && CULTURE_QUESTIONS.some((question) =>
      question.id !== "nomineeName" && !legacyResponses[question.id]?.trim(),
    )) {
      setError("Answer each LEGACY Champion question before submitting.");
      return;
    }
    if (!isAnonymous && !nominatorName.trim()) {
      setError("Enter your name or select anonymous submission.");
      return;
    }
    if (track === "community" && category === "Best Friendship Clique" && !cliqueMembers.trim()) {
      setError("Add the group name and all members for the friendship clique.");
      return;
    }
    if (track === "legacy" && selectedPillars.length === 0) {
      setError("Select at least one LEGACY pillar that supports this nomination.");
      return;
    }
    if (selfNomination) {
      setError("Self-nominations are not allowed unless the organisers explicitly permit them.");
      return;
    }
    if (!acceptedRules) {
      setError("Confirm that you have followed the nomination rules.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/nominations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          awardTrack: track,
          awardCategory: track === "community" ? category : "LEGACY Culture Champion",
          nomineeName: nomineeName.trim(),
          nomineeDepartment: nomineeDepartment.trim(),
          nominatorName: isAnonymous ? "" : nominatorName.trim(),
          voterEmail,
          nominatorDepartment: isAnonymous ? "" : nominatorDepartment.trim(),
          isAnonymous,
          selfNomination,
          nominationReason: track === "community" ? reason.trim() : legacyResponses.whyChampion.trim(),
          friendshipCliqueMembers: track === "community" && category === "Best Friendship Clique" ? cliqueMembers.trim() : "",
          selectedLegacyPillars: track === "legacy" ? selectedPillars : [],
          acceptedRules,
          ...legacyResponses,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not submit your nomination.");
      }
      setSuccess(true);
      setNomineeName("");
      setNomineeDepartment("");
      setReason("");
      setLegacyResponses({ ...EMPTY_LEGACY_RESPONSES });
      setCliqueMembers("");
      setSelectedPillars([]);
      setIsAnonymous(false);
      setAcceptedRules(false);
      setSelfNomination(false);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Could not submit your nomination.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar />
      <main className="flex-1 py-8 sm:py-14 md:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <section className="mb-8 text-center">
            <span className="text-xs uppercase tracking-[0.24em] font-bold text-slate-500">End-of-Year Awards</span>
            <h1 className="mt-2 text-3xl sm:text-5xl font-serif font-bold text-[#091420]">Submit an award nomination</h1>
            <p className="mt-3 max-w-2xl mx-auto text-sm sm:text-base text-slate-600">
              Choose the LEGACY Culture Champion or one of the 15 community award categories.
            </p>
          </section>

          {!draftReady ? (
            <p role="status" className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-600 shadow-sm">
              Restoring your nomination draft...
            </p>
          ) : !emailAccessGranted ? (
            <div className="space-y-5">
              {draftStorageError && <p role="alert" className="mx-auto max-w-2xl text-center text-sm text-rose-700">{draftStorageError}</p>}
              <StaffEmailGate onContinue={handleStaffEmail} />
              <div className="max-w-2xl mx-auto flex justify-center">
                <Link
                  href="/finalists"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#091420] shadow-sm transition-colors hover:border-[#091420] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F844] focus-visible:ring-offset-2"
                >
                  Go to finalist voting
                  <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <>
          {draftStorageError && (
            <p role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {draftStorageError}
            </p>
          )}
          {success && (
            <div className="mb-6 p-5 rounded-2xl border border-emerald-200 bg-emerald-50 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-emerald-900">Nomination submitted</h2>
                <p className="mt-1 text-xs text-emerald-800">The response has been recorded and is available in the Culture Team admin portal.</p>
              </div>
            </div>
          )}

          <form ref={nominationFormRef} onSubmit={handleSubmit} className="scroll-mt-24 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="h-1.5 bg-[#D2F844]" />
            <div className="p-5 sm:p-8 md:p-10">
              <div className="mb-6">
                <h2 className="text-xl font-serif font-bold text-[#091420]">Nomination form</h2>
                <p className="mt-1 text-sm text-slate-600">Choose an award track and complete the details below.</p>
              </div>
              <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 mb-8">
                <button type="button" onClick={() => switchTrack("community")} className={`px-4 py-3 rounded-xl text-sm font-bold transition-colors ${track === "community" ? "bg-[#091420] text-white shadow-sm" : "text-slate-600"}`}>
                  Community awards
                </button>
                <button type="button" onClick={() => switchTrack("legacy")} className={`px-4 py-3 rounded-xl text-sm font-bold transition-colors ${track === "legacy" ? "bg-[#091420] text-white shadow-sm" : "text-slate-600"}`}>
                  LEGACY Champion
                </button>
              </div>

              {track === "community" ? (
                <div className="mb-7">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Award category</label>
                  <Dropdown
                    value={category}
                    onChange={setCategory}
                    ariaLabel="Award category"
                    options={COMMUNITY_AWARD_CATEGORIES.map((item) => ({ label: item, value: item }))}
                  />
                </div>
              ) : (
                <div className="mb-7 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">LEGACY pillars supported</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {LEGACY_PILLARS.map((pillar) => (
                      <button key={pillar} type="button" onClick={() => togglePillar(pillar)} className={`px-4 py-3 rounded-xl border text-left text-xs font-semibold transition-colors ${selectedPillars.includes(pillar) ? "bg-[#091420] border-[#091420] text-white" : "bg-white border-slate-200 text-slate-700"}`}>
                        {selectedPillars.includes(pillar) ? "✓ " : ""}{pillar}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {track === "legacy" && (
                <div className="mb-7 p-5 rounded-2xl bg-[#091420] text-white">
                  <p className="text-sm font-bold">LEGACY nominations are manager-only</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Your email must be listed as an active manager in the admin-managed roster. Complete each response with specific examples.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-[#091420] mb-2">Nominee name *</label>
                  <input value={nomineeName} onChange={(event) => setNomineeName(event.target.value)} placeholder="Full name" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#091420] mb-2">Nominee department / unit</label>
                  <input value={nomineeDepartment} onChange={(event) => setNomineeDepartment(event.target.value)} placeholder="Department or unit" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" />
                </div>
              </div>

              {track === "community" && category === "Best Friendship Clique" && (
                <div className="mt-5">
                  <label className="block text-xs font-bold text-[#091420] mb-2">Group name and all members *</label>
                  <input value={cliqueMembers} onChange={(event) => setCliqueMembers(event.target.value)} placeholder="Group name: Member 1, Member 2, Member 3" className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" />
                </div>
              )}

              {track === "community" ? (
                <div className="mt-5">
                  <label className="block text-xs font-bold text-[#091420] mb-2">Why are you making this nomination? *</label>
                  <textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={5} placeholder="Give a specific, respectful reason for the nomination..." className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm resize-y" />
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  <h2 className="text-lg font-serif font-bold text-[#091420]">LEGACY Champion evaluation</h2>
                  {CULTURE_QUESTIONS.filter((question) => question.id !== "nomineeName").map((question) => (
                    <div key={question.id}>
                      <label htmlFor={`legacy-${question.id}`} className="block text-sm font-bold text-[#091420]">{question.title} *</label>
                      {question.hint && <p className="mt-1 text-xs text-slate-500">{question.hint}</p>}
                      <textarea
                        id={`legacy-${question.id}`}
                        required
                        value={legacyResponses[question.id] || ""}
                        onChange={(event) => setLegacyResponses((current) => ({ ...current, [question.id]: event.target.value }))}
                        rows={3}
                        placeholder={question.placeholder}
                        className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-300 text-sm resize-y"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-7 pt-7 border-t border-slate-200">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-sm font-bold text-[#091420]">Submitter information</h2>
                    <p className="text-xs text-slate-500 mt-1">Use anonymous submission if your name should not be recorded.</p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input type="checkbox" checked={isAnonymous} onChange={(event) => setIsAnonymous(event.target.checked)} className="h-4 w-4" />
                    Anonymous
                  </label>
                </div>

                {!isAnonymous && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input value={nominatorName} onChange={(event) => setNominatorName(event.target.value)} placeholder="Your full name *" className="px-4 py-3 rounded-xl border border-slate-300 text-sm" />
                    <input value={nominatorDepartment} onChange={(event) => setNominatorDepartment(event.target.value)} placeholder="Your department" className="px-4 py-3 rounded-xl border border-slate-300 text-sm" />
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-3">
                <label className="flex items-start gap-3 text-xs text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={acceptedRules} onChange={(event) => setAcceptedRules(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>I have based this nomination on genuine appreciation and not mockery, and I followed the applicable category rules.</span>
                </label>
                <label className="flex items-start gap-3 text-xs text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={selfNomination} onChange={(event) => setSelfNomination(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>This is a self-nomination.</span>
                </label>
              </div>

              {error && (
                <div className="mt-5 p-4 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-700">{error}</div>
              )}

              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <Link href="/about" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 text-xs font-bold text-[#091420]">
                  <ShieldCheck className="w-4 h-4" /> Review award rules
                </Link>
                <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#091420] text-white text-sm font-bold disabled:opacity-60">
                  {submitting ? "Submitting..." : "Submit nomination"} <ArrowRight className="w-4 h-4 text-[#D2F844]" />
                </button>
              </div>
            </div>
          </form>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
