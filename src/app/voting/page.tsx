"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import { COMMUNITY_AWARD_CATEGORIES, CULTURE_QUESTIONS, LEGACY_PILLARS } from "@/lib/types";
import { isCompanyEmail } from "@/lib/companyEmail";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";

type AwardTrack = "community" | "legacy";
type CommunityNomination = {
  nomineeName: string;
  nomineeDepartment: string;
  reason: string;
  cliqueMembers: string;
};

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

function createEmptyCommunityNominations(): Record<string, CommunityNomination> {
  return COMMUNITY_AWARD_CATEGORIES.reduce<Record<string, CommunityNomination>>((nominations, category) => {
    nominations[category] = { nomineeName: "", nomineeDepartment: "", reason: "", cliqueMembers: "" };
    return nominations;
  }, {});
}

type NominationDraft = {
  track: AwardTrack;
  currentCategoryIndex: number;
  communityNominations: Record<string, CommunityNomination>;
  nomineeName: string;
  nomineeDepartment: string;
  voterEmail: string;
  nominatorName: string;
  nominatorDepartment: string;
  legacyResponses: Record<string, string>;
  reason: string;
  cliqueMembers: string;
  selectedPillars: string[];
  confirmedNoSelfNominations: boolean;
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
    (value.category !== undefined && typeof value.category !== "string") ||
    typeof value.nomineeName !== "string" ||
    typeof value.nomineeDepartment !== "string" ||
    typeof value.voterEmail !== "string" ||
    typeof value.nominatorName !== "string" ||
    typeof value.nominatorDepartment !== "string" ||
    typeof value.reason !== "string" ||
    typeof value.cliqueMembers !== "string" ||
    (value.track !== "community" && value.track !== "legacy") ||
    typeof value.selfNomination !== "boolean" ||
    typeof value.acceptedRules !== "boolean" ||
    !Array.isArray(value.selectedPillars) ||
    !value.selectedPillars.every(
      (pillar): pillar is string => typeof pillar === "string" && LEGACY_PILLARS.some((item) => item === pillar),
    )
  ) {
    return null;
  }

  const communityNominations = createEmptyCommunityNominations();
  if (isRecord(value.communityNominations)) {
    for (const communityCategory of COMMUNITY_AWARD_CATEGORIES) {
      const nomination = value.communityNominations[communityCategory];
      if (nomination === undefined) continue;
      if (
        !isRecord(nomination) ||
        typeof nomination.nomineeName !== "string" ||
        typeof nomination.nomineeDepartment !== "string" ||
        typeof nomination.reason !== "string" ||
        typeof nomination.cliqueMembers !== "string"
      ) {
        return null;
      }
      communityNominations[communityCategory] = {
        nomineeName: nomination.nomineeName,
        nomineeDepartment: nomination.nomineeDepartment,
        reason: nomination.reason,
        cliqueMembers: nomination.cliqueMembers,
      };
    }
  } else if (
    value.track === "community" &&
    typeof value.category === "string" &&
    COMMUNITY_AWARD_CATEGORIES.some((item) => item === value.category)
  ) {
    communityNominations[value.category] = {
      nomineeName: value.nomineeName,
      nomineeDepartment: value.nomineeDepartment,
      reason: value.reason,
      cliqueMembers: value.cliqueMembers,
    };
  }

  const savedLegacyResponses: Record<string, string> = {};
  for (const key of Object.keys(EMPTY_LEGACY_RESPONSES)) {
    const response = legacyResponses[key];
    if (typeof response !== "string") return null;
    savedLegacyResponses[key] = response;
  }

  return {
    track: value.track,
    currentCategoryIndex: typeof value.currentCategoryIndex === "number" &&
      Number.isInteger(value.currentCategoryIndex) &&
      value.currentCategoryIndex >= 0 &&
      value.currentCategoryIndex < COMMUNITY_AWARD_CATEGORIES.length
      ? value.currentCategoryIndex
      : 0,
    communityNominations,
    nomineeName: value.nomineeName,
    nomineeDepartment: value.nomineeDepartment,
    voterEmail: value.voterEmail,
    nominatorName: value.nominatorName,
    nominatorDepartment: value.nominatorDepartment,
    legacyResponses: savedLegacyResponses,
    reason: value.reason,
    cliqueMembers: value.cliqueMembers,
    selectedPillars: value.selectedPillars,
    confirmedNoSelfNominations: typeof value.confirmedNoSelfNominations === "boolean"
      ? value.confirmedNoSelfNominations
      : value.selfNomination === false,
    selfNomination: value.selfNomination,
    acceptedRules: value.acceptedRules,
  };
}

export default function VotingPage() {
  const [track, setTrack] = useState<AwardTrack>("community");
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [communityNominations, setCommunityNominations] = useState(createEmptyCommunityNominations);
  const [transitionDirection, setTransitionDirection] = useState<"forward" | "backward">("forward");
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
  const [confirmedNoSelfNominations, setConfirmedNoSelfNominations] = useState(false);
  const [selfNomination, setSelfNomination] = useState(false);
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const nominationFormRef = useRef<HTMLFormElement>(null);
  const stepPanelRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const currentCommunityCategory = COMMUNITY_AWARD_CATEGORIES[currentCategoryIndex];
  const currentCommunityNomination = communityNominations[currentCommunityCategory];
  const completedCommunityCategories = COMMUNITY_AWARD_CATEGORIES.filter((communityCategory) => {
    const nomination = communityNominations[communityCategory];
    return nomination.nomineeName.trim() && nomination.reason.trim() &&
      (communityCategory !== "Best Friendship Clique" || nomination.cliqueMembers.trim());
  }).length;

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      try {
        const savedDraft = window.sessionStorage.getItem(NOMINATION_DRAFT_KEY);
        if (savedDraft) {
          const draft = readNominationDraft(JSON.parse(savedDraft));
          if (draft) {
            setTrack(draft.track);
            setCurrentCategoryIndex(draft.currentCategoryIndex);
            setCommunityNominations(draft.communityNominations);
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
            setConfirmedNoSelfNominations(draft.confirmedNoSelfNominations);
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
    if (!draftReady || !emailAccessGranted || success) return;

    try {
      const draft: NominationDraft = {
        track,
        currentCategoryIndex,
        communityNominations,
        nomineeName,
        nomineeDepartment,
        voterEmail,
        nominatorName,
        nominatorDepartment,
        legacyResponses,
        reason,
        cliqueMembers,
        selectedPillars,
        confirmedNoSelfNominations,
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
    currentCategoryIndex,
    communityNominations,
    nomineeName,
    nomineeDepartment,
    voterEmail,
    nominatorName,
    nominatorDepartment,
    legacyResponses,
    reason,
    cliqueMembers,
    selectedPillars,
    confirmedNoSelfNominations,
    selfNomination,
    acceptedRules,
    success,
  ]);

  useEffect(() => {
    if (!emailAccessGranted) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    nominationFormRef.current?.scrollIntoView({ behavior, block: "start" });
  }, [emailAccessGranted]);

  useEffect(() => {
    if (!emailAccessGranted || track !== "community") return;
    const behavior = prefersReducedMotion ? "auto" : "smooth";
    stepPanelRef.current?.scrollIntoView({ behavior, block: "start" });
  }, [currentCategoryIndex, emailAccessGranted, prefersReducedMotion, track]);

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

  const updateCommunityNomination = (field: keyof CommunityNomination, value: string) => {
    setCommunityNominations((current) => ({
      ...current,
      [currentCommunityCategory]: {
        ...current[currentCommunityCategory],
        [field]: value,
      },
    }));
  };

  const validateCommunityNomination = (communityCategory: string, nomination: CommunityNomination) => {
    if (!nomination.nomineeName.trim()) return `Enter a nominee for ${communityCategory}.`;
    if (!nomination.reason.trim()) return `Add a reason for nominating someone in ${communityCategory}.`;
    if (communityCategory === "Best Friendship Clique" && !nomination.cliqueMembers.trim()) {
      return "Add the group name and all members for the Friendship Clique nomination.";
    }
    return "";
  };

  const goToNextCategory = () => {
    const validationError = validateCommunityNomination(currentCommunityCategory, currentCommunityNomination);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setTransitionDirection("forward");
    setCurrentCategoryIndex((index) => Math.min(index + 1, COMMUNITY_AWARD_CATEGORIES.length - 1));
  };

  const goToPreviousCategory = () => {
    setError("");
    setTransitionDirection("backward");
    setCurrentCategoryIndex((index) => Math.max(index - 1, 0));
  };

  const handleCommunitySubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (currentCategoryIndex !== COMMUNITY_AWARD_CATEGORIES.length - 1) {
      setError("Complete each category screen before submitting all nominations.");
      return;
    }

    const invalidIndex = COMMUNITY_AWARD_CATEGORIES.findIndex((communityCategory) =>
      validateCommunityNomination(communityCategory, communityNominations[communityCategory]),
    );
    if (invalidIndex >= 0) {
      setCurrentCategoryIndex(invalidIndex);
      setError(validateCommunityNomination(
        COMMUNITY_AWARD_CATEGORIES[invalidIndex],
        communityNominations[COMMUNITY_AWARD_CATEGORIES[invalidIndex]],
      ));
      return;
    }
    if (!nominatorName.trim()) {
      setError("Enter your full name.");
      return;
    }
    if (!acceptedRules) {
      setError("Confirm that you have followed the nomination rules.");
      return;
    }
    if (!confirmedNoSelfNominations) {
      setError("Confirm that none of these nominations are for yourself.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/nominations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nominations: COMMUNITY_AWARD_CATEGORIES.map((awardCategory) => ({
            awardCategory,
            nomineeName: communityNominations[awardCategory].nomineeName.trim(),
            nomineeDepartment: communityNominations[awardCategory].nomineeDepartment.trim(),
            nominationReason: communityNominations[awardCategory].reason.trim(),
            friendshipCliqueMembers: communityNominations[awardCategory].cliqueMembers.trim(),
          })),
          voterEmail,
          nominatorName: nominatorName.trim(),
          nominatorDepartment: nominatorDepartment.trim(),
          acceptedRules,
          confirmedNoSelfNominations,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not submit your nominations.");
      }
      setSuccess(true);
      window.sessionStorage.removeItem(NOMINATION_DRAFT_KEY);
      setCommunityNominations(createEmptyCommunityNominations());
      setNominatorName("");
      setNominatorDepartment("");
      setAcceptedRules(false);
      setConfirmedNoSelfNominations(false);
      setCurrentCategoryIndex(0);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Could not submit your nominations.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLegacySubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!nomineeName.trim()) {
      setError("Enter the nominee's full name.");
      return;
    }
    if (CULTURE_QUESTIONS.some((question) =>
      question.id !== "nomineeName" && !legacyResponses[question.id]?.trim(),
    )) {
      setError("Answer each LEGACY Champion question before submitting.");
      return;
    }
    if (!nominatorName.trim()) {
      setError("Enter your full name.");
      return;
    }
    if (selectedPillars.length === 0) {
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
          awardTrack: "legacy",
          awardCategory: "LEGACY Culture Champion",
          nomineeName: nomineeName.trim(),
          nomineeDepartment: nomineeDepartment.trim(),
          nominatorName: nominatorName.trim(),
          voterEmail,
          nominatorDepartment: nominatorDepartment.trim(),
          selfNomination,
          nominationReason: legacyResponses.whyChampion.trim(),
          selectedLegacyPillars: selectedPillars,
          acceptedRules,
          ...legacyResponses,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not submit your nomination.");
      }
      setSuccess(true);
      window.sessionStorage.removeItem(NOMINATION_DRAFT_KEY);
      setNomineeName("");
      setNomineeDepartment("");
      setReason("");
      setLegacyResponses({ ...EMPTY_LEGACY_RESPONSES });
      setCliqueMembers("");
      setSelectedPillars([]);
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
                <p className="mt-1 text-xs text-emerald-800">
                  {track === "community"
                    ? "All 15 community nominations have been recorded and are available in the Culture Team admin portal."
                    : "Your LEGACY nomination has been recorded and is available in the Culture Team admin portal."}
                </p>
              </div>
            </div>
          )}

          <form
            ref={nominationFormRef}
            onSubmit={track === "community" ? handleCommunitySubmit : handleLegacySubmit}
            className="scroll-mt-24 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="h-1.5 bg-[#D2F844]" />
            <div className="p-5 sm:p-8 md:p-10">
              <div className="mb-6">
                <h2 className="text-xl font-serif font-bold text-[#091420]">Nomination form</h2>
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
                <>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.section
                      key={currentCategoryIndex}
                      ref={stepPanelRef}
                      aria-label={`Category ${currentCategoryIndex + 1}: ${currentCommunityCategory}`}
                      aria-live="polite"
                      initial={prefersReducedMotion ? { opacity: 1 } : {
                        opacity: 1,
                        x: transitionDirection === "forward" ? 24 : -24,
                      }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? { opacity: 1 } : {
                        opacity: 0.92,
                        x: transitionDirection === "forward" ? -24 : 24,
                      }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: "easeOut" }}
                      className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
                    >
                      <div className="mb-7" role="group" aria-label="Community category progress">
                        <div className="mb-2 flex items-center justify-between gap-3 text-xs sm:text-sm">
                          <span className="font-bold text-[#091420]">Category {currentCategoryIndex + 1} of {COMMUNITY_AWARD_CATEGORIES.length}</span>
                          <span className="shrink-0 text-slate-600">{completedCommunityCategories} completed</span>
                        </div>
                        <div
                          className="flex gap-1.5"
                          role="progressbar"
                          aria-label="Categories completed"
                          aria-valuemin={0}
                          aria-valuemax={COMMUNITY_AWARD_CATEGORIES.length}
                          aria-valuenow={completedCommunityCategories}
                        >
                          {COMMUNITY_AWARD_CATEGORIES.map((communityCategory, index) => {
                            const complete = !validateCommunityNomination(
                              communityCategory,
                              communityNominations[communityCategory],
                            );
                            const active = index === currentCategoryIndex;
                            return (
                              <span
                                key={communityCategory}
                                aria-hidden="true"
                                className={`h-2 flex-1 rounded-full transition-colors duration-300 ${
                                  complete ? "bg-[#D2F844]" : active ? "bg-[#091420]" : "bg-slate-200"
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <div className="mb-6">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#091420] text-xs font-bold text-[#D2F844]">
                            {String(currentCategoryIndex + 1).padStart(2, "0")}
                          </span>
                          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Community award</p>
                        </div>
                        <h3 className="text-xl font-serif font-bold leading-tight text-[#091420] sm:text-2xl">{currentCommunityCategory}</h3>
                      </div>

                      <div className="space-y-5">
                        <div>
                          <label htmlFor={`community-nominee-${currentCategoryIndex}`} className="mb-2 block text-xs font-bold text-[#091420]">
                            Nominee full name *
                          </label>
                          <input
                            id={`community-nominee-${currentCategoryIndex}`}
                            required
                            maxLength={200}
                            autoComplete="off"
                            value={currentCommunityNomination.nomineeName}
                            onChange={(event) => updateCommunityNomination("nomineeName", event.target.value)}
                            placeholder="Enter one colleague's full name"
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                          />
                        </div>

                        <div>
                          <label htmlFor={`community-department-${currentCategoryIndex}`} className="mb-2 block text-xs font-bold text-[#091420]">
                            Nominee department / unit
                          </label>
                          <input
                            id={`community-department-${currentCategoryIndex}`}
                            maxLength={160}
                            autoComplete="off"
                            value={currentCommunityNomination.nomineeDepartment}
                            onChange={(event) => updateCommunityNomination("nomineeDepartment", event.target.value)}
                            placeholder="Department or unit (optional)"
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                          />
                        </div>

                        {currentCommunityCategory === "Best Friendship Clique" && (
                          <div>
                            <label htmlFor={`community-clique-${currentCategoryIndex}`} className="mb-2 block text-xs font-bold text-[#091420]">
                              Group name and all members *
                            </label>
                            <input
                              id={`community-clique-${currentCategoryIndex}`}
                              required
                              maxLength={1000}
                              value={currentCommunityNomination.cliqueMembers}
                              onChange={(event) => updateCommunityNomination("cliqueMembers", event.target.value)}
                              placeholder="Group name: Member 1, Member 2, Member 3"
                              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                            />
                          </div>
                        )}

                        <div>
                          <label htmlFor={`community-reason-${currentCategoryIndex}`} className="mb-2 block text-xs font-bold text-[#091420]">
                            Why are you making this nomination? *
                          </label>
                          <textarea
                            id={`community-reason-${currentCategoryIndex}`}
                            required
                            maxLength={5000}
                            rows={4}
                            value={currentCommunityNomination.reason}
                            onChange={(event) => updateCommunityNomination("reason", event.target.value)}
                            placeholder="Share a specific, respectful example..."
                            className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                          />
                        </div>
                      </div>
                    </motion.section>
                  </AnimatePresence>

                  {currentCategoryIndex === COMMUNITY_AWARD_CATEGORIES.length - 1 && (
                    <section className="mx-auto mt-6 max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
                      <h3 className="text-lg font-serif font-bold text-[#091420]">Submitter information</h3>
                      <p className="mt-1 text-sm text-slate-600">Your name and work email will be recorded with all 15 nominations.</p>
                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <input
                          required
                          maxLength={160}
                          autoComplete="name"
                          value={nominatorName}
                          onChange={(event) => setNominatorName(event.target.value)}
                          placeholder="Your full name *"
                          className="rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                        />
                        <input
                          maxLength={160}
                          autoComplete="organization"
                          value={nominatorDepartment}
                          onChange={(event) => setNominatorDepartment(event.target.value)}
                          placeholder="Your department"
                          className="rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                        />
                      </div>
                      <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
                        <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">
                          <input
                            type="checkbox"
                            required
                            checked={acceptedRules}
                            onChange={(event) => setAcceptedRules(event.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-[#091420]"
                          />
                          <span>I have based these nominations on genuine appreciation, not mockery, and followed the applicable category rules.</span>
                        </label>
                        <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600">
                          <input
                            type="checkbox"
                            required
                            checked={confirmedNoSelfNominations}
                            onChange={(event) => setConfirmedNoSelfNominations(event.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-[#091420]"
                          />
                          <span>I confirm that none of these nominations are for myself.</span>
                        </label>
                      </div>
                    </section>
                  )}

                  {error && <div role="alert" className="mx-auto mt-5 max-w-3xl rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

                  <div className="mx-auto mt-6 flex max-w-3xl items-center justify-between gap-3">
                    {currentCategoryIndex > 0 ? (
                      <button
                        type="button"
                        onClick={goToPreviousCategory}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#091420] transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F844]"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Previous
                      </button>
                    ) : <span />}
                    {currentCategoryIndex < COMMUNITY_AWARD_CATEGORIES.length - 1 ? (
                      <button
                        type="button"
                        onClick={goToNextCategory}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#091420] px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F844]"
                      >
                        Next category
                        <ArrowRight className="h-4 w-4 text-[#D2F844]" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#091420] px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F844]"
                      >
                        {submitting ? "Submitting all nominations..." : "Submit all 15 nominations"}
                        <CheckCircle2 className="h-4 w-4 text-[#D2F844]" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-7 rounded-2xl bg-slate-50 p-5">
                    <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-slate-600">LEGACY pillars supported</label>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {LEGACY_PILLARS.map((pillar) => (
                        <button key={pillar} type="button" onClick={() => togglePillar(pillar)} className={`rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-colors ${selectedPillars.includes(pillar) ? "border-[#091420] bg-[#091420] text-white" : "border-slate-200 bg-white text-slate-700"}`}>
                          {selectedPillars.includes(pillar) ? "✓ " : ""}{pillar}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-7 rounded-2xl bg-[#091420] p-5 text-white">
                    <p className="text-sm font-bold">LEGACY nominations are manager-only</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Your email must be listed as an active manager in the admin-managed roster. Complete each response with specific examples.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#091420]">Nominee name *</label>
                      <input required value={nomineeName} onChange={(event) => setNomineeName(event.target.value)} placeholder="Full name" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-bold text-[#091420]">Nominee department / unit</label>
                      <input value={nomineeDepartment} onChange={(event) => setNomineeDepartment(event.target.value)} placeholder="Department or unit" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
                    </div>
                  </div>

                  <div className="mt-6 space-y-5">
                    <h3 className="text-lg font-serif font-bold text-[#091420]">LEGACY Champion evaluation</h3>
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
                          className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 border-t border-slate-200 pt-7">
                    <h3 className="text-sm font-bold text-[#091420]">Submitter information</h3>
                    <p className="mt-1 text-xs text-slate-500">Your name and work email will be recorded with this nomination.</p>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <input required value={nominatorName} onChange={(event) => setNominatorName(event.target.value)} placeholder="Your full name *" className="rounded-xl border border-slate-300 px-4 py-3 text-sm" />
                      <input value={nominatorDepartment} onChange={(event) => setNominatorDepartment(event.target.value)} placeholder="Your department" className="rounded-xl border border-slate-300 px-4 py-3 text-sm" />
                    </div>
                  </div>

                  <div className="mt-6 space-y-3">
                    <label className="flex cursor-pointer items-start gap-3 text-xs text-slate-600">
                      <input type="checkbox" required checked={acceptedRules} onChange={(event) => setAcceptedRules(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>I have based this nomination on genuine appreciation and not mockery, and I followed the applicable category rules.</span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-3 text-xs text-slate-600">
                      <input type="checkbox" checked={selfNomination} onChange={(event) => setSelfNomination(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>This is a self-nomination.</span>
                    </label>
                  </div>

                  {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

                  <div className="mt-7 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                    <Link href="/about" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-xs font-bold text-[#091420]">
                      <ShieldCheck className="h-4 w-4" /> Review award rules
                    </Link>
                    <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#091420] px-7 py-3.5 text-sm font-bold text-white disabled:opacity-60">
                      {submitting ? "Submitting..." : "Submit LEGACY nomination"} <ArrowRight className="h-4 w-4 text-[#D2F844]" />
                    </button>
                  </div>
                </>
              )}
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
