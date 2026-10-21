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
  Check,
} from "lucide-react";

const SECTIONS = [
  {
    index: 0,
    number: "01",
    title: "The Nominee",
    description: "Identify the colleague who stands out as a culture leader",
    questionNumbers: [1, 2],
  },
  {
    index: 1,
    number: "02",
    title: "Values in Action",
    description: "Integrity, consistency, and work ethic in day-to-day office life",
    questionNumbers: [3, 4, 5],
  },
  {
    index: 2,
    number: "03",
    title: "Resilience & Elevating Others",
    description: "Handling pressure, taking ownership, and lifting colleagues up",
    questionNumbers: [6, 7, 8, 9],
  },
  {
    index: 3,
    number: "04",
    title: "Leadership & Endorsement",
    description: "Initiative, specific leadership moments, and overall recommendation",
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
        setLastSaved("Autosaved to browser");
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

        confetti({
          particleCount: 100,
          spread: 60,
          origin: { y: 0.6 },
          colors: ["#6B1426", "#851C32", "#DFB743", "#FAF7F2", "#1E1719"],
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
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1719] antialiased selection:bg-[#6B1426] selection:text-[#FAF7F2]">
      <Navbar />

      <main className="flex-1 py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
          {/* Top Bar: Return link & Draft Status */}
          <div className="mb-8 flex items-center justify-between pb-4 border-b border-[#E8DFD8]">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#5A4E51] hover:text-[#6B1426] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Overview</span>
            </Link>

            <div className="flex items-center gap-4 text-xs">
              {lastSaved && !isSubmitted && (
                <span className="text-[#7A6D71] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
                  {lastSaved}
                </span>
              )}
              <button
                type="button"
                onClick={handleClearDraft}
                className="text-[#851C32] hover:text-[#4E0B18] hover:underline cursor-pointer font-medium"
              >
                Reset form
              </button>
            </div>
          </div>

          {/* Submission Success State */}
          {isSubmitted ? (
            <div className="bg-white rounded-3xl border border-[#E8DFD8] p-10 sm:p-14 text-center shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-[#FAF0F2] text-[#6B1426] mx-auto flex items-center justify-center mb-6">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <span className="text-[11px] font-bold uppercase tracking-widest text-[#851C32] block mb-2">
                Nomination Confirmed
              </span>

              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719] mb-4">
                Thank you for recognizing {submittedNominee}
              </h2>

              <p className="text-[#5A4E51] text-sm max-w-lg mx-auto mb-8 leading-relaxed">
                Your citation has been securely recorded for the Culture Team.
                The nominee with the highest citations will move forward for committee vetting and the final election.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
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
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-medium text-xs tracking-wide transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Nominate Another Colleague
                </button>

                <Link
                  href="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white hover:bg-[#F3ECE2] text-[#1E1719] border border-[#E8DFD8] font-medium text-xs transition-colors"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-[#E8DFD8] shadow-xs overflow-hidden">
              {/* Form Editorial Header */}
              <div className="p-8 sm:p-10 border-b border-[#E8DFD8]">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-[0.24em] font-semibold text-[#851C32] block mb-2">
                      Official Nomination Form
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E1719]">
                      Culture Champion: Lead by Example
                    </h1>
                    <p className="text-xs text-[#5A4E51] mt-1.5 leading-relaxed max-w-xl">
                      Select a colleague whose consistent, observable behavior embodies our core values and inspires others in the workplace.
                    </p>
                  </div>

                  {/* Progress Indicator */}
                  <div className="sm:text-right shrink-0">
                    <div className="text-[11px] uppercase tracking-wider text-[#7A6D71] font-semibold mb-1">
                      Progress
                    </div>
                    <div className="font-mono text-xl font-bold text-[#1E1719]">
                      {answeredCount} <span className="text-xs text-[#7A6D71] font-normal font-sans">/ {CULTURE_QUESTIONS.length} Questions</span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar Hairline */}
                <div className="mt-6 w-full h-1 bg-[#F3ECE2] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#6B1426] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Segmented Section Stepper */}
              <div className="bg-[#FAF7F2] border-b border-[#E8DFD8] p-3 flex overflow-x-auto gap-2">
                {SECTIONS.map((sec, idx) => {
                  const isCurrent = idx === currentSection;
                  const isCompleted = idx < currentSection;

                  return (
                    <button
                      key={sec.index}
                      type="button"
                      onClick={() => setCurrentSection(idx)}
                      className={`flex-1 min-w-[150px] p-3 rounded-xl text-left transition-all cursor-pointer border ${
                        isCurrent
                          ? "bg-white border-[#6B1426] shadow-2xs"
                          : isCompleted
                          ? "bg-white/50 border-[#E8DFD8] text-[#5A4E51]"
                          : "border-transparent text-[#8A7D81] hover:bg-white/60"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-mono text-[10px] font-bold ${isCurrent ? "text-[#6B1426]" : "text-[#8A7D81]"}`}>
                          SECTION {sec.number}
                        </span>
                        {isCompleted && (
                          <Check className="w-3 h-3 text-[#6B1426]" />
                        )}
                      </div>
                      <div className={`text-xs font-semibold truncate ${isCurrent ? "text-[#1E1719]" : "text-[#5A4E51]"}`}>
                        {sec.title}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Questionnaire Form Area */}
              <form onSubmit={handleSubmit} className="p-8 sm:p-10">
                {errorMessage && (
                  <div className="mb-8 p-4 rounded-xl bg-[#FFF5F6] border border-[#F5C2C7] text-[#851C32] text-xs flex items-center gap-3">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Section Introduction */}
                <div className="mb-8 pb-4 border-b border-[#E8DFD8]">
                  <span className="font-mono text-xs font-bold text-[#851C32]">
                    Part {SECTIONS[currentSection].number}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1E1719] mt-1">
                    {SECTIONS[currentSection].title}
                  </h2>
                  <p className="text-xs text-[#5A4E51] mt-1">
                    {SECTIONS[currentSection].description}
                  </p>
                </div>

                {/* Nominee Department (Only shown on Section 1) */}
                {currentSection === 0 && (
                  <div className="mb-8 p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]">
                    <label className="block text-xs font-semibold text-[#1E1719] mb-1.5 uppercase tracking-wider">
                      Nominee&apos;s Department or Unit (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.nomineeDepartment}
                      onChange={(e) => handleChange("nomineeDepartment", e.target.value)}
                      placeholder="e.g. Operations, Creative Media, Logistics, Finance..."
                      className="w-full px-4 py-3 rounded-xl border border-[#D5C9C0] bg-white text-xs text-[#1E1719] placeholder-[#9E9094] focus:outline-none focus:border-[#6B1426] focus:ring-1 focus:ring-[#6B1426] transition-all"
                    />
                    <p className="text-[11px] text-[#7A6D71] mt-1.5">
                      Assists the Culture Team with colleague identification across locations.
                    </p>
                  </div>
                )}

                {/* Question Items */}
                <div className="space-y-8">
                  {currentQuestions.map((q) => {
                    const value = formData[q.id] || "";
                    const isName = q.id === "nomineeName";

                    return (
                      <div
                        key={q.id}
                        className="p-6 rounded-2xl border border-[#E8DFD8] bg-[#FDFAF6]/40 hover:bg-white hover:border-[#6B1426]/30 transition-all focus-within:bg-white focus-within:border-[#6B1426] focus-within:shadow-xs"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#851C32] px-2 py-0.5 rounded bg-[#FAF0F2]">
                              Q{q.number < 10 ? `0${q.number}` : q.number}
                            </span>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A6D71]">
                              {q.pillar}
                            </span>
                          </div>

                          {value.trim().length > 0 && (
                            <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                              <Check className="w-3 h-3" /> Recorded
                            </span>
                          )}
                        </div>

                        <label
                          htmlFor={`q-${q.id}`}
                          className="block text-sm font-semibold text-[#1E1719] mb-1 leading-snug"
                        >
                          {q.title}
                          {isName && <span className="text-[#6B1426] ml-1">*</span>}
                        </label>

                        {q.hint && (
                          <p className="text-xs text-[#7A6D71] mb-3 leading-relaxed">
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
                            className="w-full px-4 py-3 rounded-xl border border-[#D5C9C0] bg-white text-sm text-[#1E1719] placeholder-[#9E9094] focus:outline-none focus:border-[#6B1426] focus:ring-1 focus:ring-[#6B1426] transition-all"
                          />
                        ) : (
                          <div>
                            <textarea
                              id={`q-${q.id}`}
                              rows={3}
                              value={value}
                              onChange={(e) => handleChange(q.id, e.target.value)}
                              placeholder={q.placeholder}
                              className="w-full px-4 py-3 rounded-xl border border-[#D5C9C0] bg-white text-xs leading-relaxed text-[#1E1719] placeholder-[#9E9094] focus:outline-none focus:border-[#6B1426] focus:ring-1 focus:ring-[#6B1426] transition-all"
                            />
                            <div className="text-right text-[10px] font-mono text-[#9E9094] mt-1">
                              {value.trim().length} chars
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Nominator Information (on Part 4) */}
                {currentSection === SECTIONS.length - 1 && (
                  <div className="mt-12 p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#851C32] block mb-1">
                      Nominator Identification
                    </span>
                    <p className="text-xs text-[#5A4E51] mb-5">
                      You may attach your name for verification, or submit this citation anonymously.
                    </p>

                    {/* Segmented Identity Control */}
                    <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white border border-[#E8DFD8] mb-5 max-w-md">
                      <button
                        type="button"
                        onClick={() => handleChange("isAnonymous", "false")}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          formData.isAnonymous === "false"
                            ? "bg-[#6B1426] text-white shadow-2xs"
                            : "text-[#5A4E51] hover:text-[#1E1719]"
                        }`}
                      >
                        Disclose Identity
                      </button>

                      <button
                        type="button"
                        onClick={() => handleChange("isAnonymous", "true")}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          formData.isAnonymous === "true"
                            ? "bg-[#6B1426] text-white shadow-2xs"
                            : "text-[#5A4E51] hover:text-[#1E1719]"
                        }`}
                      >
                        Submit Anonymously
                      </button>
                    </div>

                    {formData.isAnonymous === "false" && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E8DFD8]">
                        <div>
                          <label className="block text-xs font-semibold text-[#5A4E51] mb-1">
                            Your Name
                          </label>
                          <input
                            type="text"
                            value={formData.nominatorName}
                            onChange={(e) => handleChange("nominatorName", e.target.value)}
                            placeholder="Full name"
                            className="w-full px-3 py-2 rounded-lg border border-[#D5C9C0] bg-white text-xs text-[#1E1719] focus:outline-none focus:border-[#6B1426] focus:ring-1 focus:ring-[#6B1426]"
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
                            placeholder="email@reachallhub.com"
                            className="w-full px-3 py-2 rounded-lg border border-[#D5C9C0] bg-white text-xs text-[#1E1719] focus:outline-none focus:border-[#6B1426] focus:ring-1 focus:ring-[#6B1426]"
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
                            placeholder="e.g. Media, Logistics..."
                            className="w-full px-3 py-2 rounded-lg border border-[#D5C9C0] bg-white text-xs text-[#1E1719] focus:outline-none focus:border-[#6B1426] focus:ring-1 focus:ring-[#6B1426]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Form Stepper Controls */}
                <div className="mt-10 pt-6 border-t border-[#E8DFD8] flex items-center justify-between">
                  {currentSection > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentSection((prev) => Math.max(0, prev - 1));
                        window.scrollTo({ top: 120, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#D5C9C0] text-[#5A4E51] hover:bg-[#FAF7F2] font-medium text-xs transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Previous Part
                    </button>
                  ) : (
                    <div />
                  )}

                  <div>
                    {currentSection < SECTIONS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (currentSection === 0 && !formData.nomineeName.trim()) {
                            setErrorMessage("Please enter the nominee's name before proceeding.");
                            return;
                          }
                          setErrorMessage("");
                          setCurrentSection((prev) => Math.min(SECTIONS.length - 1, prev + 1));
                          window.scrollTo({ top: 120, behavior: "smooth" });
                        }}
                        className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-medium text-xs tracking-wide transition-colors cursor-pointer shadow-2xs"
                      >
                        <span>Continue</span>
                        <ArrowRight className="w-3.5 h-3.5 text-white/80" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] disabled:opacity-50 text-white font-medium text-xs tracking-wide transition-colors cursor-pointer shadow-xs"
                      >
                        {isSubmitting ? (
                          <>Recording Nomination...</>
                        ) : (
                          <>
                            <Award className="w-4 h-4 text-[#DFB743]" />
                            <span>Complete &amp; Submit Nomination</span>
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
