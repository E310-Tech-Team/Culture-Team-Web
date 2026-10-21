"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Compass,
  BookOpen,
  Scale,
  Flame,
  Users2,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";

interface LegacyItem {
  letter: string;
  word: string;
  title: string;
  subtitle: string;
  elaboration: string;
  actionableStep: string;
  icon: typeof Compass;
}

const LEGACY_ITEMS: LegacyItem[] = [
  {
    letter: "L",
    word: "Lead",
    title: "Lead by example",
    subtitle: "Setting the standard through authentic conduct",
    elaboration:
      "Demonstrating the standards of behavior, discipline, and integrity we expect from everyone in the workplace. When team members model core values in action, they establish an infectious baseline of excellence across all departments.",
    actionableStep:
      "Setting positive workplace standards through observable daily action, punctuality, and accountability rather than just words.",
    icon: Compass,
  },
  {
    letter: "E",
    word: "Equip",
    title: "Equip others",
    subtitle: "Building capacity and sharing knowledge",
    elaboration:
      "Actively sharing knowledge, tools, and technical skills so colleagues are fully empowered to succeed. Generous transfer of expertise eliminates operational bottlenecks and elevates the entire organization.",
    actionableStep:
      "Investing time to patiently onboard, unblock teammates, and lift institutional capability across cross-functional units.",
    icon: BookOpen,
  },
  {
    letter: "G",
    word: "Guide",
    title: "Guide with wisdom",
    subtitle: "Thoughtful, grounded decision making",
    elaboration:
      "Providing thoughtful direction, emotional poise, and calm counsel during challenges and ambiguous situations. Grounded leadership reassures peers and maintains strategic clarity under pressure.",
    actionableStep:
      "Responding with emotional maturity under tight deadlines, practicing active listening, and fostering solution-oriented clarity.",
    icon: Scale,
  },
  {
    letter: "A",
    word: "Activate",
    title: "Activate potentials",
    subtitle: "Nurturing latent talents across teams",
    elaboration:
      "Recognizing latent talents in peers and creating safe opportunities for them to step up and shine. A culture champion spots dormant potential and instills the confidence to take bold ownership.",
    actionableStep:
      "Encouraging quiet colleagues to contribute during strategic sessions, delegating trust, and celebrating peer breakthroughs.",
    icon: Flame,
  },
  {
    letter: "C",
    word: "Coach",
    title: "Coach intentionally",
    subtitle: "Purposeful, patient colleague development",
    elaboration:
      "Fostering continuous learning, open feedback loops, and purposeful professional and personal growth. Intentional coaching turns routine daily work into high-leverage developmental milestones.",
    actionableStep:
      "Delivering constructive, empathetic feedback in private and remaining humble enough to receive guidance from anyone.",
    icon: Users2,
  },
  {
    letter: "Y",
    word: "Yield",
    title: "Yield results through others",
    subtitle: "Achieving collective excellence together",
    elaboration:
      "Focusing on team empowerment, collective synergy, and collaborative wins rather than isolated individual glory. Sustainable success is always multiplied through the shared accomplishments of the team.",
    actionableStep:
      "Stepping back to let teammates execute with full autonomy, sharing public credit, and measuring personal success by team output.",
    icon: Trophy,
  },
];

export function LegacyShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Keyboard navigation (Left / Right arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % LEGACY_ITEMS.length);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + LEGACY_ITEMS.length) % LEGACY_ITEMS.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Optional auto-cycle progression
  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % LEGACY_ITEMS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const activeItem = LEGACY_ITEMS[activeIndex];
  const ActiveIcon = activeItem.icon;

  return (
    <section
      id="legacy"
      aria-label="The LEGACY Framework"
      className="min-h-screen w-full bg-[#1A0307] text-white relative overflow-hidden flex flex-col justify-center py-16 lg:py-20 select-none"
    >
      {/* Dynamic Background Noise Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:32px_32px] opacity-40 pointer-events-none" />

      {/* Floating Animated Gradient Orbs */}
      <motion.div
        animate={{
          scale: [1, 1.25, 1],
          opacity: [0.35, 0.55, 0.35],
          x: [-30, 30, -30],
          y: [-20, 20, -20],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-24 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-[#6B1426] to-[#851C32] rounded-full blur-[140px] pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.15, 0.3, 0.15],
          x: [20, -20, 20],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute -bottom-32 right-1/4 w-[500px] h-[500px] bg-[#DFB743]/15 rounded-full blur-[130px] pointer-events-none"
      />

      {/* Kinetic Typographic Watermark Background */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <motion.span
          animate={{ x: [-15, 15, -15] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="font-serif font-black text-[22vw] tracking-[0.16em] text-white/[0.025] leading-none uppercase"
        >
          LEGACY
        </motion.span>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10 w-full flex flex-col justify-between my-auto">
        {/* Header Block with Sophisticated Staggered Entrance */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#DFB743]/30 text-[#DFB743] text-xs font-bold uppercase tracking-[0.25em] mb-4 shadow-sm backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#DFB743]" />
            Annual Focus &amp; Theme
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-[1.1] mb-4"
          >
            The{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#F5D77F] to-[#DFB743]">
              LEGACY
            </span>{" "}
            Framework
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans max-w-2xl mx-auto"
          >
            This calendar year, our overarching theme is <strong className="text-white">LEGACY</strong>. Every discussion, module, and team action centers around key actionable attributes representing the updated acronym:
          </motion.p>
        </div>

        {/* 6 Letter Selector Buttons (Interactive Full-Screen Control Bar) */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3.5 mb-8 sm:mb-10">
          {LEGACY_ITEMS.map((item, idx) => {
            const isSelected = idx === activeIndex;

            return (
              <button
                key={item.letter}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group relative text-left p-3.5 sm:p-5 rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden border ${
                  isSelected
                    ? "bg-gradient-to-b from-[#6B1426] to-[#430B17] border-[#DFB743] shadow-[0_10px_30px_rgba(107,20,38,0.5)] ring-1 ring-[#DFB743]/50"
                    : "bg-white/[0.04] border-white/10 hover:bg-white/[0.08] hover:border-white/20 text-white/70"
                }`}
              >
                {/* Active Pill Glow Layer */}
                {isSelected && (
                  <motion.div
                    layoutId="legacy-active-tab"
                    className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}

                {/* Top Glowing Hairline */}
                {isSelected && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#DFB743] via-[#FFF3CC] to-[#DFB743]" />
                )}

                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span
                    className={`font-serif text-3xl sm:text-4xl font-bold leading-none transition-colors ${
                      isSelected ? "text-white scale-105" : "text-white/40 group-hover:text-white/80"
                    }`}
                  >
                    {item.letter}
                  </span>
                  <span
                    className={`text-[9px] sm:text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full transition-colors ${
                      isSelected
                        ? "bg-[#DFB743] text-[#1A0307]"
                        : "text-white/40 bg-white/5 group-hover:text-white/70"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                </div>

                <div className="font-serif font-bold text-xs sm:text-sm text-white truncate mb-0.5">
                  {item.word}
                </div>

                <div className="text-[10px] sm:text-[11px] text-white/60 truncate hidden sm:block">
                  {item.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Dynamic Deep-Dive Feature Panel for Active Letter */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.letter}
            initial={{ opacity: 0, y: 18, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.99 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 sm:p-10 rounded-3xl bg-white/[0.05] border border-white/15 backdrop-blur-xl relative overflow-hidden shadow-2xl"
          >
            {/* Ambient Corner Flare */}
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#6B1426]/40 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              {/* Left Column: Attribute Showcase */}
              <div className="lg:col-span-8 space-y-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#DFB743] to-[#B38C26] text-[#1A0307] font-serif font-black text-2xl flex items-center justify-center shrink-0 shadow-md">
                    {activeItem.letter}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-widest text-[#DFB743] font-bold">
                        Pillar 0{activeIndex + 1} of 06 &middot; {activeItem.word}
                      </span>
                      <ActiveIcon className="w-3.5 h-3.5 text-[#DFB743]" />
                    </div>
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight">
                      {activeItem.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-white/90 leading-relaxed font-sans max-w-3xl">
                  {activeItem.elaboration}
                </p>

                {/* Operational Application Box */}
                <div className="p-4 sm:p-5 rounded-2xl bg-black/30 border border-white/10 flex items-start gap-3.5 backdrop-blur-sm">
                  <div className="p-1.5 rounded-lg bg-[#6B1426] text-white shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-[#DFB743]" />
                  </div>
                  <div className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    <strong className="text-[#DFB743] block mb-1 uppercase tracking-wider text-[11px] font-sans">
                      Workplace Operational Application:
                    </strong>
                    {activeItem.actionableStep}
                  </div>
                </div>
              </div>

              {/* Right Column: Culture Champion Spotlight Card */}
              <div className="lg:col-span-4 flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-gradient-to-b from-[#6B1426] to-[#3B0711] border border-[#851C32] shadow-xl text-center relative overflow-hidden">
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 text-[#DFB743] mx-auto flex items-center justify-center mb-4 backdrop-blur-sm">
                    <ShieldCheck className="w-6 h-6" />
                  </div>

                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#DFB743] block mb-1">
                    Recognition Protocol
                  </span>

                  <h4 className="font-serif font-bold text-lg sm:text-xl text-white mb-2 leading-snug">
                    Appointing the Culture Champion
                  </h4>

                  <p className="text-xs text-white/80 leading-relaxed mb-6 font-sans">
                    At the conclusion of each discussion on the culture elements, the team appoints a Culture Champion to acknowledge and reward individual enactment of these values.
                  </p>

                  <Link
                    href="/nominate"
                    className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#6B1426] font-bold text-xs tracking-wide shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>Nominate for &quot;{activeItem.word}&quot;</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6B1426]" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom Footer Controls for Pillar Navigation */}
            <div className="mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[#DFB743] font-bold">
                  {activeIndex + 1}
                </span>
                <span>/</span>
                <span>{LEGACY_ITEMS.length}</span>
                <span className="text-white/40 ml-2 hidden sm:inline">
                  (Use Left / Right arrow keys to explore)
                </span>
              </div>

              {/* Step Dots & Prev/Next Buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors flex items-center gap-1.5 text-[11px]"
                  title={isAutoPlaying ? "Pause auto-rotation" : "Auto-rotate pillars"}
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3 h-3 text-[#DFB743]" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 text-[#DFB743]" />
                      <span>Auto Play</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev - 1 + LEGACY_ITEMS.length) % LEGACY_ITEMS.length)}
                    aria-label="Previous pillar"
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % LEGACY_ITEMS.length)}
                    aria-label="Next pillar"
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
