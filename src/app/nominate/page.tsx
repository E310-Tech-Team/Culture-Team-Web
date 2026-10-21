"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CULTURE_QUESTIONS } from "@/lib/types";
import {
  Award,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Save,
  HelpCircle,
  Sparkles,
  User,
  ShieldCheck,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

const SECTIONS = [
  {
    index: 0,
    title: "1. The Nominee",
    description: "Identify the colleague who stands out as a culture leader",
    questionNumbers: [1, 2],
  },
  {
    index: 1,
    title: "2. Values in Action",
    description: "Integrity, consistency, and work ethic in day-to-day office life",
    questionNumbers: [3, 4, 5],
  },
  {
    index: 2,
    title: "3. Resilience & Elevating Others",
    description: "Handling pressure, taking ownership, and lifting colleagues up",
    questionNumbers: [6, 7, 8, 9],
  },
  {
    index: 3,
    title: "4. Leadership & Final Verdict",
    description: "Initiative, specific leadership moments, and overall endorsement",
    questionNumbers: [10, 11, 12, 13],
  },
];

const STORAGE_KEY = "reach_all_hub_nomination_draft_v1";

export default function NominatePage() {
  const [currentSection, setCurrentSection] = useState(0);
  const [formData, setFormData] = useState<Record<string, string>>({
    nomineeName: "",
    nomineeDepartment: "",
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
    isAnonymous: "false",
    nominatorName: "",
    nominatorEmail: "",
    nominatorDepartment: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedNominee, setSubmittedNominee] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  // Restore draft from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setFormData((prev) => ({ ...prev, ...parsed }));
        setLastSaved("Draft restored from browser storage");
      }
    } catch (e) {
      console.warn("Could not load draft:", e);
    }
  }, []);

  // Autosave to localStorage
  const handleChange = (field: string, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        setLastSaved("Autosaved just now");
      } catch (e) {
        console.warn("Could not autosave draft:", e);
      }
      return updated;
    });
  };

  const handleClearDraft = () => {
    if (confirm("Are you sure you want to clear your current answers and start fresh?")) {
      localStorage.removeItem(STORAGE_KEY);
      setFormData({
        nomineeName: "",
        nomineeDepartment: "",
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
        isAnonymous: "false",
        nominatorName: "",
        nominatorEmail: "",
        nominatorDepartment: "",
      });
      setCurrentSection(0);
      setLastSaved(null);
    }
  };

  // Calculate completed questions
  const coreQuestionsKeys = CULTURE_QUESTIONS.map((q) => q.id);
  const answeredCount = coreQuestionsKeys.filter(
    (k) => formData[k] && formData[k].trim().length > 0
  ).length;
  const progressPercent = Math.round((answeredCount / CULTURE_QUESTIONS.length) * 100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.nomineeName.trim()) {
      setErrorMessage("Please enter the name of the colleague you are nominating.");
      setCurrentSection(0);
      return;
    }

    if (answeredCount < 3) {
      setErrorMessage("Please provide thoughtful answers to at least a few questions before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        isAnonymous: formData.isAnonymous === "true",
      };

      const res = await fetch("/api/nominations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setSubmittedNominee(formData.nomineeName);
        setIsSubmitted(true);
        localStorage.removeItem(STORAGE_KEY);

        // Fire celebratory confetti!
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#6B1426", "#851C32", "#DFB743", "#FAF7F2", "#380811"],
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setErrorMessage(data.error || "Failed to submit nomination. Please try again.");
      }
    } catch (err) {
      console.error("Submission failed:", err);
      setErrorMessage("Network connection error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentQuestions = CULTURE_QUESTIONS.filter((q) =>
    SECTIONS[currentSection].questionNumbers.includes(q.number)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Navbar />

      <main className="flex-1 py-10 md:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Backlink */}
          <div className="mb-6 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#851C32] hover:text-[#4E0B18] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Overview
            </Link>

            {lastSaved && !isSubmitted && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#7A6D71] flex items-center gap-1">
                  <Save className="w-3 h-3 text-[#6B1426]" />
                  {lastSaved}
                </span>
                <button
                  type="button"
                  onClick={handleClearDraft}
                  className="text-xs text-[#9E4A5B] hover:text-[#6B1426] underline cursor-pointer"
                >
                  Reset Form
                </button>
              </div>
            )}
          </div>

          {/* Submission Success State */}
          {isSubmitted ? (
            <div className="bg-white rounded-3xl border border-[#E8DFD8] p-8 md:p-14 text-center shadow-md animate-fadeIn">
              <div className="w-20 h-20 rounded-full bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-6">
                <Sparkles className="w-10 h-10" />
              </div>

              <span className="inline-block px-3.5 py-1 rounded-full bg-[#6B1426]/10 text-[#6B1426] text-xs font-bold uppercase tracking-widest mb-3">
                Nomination Confirmed
              </span>

              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719] mb-4">
                Thank you for recognizing {submittedNominee}!
              </h2>

              <p className="text-[#5A4E51] text-base max-w-lg mx-auto mb-8 leading-relaxed">
                Your thoughtful citation has been recorded for the Culture Team.
                Once nominations conclude, the most frequently nominated leaders
                will move forward to the organization-wide vote.
              </p>

              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E8DFD8] max-w-md mx-auto mb-8 text-xs text-[#7A6D71] flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#6B1426]" />
                Your responses are safely stored and ready for culture team collation.
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setSubmittedNominee("");
                    setCurrentSection(0);
                    setFormData({
                      nomineeName: "",
                      nomineeDepartment: "",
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
                      isAnonymous: "false",
                      nominatorName: "",
                      nominatorEmail: "",
                      nominatorDepartment: "",
                    });
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-semibold text-sm transition-all shadow-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  Nominate Another Colleague
                </button>

                <Link
                  href="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F3ECE2] text-[#1E1719] border border-[#E8DFD8] font-semibold text-sm transition-colors"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#E8DFD8] shadow-sm overflow-hidden">
              {/* Form Header Banner */}
              <div className="bg-gradient-to-r from-[#6B1426] to-[#4E0B18] text-white px-6 py-8 sm:px-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 text-white text-[11px] font-bold tracking-wider uppercase mb-2">
                      <Award className="w-3.5 h-3.5 text-[#DFB743]" />
                      Official Nomination
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                      Culture Champion: Lead by Example
                    </h1>
                    <p className="text-white/80 text-xs sm:text-sm mt-1">
                      Reach All Hub Limited &middot; Culture Team 2026
                    </p>
                  </div>

                  {/* Progress Counter Pill */}
                  <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3 border border-white/20 text-center min-w-[130px]">
                    <div className="text-xs uppercase tracking-wider text-white/70 font-semibold">
                      Completed
                    </div>
                    <div className="text-2xl font-serif font-bold text-white">
                      {answeredCount} <span className="text-sm font-sans font-normal text-white/70">/ {CULTURE_QUESTIONS.length}</span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-6">
                  <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#DFB743] to-[#F5D77F] transition-all duration-300 rounded-full"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-white/70 mt-2 font-medium">
                    <span>Section {currentSection + 1} of {SECTIONS.length}: {SECTIONS[currentSection].title}</span>
                    <span>{progressPercent}% Complete</span>
                  </div>
                </div>
              </div>

              {/* Section Tabs Navigator */}
              <div className="border-b border-[#E8DFD8] bg-[#FDFAF6] px-4 sm:px-8 py-3 flex overflow-x-auto gap-2 no-scrollbar">
                {SECTIONS.map((sec, idx) => {
                  const isCurrent = idx === currentSection;
                  const isPassed = idx < currentSection;

                  return (
                    <button
                      key={sec.index}
                      type="button"
                      onClick={() => setCurrentSection(idx)}
                      className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-[#6B1426] text-white shadow-2xs"
                          : isPassed
                          ? "bg-[#F6E6E9] text-[#6B1426] hover:bg-[#F3ECE2]"
                          : "text-[#7A6D71] hover:bg-[#F3ECE2]"
                      }`}
                    >
                      <span>{sec.title}</span>
                      {isPassed && <CheckCircle2 className="w-3.5 h-3.5 text-[#6B1426]" />}
                    </button>
                  );
                })}
              </div>

              {/* Form Content Area */}
              <form onSubmit={handleSubmit} className="p-6 sm:p-10">
                {errorMessage && (
                  <div className="mb-8 p-4 rounded-xl bg-[#FDF2F4] border border-[#6B1426]/30 text-[#851C32] text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Notice</p>
                      <p>{errorMessage}</p>
                    </div>
                  </div>
                )}

                {/* Section Header Description */}
                <div className="mb-8 pb-4 border-b border-[#E8DFD8]">
                  <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
                    Part {currentSection + 1}
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#1E1719] mt-1">
                    {SECTIONS[currentSection].title}
                  </h2>
                  <p className="text-sm text-[#5A4E51] mt-1">
                    {SECTIONS[currentSection].description}
                  </p>
                </div>

                {/* Additional Nominee Department Field on Section 1 */}
                {currentSection === 0 && (
                  <div className="mb-8 p-5 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#6B1426] mb-1.5">
                      Nominee&apos;s Department / Unit (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.nomineeDepartment}
                      onChange={(e) => handleChange("nomineeDepartment", e.target.value)}
                      placeholder="e.g. Operations, Creative Media, Logistics, Finance..."
                      className="w-full px-4 py-3 rounded-xl border border-[#D5C9C0] bg-white text-[#1E1719] placeholder-[#9E9094] text-sm focus:outline-none focus:ring-2 focus:ring-[#6B1426] focus:border-transparent transition-all"
                    />
                    <p className="text-[11px] text-[#7A6D71] mt-1.5">
                      Helps the Culture Team easily locate and verify team members.
                    </p>
                  </div>
                )}

                {/* Current Section Questions */}
                <div className="space-y-8">
                  {currentQuestions.map((q) => {
                    const value = formData[q.id] || "";
                    const isName = q.id === "nomineeName";

                    return (
                      <div
                        key={q.id}
                        className="group p-5 sm:p-6 rounded-2xl border border-[#E8DFD8] bg-[#FDFAF6]/60 hover:bg-white hover:border-[#6B1426]/30 transition-all focus-within:bg-white focus-within:border-[#6B1426] focus-within:shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-[#6B1426] text-white text-xs font-bold flex items-center justify-center shrink-0">
                              {q.number}
                            </span>
                            <span className="text-xs font-semibold text-[#851C32] uppercase tracking-wider">
                              {q.pillar}
                            </span>
                          </div>

                          {value.trim().length > 0 && (
                            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Answered
                            </span>
                          )}
                        </div>

                        <label
                          htmlFor={`q-${q.id}`}
                          className="block text-base font-semibold text-[#1E1719] mb-1.5 leading-snug"
                        >
                          {q.title}
                          {isName && <span className="text-[#6B1426] ml-1">*</span>}
                        </label>

                        {q.hint && (
                          <p className="text-xs text-[#7A6D71] mb-3 flex items-center gap-1.5">
                            <HelpCircle className="w-3.5 h-3.5 text-[#851C32]/70 shrink-0" />
                            {q.hint}
                          </p>
                        )}

                        {isName ? (
                          <input
                            id={`q-${q.id}`}
                            type="text"
                            required
                            value={value}
                            onChange={(e) => handleChange(q.id, e.target.value)}
                            placeholder={q.placeholder}
                            className="w-full px-4 py-3 rounded-xl border border-[#D5C9C0] bg-white text-[#1E1719] placeholder-[#9E9094] text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#6B1426] focus:border-transparent transition-all"
                          />
                        ) : (
                          <div className="relative">
                            <textarea
                              id={`q-${q.id}`}
                              rows={3}
                              value={value}
                              onChange={(e) => handleChange(q.id, e.target.value)}
                              placeholder={q.placeholder}
                              className="w-full px-4 py-3 rounded-xl border border-[#D5C9C0] bg-white text-[#1E1719] placeholder-[#9E9094] text-sm focus:outline-none focus:ring-2 focus:ring-[#6B1426] focus:border-transparent transition-all leading-relaxed"
                            />
                            <div className="mt-1 text-right text-[11px] text-[#9E9094]">
                              {value.trim().length} characters
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Nominator Information (on the last section) */}
                {currentSection === SECTIONS.length - 1 && (
                  <div className="mt-12 p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-[#6B1426]" />
                      <h3 className="font-serif font-bold text-lg text-[#1E1719]">
                        Nominator Identification (Your Details)
                      </h3>
                    </div>
                    <p className="text-xs text-[#5A4E51] mb-5">
                      You can choose to attach your name so the Culture Team can contact you for clarification, or submit completely anonymously.
                    </p>

                    <div className="flex items-center gap-4 mb-5">
                      <label className="flex items-center gap-2 text-sm font-medium text-[#1E1719] cursor-pointer">
                        <input
                          type="radio"
                          name="anonymousChoice"
                          value="false"
                          checked={formData.isAnonymous === "false"}
                          onChange={() => handleChange("isAnonymous", "false")}
                          className="accent-[#6B1426] w-4 h-4"
                        />
                        Disclose my name to the Culture Team
                      </label>

                      <label className="flex items-center gap-2 text-sm font-medium text-[#1E1719] cursor-pointer">
                        <input
                          type="radio"
                          name="anonymousChoice"
                          value="true"
                          checked={formData.isAnonymous === "true"}
                          onChange={() => handleChange("isAnonymous", "true")}
                          className="accent-[#6B1426] w-4 h-4"
                        />
                        Submit Anonymously
                      </label>
                    </div>

                    {formData.isAnonymous === "false" && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E8DFD8]">
                        <div>
                          <label className="block text-xs font-semibold text-[#5A4E51] mb-1">
                            Your Name
                          </label>
                          <input
                            type="text"
                            value={formData.nominatorName}
                            onChange={(e) => handleChange("nominatorName", e.target.value)}
                            placeholder="Your full name"
                            className="w-full px-3 py-2 rounded-lg border border-[#D5C9C0] bg-white text-xs text-[#1E1719] focus:outline-none focus:ring-2 focus:ring-[#6B1426]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#5A4E51] mb-1">
                            Your Email
                          </label>
                          <input
                            type="email"
                            value={formData.nominatorEmail}
                            onChange={(e) => handleChange("nominatorEmail", e.target.value)}
                            placeholder="your.email@reachallhub.com"
                            className="w-full px-3 py-2 rounded-lg border border-[#D5C9C0] bg-white text-xs text-[#1E1719] focus:outline-none focus:ring-2 focus:ring-[#6B1426]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#5A4E51] mb-1">
                            Your Department
                          </label>
                          <input
                            type="text"
                            value={formData.nominatorDepartment}
                            onChange={(e) => handleChange("nominatorDepartment", e.target.value)}
                            placeholder="e.g. Media, Tech..."
                            className="w-full px-3 py-2 rounded-lg border border-[#D5C9C0] bg-white text-xs text-[#1E1719] focus:outline-none focus:ring-2 focus:ring-[#6B1426]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Form Navigation Controls */}
                <div className="mt-10 pt-6 border-t border-[#E8DFD8] flex flex-col sm:flex-row items-center justify-between gap-4">
                  {currentSection > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentSection((prev) => Math.max(0, prev - 1));
                        window.scrollTo({ top: 150, behavior: "smooth" });
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-[#D5C9C0] text-[#5A4E51] hover:bg-[#F3ECE2] font-semibold text-sm transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Previous Section
                    </button>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    {currentSection < SECTIONS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (currentSection === 0 && !formData.nomineeName.trim()) {
                            setErrorMessage("Please enter the nominee's name before continuing.");
                            return;
                          }
                          setErrorMessage("");
                          setCurrentSection((prev) => Math.min(SECTIONS.length - 1, prev + 1));
                          window.scrollTo({ top: 150, behavior: "smooth" });
                        }}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-semibold text-sm transition-all shadow-sm cursor-pointer"
                      >
                        Continue to Next Section
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-4 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] disabled:opacity-50 text-white font-bold text-base transition-all shadow-md cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
                      >
                        {isSubmitting ? (
                          <>Submitting Nomination...</>
                        ) : (
                          <>
                            <Award className="w-5 h-5 text-[#DFB743]" />
                            Submit Culture Nomination
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
