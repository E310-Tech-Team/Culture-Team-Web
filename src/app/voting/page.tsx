"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import {
  COMMUNITY_AWARD_CATEGORIES,
  COMMUNITY_AWARD_DESCRIPTIONS,
  LEGACY_DEPARTMENTS,
  LEGACY_GUIDING_QUESTION,
} from "@/lib/types";
import { isCompanyEmail } from "@/lib/companyEmail";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { withBasePath } from "@/lib/basePath";

type AwardTrack = "community" | "legacy";
type CommunityNomination = {
  nomineeName: string;
  nomineeDepartment: string;
  reason: string;
  cliqueMembers: CliqueMember[];
};
type CliqueMember = {
  name: string;
  department: string;
};
type LegacyNominee = {
  nomineeName: string;
  nomineeDepartment: string;
  response: string;
};

const NOMINATION_DRAFT_KEY = "culture-awards:nomination-draft:v1";

function createEmptyCommunityNominations(): Record<string, CommunityNomination> {
  return COMMUNITY_AWARD_CATEGORIES.reduce<Record<string, CommunityNomination>>((nominations, category) => {
    nominations[category] = {
      nomineeName: "",
      nomineeDepartment: "",
      reason: "",
      cliqueMembers: category === "Best Friendship Clique" ? [{ name: "", department: "" }, { name: "", department: "" }] : [],
    };
    return nominations;
  }, {});
}

function parseLegacyCliqueMembers(value: string): CliqueMember[] {
  const memberList = value.includes(":") ? value.slice(value.indexOf(":") + 1) : value;
  const members = memberList.split(/[,\n;]/).map((name) => name.trim()).filter(Boolean);
  return members.map((name) => ({ name, department: "" }));
}

function readCliqueMembers(value: unknown): CliqueMember[] | null {
  if (typeof value === "string") return parseLegacyCliqueMembers(value);
  if (!Array.isArray(value)) return null;

  const members: CliqueMember[] = [];
  for (const member of value) {
    if (
      !isRecord(member) ||
      typeof member.name !== "string" ||
      typeof member.department !== "string"
    ) {
      return null;
    }
    members.push({ name: member.name, department: member.department });
  }
  return members;
}

function createEmptyLegacyNominees(): LegacyNominee[] {
  return [
    { nomineeName: "", nomineeDepartment: "", response: "" },
    { nomineeName: "", nomineeDepartment: "", response: "" },
  ];
}

type NominationDraft = {
  track: AwardTrack;
  currentCategoryIndex: number;
  communityNominations: Record<string, CommunityNomination>;
  legacyNominees: LegacyNominee[];
  voterEmail: string;
  nominatorName: string;
  nominatorDepartment: string;
  confirmedNoSelfNominations: boolean;
  acceptedRules: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNominationDraft(value: unknown): NominationDraft | null {
  if (!isRecord(value)) return null;

  if (
    (value.track !== "community" && value.track !== "legacy") ||
    (value.voterEmail !== undefined && typeof value.voterEmail !== "string") ||
    (value.nominatorName !== undefined && typeof value.nominatorName !== "string") ||
    (value.nominatorDepartment !== undefined && typeof value.nominatorDepartment !== "string") ||
    (value.category !== undefined && typeof value.category !== "string")
  ) {
    return null;
  }

  const legacyResponses = isRecord(value.legacyResponses) ? value.legacyResponses : {};
  const savedLegacyNominees = Array.isArray(value.legacyNominees)
    ? value.legacyNominees
    : value.track === "legacy" && typeof value.nomineeName === "string"
      ? [{
          nomineeName: value.nomineeName,
          nomineeDepartment: "",
          response: typeof legacyResponses.whyChampion === "string" ? legacyResponses.whyChampion : "",
        }]
      : [];
  const legacyNominees: LegacyNominee[] = [];
  for (const nominee of savedLegacyNominees) {
    if (
      !isRecord(nominee) ||
      typeof nominee.nomineeName !== "string" ||
      (nominee.nomineeDepartment !== undefined && typeof nominee.nomineeDepartment !== "string") ||
      typeof nominee.response !== "string"
    ) {
      return null;
    }
    legacyNominees.push({
      nomineeName: nominee.nomineeName,
      nomineeDepartment: typeof nominee.nomineeDepartment === "string" ? nominee.nomineeDepartment : "",
      response: nominee.response,
    });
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
        typeof nomination.reason !== "string"
      ) {
        return null;
      }
      const cliqueMembers = readCliqueMembers(nomination.cliqueMembers);
      if (!cliqueMembers) return null;
      communityNominations[communityCategory] = {
        nomineeName: nomination.nomineeName,
        nomineeDepartment: nomination.nomineeDepartment,
        reason: nomination.reason,
        cliqueMembers: communityCategory === "Best Friendship Clique" && cliqueMembers.length < 2
          ? [...cliqueMembers, ...createEmptyCommunityNominations()[communityCategory].cliqueMembers].slice(0, 2)
          : cliqueMembers,
      };
    }
  } else if (
    value.track === "community" &&
    typeof value.category === "string" &&
    COMMUNITY_AWARD_CATEGORIES.some((item) => item === value.category)
  ) {
    communityNominations[value.category] = {
      nomineeName: typeof value.nomineeName === "string" ? value.nomineeName : "",
      nomineeDepartment: typeof value.nomineeDepartment === "string" ? value.nomineeDepartment : "",
      reason: typeof value.reason === "string" ? value.reason : "",
      cliqueMembers: readCliqueMembers(value.cliqueMembers) || [],
    };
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
    legacyNominees,
    voterEmail: typeof value.voterEmail === "string" ? value.voterEmail : "",
    nominatorName: typeof value.nominatorName === "string" ? value.nominatorName : "",
    nominatorDepartment: typeof value.nominatorDepartment === "string" ? value.nominatorDepartment : "",
    confirmedNoSelfNominations: typeof value.confirmedNoSelfNominations === "boolean"
      ? value.confirmedNoSelfNominations
      : value.selfNomination === false,
    acceptedRules: value.acceptedRules === true,
  };
}

export default function VotingPage() {
  const [track, setTrack] = useState<AwardTrack>("community");
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [communityNominations, setCommunityNominations] = useState(createEmptyCommunityNominations);
  const [legacyNominees, setLegacyNominees] = useState(createEmptyLegacyNominees);
  const [transitionDirection, setTransitionDirection] = useState<"forward" | "backward">("forward");
  const [voterEmail, setVoterEmail] = useState("");
  const [emailAccessGranted, setEmailAccessGranted] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [draftStorageError, setDraftStorageError] = useState("");
  const [nominatorName, setNominatorName] = useState("");
  const [nominatorDepartment, setNominatorDepartment] = useState("");
  const [confirmedNoSelfNominations, setConfirmedNoSelfNominations] = useState(false);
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
    const hasValidCliqueMembers = communityCategory !== "Best Friendship Clique" ||
      (
        nomination.cliqueMembers.length >= 2 &&
        nomination.cliqueMembers.every((member) => member.name.trim() && member.department.trim()) &&
        new Set(nomination.cliqueMembers.map((member) => member.name.trim().toLowerCase())).size === nomination.cliqueMembers.length
      );
    return nomination.reason.trim() && hasValidCliqueMembers &&
      (communityCategory === "Best Friendship Clique" || nomination.nomineeName.trim());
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
            setLegacyNominees(draft.legacyNominees.length >= 2 ? draft.legacyNominees : [...draft.legacyNominees, ...createEmptyLegacyNominees()].slice(0, 2));
            setVoterEmail(draft.voterEmail);
            setEmailAccessGranted(isCompanyEmail(draft.voterEmail));
            setNominatorName(draft.nominatorName);
            setNominatorDepartment(draft.nominatorDepartment);
            setConfirmedNoSelfNominations(draft.confirmedNoSelfNominations);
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
        legacyNominees,
        voterEmail,
        nominatorName,
        nominatorDepartment,
        confirmedNoSelfNominations,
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
    legacyNominees,
    voterEmail,
    nominatorName,
    nominatorDepartment,
    confirmedNoSelfNominations,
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

  const handleStaffEmail = useCallback((email: string) => {
    setVoterEmail(email);
    setEmailAccessGranted(true);
  }, []);

  const updateCommunityNomination = (
    field: "nomineeName" | "nomineeDepartment" | "reason",
    value: string,
  ) => {
    setCommunityNominations((current) => ({
      ...current,
      [currentCommunityCategory]: {
        ...current[currentCommunityCategory],
        [field]: value,
      },
    }));
  };

  const updateCliqueMember = (index: number, field: keyof CliqueMember, value: string) => {
    setCommunityNominations((current) => ({
      ...current,
      [currentCommunityCategory]: {
        ...current[currentCommunityCategory],
        cliqueMembers: current[currentCommunityCategory].cliqueMembers.map((member, memberIndex) =>
          memberIndex === index ? { ...member, [field]: value } : member,
        ),
      },
    }));
  };

  const addCliqueMember = () => {
    setCommunityNominations((current) => ({
      ...current,
      [currentCommunityCategory]: {
        ...current[currentCommunityCategory],
        cliqueMembers: [...current[currentCommunityCategory].cliqueMembers, { name: "", department: "" }],
      },
    }));
  };

  const removeCliqueMember = (index: number) => {
    setCommunityNominations((current) => ({
      ...current,
      [currentCommunityCategory]: {
        ...current[currentCommunityCategory],
        cliqueMembers: current[currentCommunityCategory].cliqueMembers.length > 2
          ? current[currentCommunityCategory].cliqueMembers.filter((_, memberIndex) => memberIndex !== index)
          : current[currentCommunityCategory].cliqueMembers,
      },
    }));
  };

  const updateLegacyNominee = (index: number, field: keyof LegacyNominee, value: string) => {
    setLegacyNominees((current) => current.map((nominee, nomineeIndex) =>
      nomineeIndex === index ? { ...nominee, [field]: value } : nominee,
    ));
  };

  const addLegacyNominee = () => {
    setLegacyNominees((current) => [...current, { nomineeName: "", nomineeDepartment: "", response: "" }]);
  };

  const removeLegacyNominee = (index: number) => {
    setLegacyNominees((current) => current.length > 2
      ? current.filter((_, nomineeIndex) => nomineeIndex !== index)
      : current,
    );
  };

  const validateCommunityNomination = (communityCategory: string, nomination: CommunityNomination) => {
    if (communityCategory === "Best Friendship Clique") {
      if (nomination.cliqueMembers.length < 2) {
        return "Add at least two people to the Friendship Clique nomination.";
      }
      if (nomination.cliqueMembers.some((member) => !member.name.trim() || !member.department.trim())) {
        return "Enter each clique member's full name and department.";
      }
      if (new Set(nomination.cliqueMembers.map((member) => member.name.trim().toLowerCase())).size !== nomination.cliqueMembers.length) {
        return "Each Friendship Clique member must be a different person.";
      }
    } else if (communityCategory === "Best Catchphrase of the Year") {
      if (!nomination.reason.trim()) return "Enter the exact catchphrase.";
      if (!nomination.nomineeName.trim()) return "Enter the name of the colleague who says this catchphrase.";
      if (!nomination.nomineeDepartment.trim()) return "Enter the catchphrase speaker's department.";
    } else if (!nomination.nomineeName.trim()) {
      return `Enter a nominee for ${communityCategory}.`;
    }
    if (communityCategory !== "Best Catchphrase of the Year" && !nomination.reason.trim()) {
      return `Add a reason for nominating someone in ${communityCategory}.`;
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
      const response = await fetch(withBasePath("/api/nominations"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nominations: COMMUNITY_AWARD_CATEGORIES.map((awardCategory) => ({
            awardCategory,
            nomineeName: awardCategory === "Best Friendship Clique"
              ? communityNominations[awardCategory].cliqueMembers.map((member) => member.name.trim()).join(", ")
              : communityNominations[awardCategory].nomineeName.trim(),
            nomineeDepartment: awardCategory === "Best Friendship Clique"
              ? communityNominations[awardCategory].cliqueMembers.map((member) => member.department.trim()).join(", ")
              : communityNominations[awardCategory].nomineeDepartment.trim(),
            nominationReason: communityNominations[awardCategory].reason.trim(),
            friendshipCliqueMembers: awardCategory === "Best Friendship Clique"
              ? communityNominations[awardCategory].cliqueMembers.map((member) => ({
                  name: member.name.trim(),
                  department: member.department.trim(),
                }))
              : [],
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

    if (legacyNominees.length < 2) {
      setError("Submit at least two LEGACY nominees.");
      return;
    }
    const incompleteNominee = legacyNominees.findIndex((nominee) =>
      !nominee.nomineeName.trim() ||
      !nominee.nomineeDepartment ||
      !LEGACY_DEPARTMENTS.some((department) => department === nominee.nomineeDepartment) ||
      !nominee.response.trim(),
    );
    if (incompleteNominee >= 0) {
      setError(`Complete the nominee name, select a valid department, and add a detailed response for nominee ${incompleteNominee + 1}.`);
      return;
    }
    const nomineeDepartmentPairs = new Set<string>();
    for (const nominee of legacyNominees) {
      const key = `${nominee.nomineeName.trim().replace(/\s+/g, " ").toLowerCase()}:${nominee.nomineeDepartment}`;
      if (nomineeDepartmentPairs.has(key)) {
        setError(`${nominee.nomineeName.trim()} is listed more than once for ${nominee.nomineeDepartment}.`);
        return;
      }
      nomineeDepartmentPairs.add(key);
    }
    if (!acceptedRules) {
      setError("Confirm that you have followed the nomination rules.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(withBasePath("/api/nominations"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          awardTrack: "legacy",
          awardCategory: "LEGACY Culture Champion",
          voterEmail,
          acceptedRules,
          nominations: legacyNominees.map((nominee) => ({
            nomineeName: nominee.nomineeName.trim(),
            nomineeDepartment: nominee.nomineeDepartment,
            response: nominee.response.trim(),
          })),
        }),
      });
      const data = await response.json();
      if (response.status === 403) {
        throw new Error(
          "LEGACY nominations are only for active managers and management members with manager access on the roster. Select Community awards to make a staff-voted nomination, or contact the Culture Team if you believe this is an error.",
        );
      }
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Could not submit your nomination.");
      }
      setSuccess(true);
      window.sessionStorage.removeItem(NOMINATION_DRAFT_KEY);
      setLegacyNominees(createEmptyLegacyNominees());
      setAcceptedRules(false);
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
                    ? `All ${COMMUNITY_AWARD_CATEGORIES.length} community nominations have been recorded and are available in the Culture Team admin portal.`
                    : "Your LEGACY nominees have been recorded and are available in the Culture Team admin portal."}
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
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {COMMUNITY_AWARD_DESCRIPTIONS[currentCommunityCategory]}
                        </p>
                      </div>

                      <div className="space-y-5">
                        {currentCommunityCategory === "Best Friendship Clique" ? (
                          <div className="space-y-4">
                            <p className="text-sm leading-relaxed text-slate-600">
                              Add each person in the clique with their department. A group name is not required.
                            </p>
                            {currentCommunityNomination.cliqueMembers.map((member, index) => (
                              <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                  <h4 className="text-sm font-bold text-[#091420]">Clique member {index + 1}</h4>
                                  {currentCommunityNomination.cliqueMembers.length > 2 && (
                                    <button
                                      type="button"
                                      onClick={() => removeCliqueMember(index)}
                                      className="text-xs font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-rose-700"
                                    >
                                      Remove
                                    </button>
                                  )}
                                </div>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                  <div>
                                    <label htmlFor={`clique-member-name-${currentCategoryIndex}-${index}`} className="mb-2 block text-xs font-bold text-[#091420]">
                                      Full name *
                                    </label>
                                    <input
                                      id={`clique-member-name-${currentCategoryIndex}-${index}`}
                                      required
                                      maxLength={200}
                                      autoComplete="off"
                                      value={member.name}
                                      onChange={(event) => updateCliqueMember(index, "name", event.target.value)}
                                      placeholder="Member full name"
                                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                                    />
                                  </div>
                                  <div>
                                    <label htmlFor={`clique-member-department-${currentCategoryIndex}-${index}`} className="mb-2 block text-xs font-bold text-[#091420]">
                                      Department / unit *
                                    </label>
                                    <input
                                      id={`clique-member-department-${currentCategoryIndex}-${index}`}
                                      required
                                      maxLength={160}
                                      autoComplete="organization"
                                      value={member.department}
                                      onChange={(event) => updateCliqueMember(index, "department", event.target.value)}
                                      placeholder="Member department"
                                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={addCliqueMember}
                              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-semibold text-[#091420] transition hover:border-[#091420] hover:bg-slate-50"
                            >
                              Add another clique member
                            </button>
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
                                className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                              />
                            </div>
                          </div>
                        ) : currentCommunityCategory === "Best Catchphrase of the Year" ? (
                          <>
                            <div>
                              <label htmlFor={`community-reason-${currentCategoryIndex}`} className="mb-2 block text-xs font-bold text-[#091420]">
                                What is the catchphrase? *
                              </label>
                              <textarea
                                id={`community-reason-${currentCategoryIndex}`}
                                required
                                maxLength={5000}
                                rows={2}
                                value={currentCommunityNomination.reason}
                                onChange={(event) => updateCommunityNomination("reason", event.target.value)}
                                placeholder="For example: “We rise by lifting others”"
                                className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                              />
                            </div>
                            <div>
                              <label htmlFor={`community-nominee-${currentCategoryIndex}`} className="mb-2 block text-xs font-bold text-[#091420]">
                                Who says this catchphrase? *
                              </label>
                              <input
                                id={`community-nominee-${currentCategoryIndex}`}
                                required
                                maxLength={200}
                                autoComplete="off"
                                value={currentCommunityNomination.nomineeName}
                                onChange={(event) => updateCommunityNomination("nomineeName", event.target.value)}
                                placeholder="Colleague's full name"
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                              />
                            </div>
                            <div>
                              <label htmlFor={`community-department-${currentCategoryIndex}`} className="mb-2 block text-xs font-bold text-[#091420]">
                                Department / unit *
                              </label>
                              <input
                                id={`community-department-${currentCategoryIndex}`}
                                required
                                maxLength={160}
                                autoComplete="organization"
                                value={currentCommunityNomination.nomineeDepartment}
                                onChange={(event) => updateCommunityNomination("nomineeDepartment", event.target.value)}
                                placeholder="Speaker's department"
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                              />
                            </div>
                          </>
                        ) : (
                          <>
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
                          </>
                        )}
                      </div>
                    </motion.section>
                  </AnimatePresence>

                  {currentCategoryIndex === COMMUNITY_AWARD_CATEGORIES.length - 1 && (
                    <section className="mx-auto mt-6 max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
                      <h3 className="text-lg font-serif font-bold text-[#091420]">Submitter information</h3>
                      <p className="mt-1 text-sm text-slate-600">Your name and work email will be recorded with all {COMMUNITY_AWARD_CATEGORIES.length} nominations.</p>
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
                        {submitting ? "Submitting all nominations..." : `Submit all ${COMMUNITY_AWARD_CATEGORIES.length} nominations`}
                        <CheckCircle2 className="h-4 w-4 text-[#D2F844]" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <section className="mb-7 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">For Managers &amp; Management</p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      This form is limited to active managers and management members with manager access on the roster. If you are not a manager, choose Community awards to make a staff-voted nomination.
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      Submit at least two nominee entries, selecting the department each response represents. Add another entry to nominate across departments; the same nominee can be listed for different departments. Your name, department, and work email are recorded from the active manager roster.
                    </p>
                    <blockquote className="mt-4 border-l-4 border-[#D2F844] pl-4 text-base font-semibold leading-relaxed text-[#091420]">
                      “{LEGACY_GUIDING_QUESTION}”
                    </blockquote>
                    <p className="mt-4 border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-600">
                      Management evaluates each nominee across the complete LEGACY framework. No single pillar is selected for a nomination.
                    </p>
                  </section>

                  <div className="space-y-5">
                    {legacyNominees.map((nominee, index) => (
                      <section key={index} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                        <div className="mb-5 flex items-center justify-between gap-3">
                          <h3 className="text-lg font-serif font-bold text-[#091420]">Nominee {index + 1}</h3>
                          {legacyNominees.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removeLegacyNominee(index)}
                              className="text-xs font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4 hover:text-rose-700"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <div>
                          <label htmlFor={`legacy-nominee-name-${index}`} className="mb-2 block text-xs font-bold text-[#091420]">Full name *</label>
                          <input
                            id={`legacy-nominee-name-${index}`}
                            required
                            maxLength={200}
                            value={nominee.nomineeName}
                            onChange={(event) => updateLegacyNominee(index, "nomineeName", event.target.value)}
                            placeholder="Nominee full name"
                            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                          />
                        </div>
                        <div className="mt-4">
                          <label htmlFor={`legacy-nominee-department-${index}`} className="mb-2 block text-xs font-bold text-[#091420]">Department *</label>
                          <select
                            id={`legacy-nominee-department-${index}`}
                            required
                            value={nominee.nomineeDepartment}
                            onChange={(event) => updateLegacyNominee(index, "nomineeDepartment", event.target.value)}
                            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                          >
                            <option value="">Select a department</option>
                            {LEGACY_DEPARTMENTS.map((department) => (
                              <option key={department} value={department}>{department}</option>
                            ))}
                          </select>
                        </div>
                        <div className="mt-4">
                          <label htmlFor={`legacy-nominee-response-${index}`} className="mb-2 block text-xs font-bold text-[#091420]">Detailed response *</label>
                          <p className="mb-2 text-xs leading-relaxed text-slate-500">
                            Describe specific examples of this nominee&apos;s punctuality, work rate, independent leadership, and growth over time.
                          </p>
                          <textarea
                            id={`legacy-nominee-response-${index}`}
                            required
                            maxLength={5000}
                            rows={4}
                            value={nominee.response}
                            onChange={(event) => updateLegacyNominee(index, "response", event.target.value)}
                            placeholder="Give a detailed, evidence-based response..."
                            className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#D2F844]/60"
                          />
                        </div>
                      </section>
                    ))}
                    <button
                      type="button"
                      onClick={addLegacyNominee}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-semibold text-[#091420] transition hover:border-[#091420] hover:bg-slate-50"
                    >
                      Add another nominee
                    </button>
                  </div>

                  <label className="mt-6 flex cursor-pointer items-start gap-3 text-xs text-slate-600">
                    <input type="checkbox" required checked={acceptedRules} onChange={(event) => setAcceptedRules(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>I have based these nominations on genuine appreciation and not mockery, and followed the nomination rules.</span>
                  </label>

                  {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

                  <div className="mt-7 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                    <Link href="/about" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-xs font-bold text-[#091420]">
                      <ShieldCheck className="h-4 w-4" /> Review award rules
                    </Link>
                    <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#091420] px-7 py-3.5 text-sm font-bold text-white disabled:opacity-60">
                      {submitting ? "Submitting..." : "Submit LEGACY nominees"} <ArrowRight className="h-4 w-4 text-[#D2F844]" />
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
