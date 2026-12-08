"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { Navbar } from "@/components/Navbar";
import { ScatteredChampionBg } from "@/components/motion/ScatteredChampionBg";
import { Footer } from "@/components/Footer";
import { CULTURE_QUESTIONS } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Save,
  HelpCircle,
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
    const timeoutId = window.setTimeout(() => {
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
    }, 0);

    return () => window.clearTimeout(timeoutId);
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
          colors: ["#091420", "#D2F844", "#1E3A8A", "#64748B", "#F8FAFC"],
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased selection:bg-[#D2F844] selection:text-[#091420]">
      <Navbar />

      <main className="flex-1 py-6 sm:py-12 md:py-16 relative overflow-hidden">
        {/* Centered bounded wrapper ensuring letters & constellation hug the form */}
        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 md:px-8 relative">
          <ScatteredChampionBg />

          <div className="max-w-4xl mx-auto relative z-10">
          {/* Top Bar: Return link & Draft Status */}
          <div className="mb-8 flex items-center justify-between pb-4 border-b border-slate-200">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#091420] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Overview</span>
            </Link>

            <div className="flex items-center gap-4 text-xs">
              {lastSaved && !isSubmitted && (
                <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
                  {lastSaved}
                </span>
              )}
              <button
                type="button"
                onClick={handleClearDraft}
                className="text-rose-600 hover:text-rose-800 hover:underline cursor-pointer font-semibold text-xs"
              >
                Reset form
              </button>
            </div>
          </div>

          {/* Submission Success State */}
          {isSubmitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-3xl border border-slate-200 p-10 sm:p-14 text-center shadow-lg relative overflow-hidden"
            >
              <div className="h-2 bg-[#D2F844] absolute top-0 left-0 right-0" />

              <div className="w-16 h-16 rounded-2xl bg-[#091420] text-[#D2F844] mx-auto flex items-center justify-center mb-6 shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 block mb-2">
                Nomination Confirmed
              </span>

              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#091420] mb-4">
                Thank you for recognizing {submittedNominee}
              </h2>

              <p className="text-slate-600 text-sm max-w-lg mx-auto mb-8 leading-relaxed font-sans">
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
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#091420] hover:bg-[#122238] text-white font-bold text-xs tracking-wide transition-all shadow-md cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#D2F844]" />
                  Nominate Another Colleague
                </button>

                <Link
                  href="/"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#091420] border border-slate-300 font-bold text-xs transition-colors"
                >
                  Return to Home
                </Link>
              </div>
            </motion.div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden relative">
              {/* Top Accent Bar in Electric Lime */}
              <div className="h-1.5 bg-[#D2F844] w-full" />

              {/* Form Editorial Header in Deep Midnight Navy */}
              <div className="bg-[#091420] text-white p-5 sm:p-8 md:p-10 border-b border-[#1E2D42]">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <span className="text-[10px] sm:text-xs uppercase tracking-[0.24em] font-bold text-[#D2F844] block mb-1.5 sm:mb-2">
                      Official Nomination Form
                    </span>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-white tracking-tight">
                      Culture Champion: Lead by Example
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1.5 sm:mt-2 leading-relaxed max-w-xl font-sans">
                      Select a colleague whose consistent, observable behavior embodies our core values and inspires others in the workplace.
                    </p>
                  </div>

                  {/* Progress Indicator */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start pt-2 sm:pt-0 border-t border-slate-800 sm:border-t-0 shrink-0">
                    <div className="text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-400 font-bold sm:mb-1">
                      Progress
                    </div>
                    <div className="font-mono text-xl sm:text-2xl font-black text-[#D2F844]">
                      {answeredCount}{" "}
                      <span className="text-xs text-slate-400 font-normal font-sans">
                        / {CULTURE_QUESTIONS.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar Hairline in Electric Lime on Dark Track */}
                <div className="mt-4 sm:mt-6 w-full h-2 sm:h-2.5 bg-[#122238] rounded-full overflow-hidden border border-[#1E2D42]">
                  <motion.div
                    className="h-full bg-[#D2F844] transition-all duration-300 shadow-[0_0_12px_rgba(210,248,68,0.4)]"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
              {/* Segmented Section Stepper with Mobile Scroll */}
              <div className="bg-[#F8FAFC] border-b border-slate-200 p-2 sm:p-3 flex overflow-x-auto gap-2 scrollbar-none touch-pan-x">
                {SECTIONS.map((sec, idx) => {
                  const isCurrent = idx === currentSection;
                  const isCompleted = idx < currentSection;

                  return (
                    <button
                      key={sec.index}
                      type="button"
                      onClick={() => setCurrentSection(idx)}
                      className={`flex-1 min-w-[150px] p-3.5 rounded-xl text-left transition-all cursor-pointer border ${
                        isCurrent
                          ? "bg-[#091420] border-[#091420] text-white shadow-xs"
                          : isCompleted
                          ? "bg-white border-slate-200 text-slate-700"
                          : "border-transparent text-slate-400 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-mono text-[10px] font-bold ${isCurrent ? "text-[#D2F844]" : "text-slate-500"}`}>
                          SECTION {sec.number}
                        </span>
                        {isCompleted && (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </div>
                      <div className={`text-xs font-bold truncate ${isCurrent ? "text-white" : "text-slate-800"}`}>
                        {sec.title}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Questionnaire Form Area */}
              <form onSubmit={handleSubmit} className="p-4 sm:p-7 md:p-10">
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3 font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{errorMessage}</span>
                  </motion.div>
                )}

                {/* Section Introduction */}
                <div className="mb-8 pb-4 border-b border-slate-200">
                  <span className="font-mono text-xs font-bold text-[#091420] px-2.5 py-1 rounded bg-[#D2F844] inline-block mb-1">
                    Part {SECTIONS[currentSection].number}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#091420] mt-2">
                    {SECTIONS[currentSection].title}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 font-sans">
                    {SECTIONS[currentSection].description}
                  </p>
                </div>

                {/* Nominee Department (Only shown on Section 1) */}
                {currentSection === 0 && (
                  <div className="mb-8 p-6 rounded-2xl bg-slate-50 border border-slate-200">
                    <label className="block text-xs font-bold text-[#091420] mb-1.5 uppercase tracking-wider">
                      Nominee&apos;s Department or Unit (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.nomineeDepartment}
                      onChange={(e) => handleChange("nomineeDepartment", e.target.value)}
                      placeholder="e.g. Operations, Creative Media, Logistics, Finance..."
                      className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#091420] placeholder-slate-400 focus:outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#091420]/15 transition-all font-medium"
                    />
                    <p className="text-[11px] text-slate-500 mt-1.5 font-sans">
                      Assists the Culture Team with colleague identification across locations.
                    </p>
                  </div>
                )}

                {/* Question Items */}
                <div className="space-y-8">
                  {currentQuestions.map((q) => {
                    const value = formData[q.id] || "";
                    const isName = q.id === "nomineeName";
                    const isFilled = value.trim().length > 0;

                    return (
                      <div
                        key={q.id}
                        className={`p-6 rounded-2xl border transition-all ${
                          isFilled
                            ? "border-slate-300 bg-white shadow-2xs border-l-4 border-l-[#091420]"
                            : "border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300"
                        } focus-within:bg-white focus-within:border-[#091420] focus-within:ring-1 focus-within:ring-[#091420]/15`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-white px-2.5 py-0.5 rounded bg-[#091420] shadow-2xs">
                              Q{q.number < 10 ? `0${q.number}` : q.number}
                            </span>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              {q.pillar}
                            </span>
                          </div>

                          {isFilled && (
                            <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Answered
                            </span>
                          )}
                        </div>

                        <label
                          htmlFor={`q-${q.id}`}
                          className="block text-sm font-bold text-[#091420] mb-1 leading-snug font-serif"
                        >
                          {q.title}
                          {isName && <span className="text-rose-600 ml-1 font-bold">*</span>}
                        </label>

                        {q.hint && (
                          <p className="text-xs text-slate-500 mb-3 leading-relaxed font-sans">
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
                            className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-slate-300 bg-white text-base sm:text-sm text-[#091420] placeholder-slate-400 focus:outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#091420]/15 transition-all font-medium"
                          />
                        ) : (
                          <div>
                            <textarea
                              id={`q-${q.id}`}
                              rows={3}
                              value={value}
                              onChange={(e) => handleChange(q.id, e.target.value)}
                              placeholder={q.placeholder}
                              className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-slate-300 bg-white text-base sm:text-sm leading-relaxed text-[#091420] placeholder-slate-400 focus:outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#091420]/15 transition-all font-sans"
                            />
                            <div className="text-right text-[10px] font-mono text-slate-400 mt-1">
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
                  <div className="mt-12 p-6 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                      Nominator Identification
                    </span>
                    <p className="text-xs text-slate-600 mb-5 font-sans">
                      You may attach your name for verification, or submit this citation anonymously.
                    </p>

                    {/* Segmented Identity Control */}
                    <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-white border border-slate-200 mb-5 max-w-md">
                      <button
                        type="button"
                        onClick={() => handleChange("isAnonymous", "false")}
                        className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          formData.isAnonymous === "false"
                            ? "bg-[#091420] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`}
                      >
                        Disclose Identity
                      </button>

                      <button
                        type="button"
                        onClick={() => handleChange("isAnonymous", "true")}
                        className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          formData.isAnonymous === "true"
                            ? "bg-[#091420] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`}
                      >
                        Submit Anonymously
                      </button>
                    </div>

                    {formData.isAnonymous === "false" && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Your Name
                          </label>
                          <input
                            type="text"
                            value={formData.nominatorName}
                            onChange={(e) => handleChange("nominatorName", e.target.value)}
                            placeholder="Full name"
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#091420] focus:outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#091420]/15"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Your Email
                          </label>
                          <input
                            type="email"
                            value={formData.nominatorEmail}
                            onChange={(e) => handleChange("nominatorEmail", e.target.value)}
                            placeholder="email@reachallhub.com"
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#091420] focus:outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#091420]/15"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Your Department
                          </label>
                          <input
                            type="text"
                            value={formData.nominatorDepartment}
                            onChange={(e) => handleChange("nominatorDepartment", e.target.value)}
                            placeholder="e.g. Media, Logistics..."
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-xs text-[#091420] focus:outline-none focus:border-[#091420] focus:ring-2 focus:ring-[#091420]/15"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Responsive Stepper Controls */}
                <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  {currentSection > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentSection((prev) => Math.max(0, prev - 1));
                        window.scrollTo({ top: 120, behavior: "smooth" });
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs sm:text-sm transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Previous Part</span>
                    </button>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  <div className="w-full sm:w-auto">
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
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#091420] hover:bg-[#122238] text-white font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0"
                      >
                        <span>Continue to Part {SECTIONS[currentSection + 1].number}</span>
                        <ArrowRight className="w-4 h-4 text-[#D2F844]" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[#D2F844] hover:bg-[#C2E834] disabled:opacity-50 text-[#091420] font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
                      >
                        {isSubmitting ? (
                          <>Recording Nomination...</>
                        ) : (
                          <>
                            <Award className="w-4 h-4 text-[#091420]" />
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
        </div>
      </main>

      <Footer />
    </div>
  );
}
