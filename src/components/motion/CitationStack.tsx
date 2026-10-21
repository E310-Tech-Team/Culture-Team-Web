"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote, Sparkles, ChevronRight, Award } from "lucide-react";

interface Citation {
  quote: string;
  pillar: string;
  department: string;
  impact: string;
}

const CITATIONS: Citation[] = [
  {
    quote: "When supplier invoices had a discrepancy, she proactively flagged it and stayed two hours late to balance it. That is uncompromised integrity in action.",
    pillar: "Integrity & Ethics",
    department: "Operations & Logistics",
    impact: "Saved the team from compounding billing errors",
  },
  {
    quote: "During our broadcast system outage, he didn't panic or point fingers. He rerouted our master audio feeds in 15 seconds with total calm.",
    pillar: "Grace Under Pressure",
    department: "Creative Media & Tech",
    impact: "Kept the client session completely seamless",
  },
  {
    quote: "She organized an informal lunch-and-learn for three new joiners on our inventory system. She genuinely cares about everyone's growth.",
    pillar: "Elevating Others",
    department: "Client Relations",
    impact: "Accelerated team onboarding by weeks",
  },
  {
    quote: "He delivers every weekly deliverable before deadline, maintains immaculate gear, and never leaves a teammate stranded with extra work.",
    pillar: "Work Ethic & Consistency",
    department: "Media Production",
    impact: "Sets the gold standard for office reliability",
  },
];

export function CitationStack() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % CITATIONS.length);
  };

  const current = CITATIONS[currentIndex];

  return (
    <div className="relative w-full max-w-xl mx-auto">
      <div className="relative min-h-[260px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full p-6 sm:p-8 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm relative overflow-hidden"
          >
            {/* Background subtle watermark quote */}
            <Quote className="absolute -bottom-4 -right-4 w-28 h-28 text-[#F1F5F9] pointer-events-none" />

            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#091420] text-[#091420] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#C59B27]" />
                {current.pillar}
              </span>

              <span className="text-[11px] font-mono font-medium text-[#64748B]">
                Citation {currentIndex + 1} of {CITATIONS.length}
              </span>
            </div>

            <p className="text-base sm:text-lg font-serif italic text-[#091420] leading-relaxed mb-6">
              &ldquo;{current.quote}&rdquo;
            </p>

            <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-[#091420]">
                  Nomination Excerpt &middot; {current.department}
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  {current.impact}
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F8FAFC] hover:bg-[#091420] hover:text-white text-xs font-semibold text-[#091420] border border-[#E2E8F0] transition-colors cursor-pointer"
              >
                Next Citation
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress Dots */}
      <div className="flex items-center justify-center gap-2 mt-4">
        {CITATIONS.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrentIndex(i)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              i === currentIndex
                ? "w-8 bg-[#091420]"
                : "w-2 bg-[#E2E8F0] hover:bg-[#091420]/40"
            }`}
            aria-label={`Go to citation ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
