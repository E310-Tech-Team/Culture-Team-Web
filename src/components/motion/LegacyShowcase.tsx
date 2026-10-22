"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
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
  image: string;
  imageBadge: string;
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
    image: "/images/legacy-l-lead.jpg",
    imageBadge: "Leading by Example",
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
    image: "/images/legacy-e-equip.jpg",
    imageBadge: "Capacity & Knowledge Sharing",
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
    image: "/images/legacy-g-guide.jpg",
    imageBadge: "Wisdom & Grounded Counsel",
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
    image: "/images/legacy-a-activate.jpg",
    imageBadge: "Empowering Latent Talents",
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
    image: "/images/legacy-c-coach.jpg",
    imageBadge: "Intentional Colleague Coaching",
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
    image: "/images/legacy-y-yield.jpg",
    imageBadge: "Collaborative Team Triumph",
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
      className="min-h-screen w-full bg-white text-slate-900 relative overflow-hidden flex flex-col justify-center py-16 lg:py-24 select-none border-y border-slate-200"
    >
      {/* Dynamic Light Background Noise Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#0914200d_1px,transparent_1px)] [background-size:28px_28px] pointer-events-none" />

      {/* Subtle Ambient Light Glows */}
      <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-[#D2F844]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-32 right-1/4 w-[500px] h-[500px] bg-slate-200/60 rounded-full blur-[130px] pointer-events-none" />

      {/* Kinetic Typographic Watermark Background in Subtle Architectural Tone */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <motion.span
          animate={{ x: [-15, 15, -15] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="font-serif font-black text-[22vw] tracking-[0.16em] text-slate-900/[0.03] leading-none uppercase"
        >
          LEGACY
        </motion.span>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10 w-full flex flex-col justify-between my-auto">
        {/* Header Block with E310 Theme Styling */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#091420] text-[#D2F844] font-mono text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D2F844]" />
            Annual Operating Theme
          </span>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-serif font-black text-[#091420] tracking-tight leading-[1.1] mb-4"
          >
            The{" "}
            <span className="underline decoration-[#D2F844] decoration-4 underline-offset-8">
              LEGACY
            </span>{" "}
            Framework
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-sans max-w-2xl mx-auto"
          >
            This calendar year, our overarching theme is <strong className="text-[#091420] font-bold">LEGACY</strong>. Every discussion, module, and team action centers around key actionable attributes representing the updated acronym:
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
                    ? "bg-white border-[#091420] shadow-[0_12px_28px_rgba(9,20,32,0.1)] ring-2 ring-[#091420]"
                    : "bg-[#F8FAFC] border-slate-200 hover:bg-slate-100 hover:border-slate-300 text-slate-500"
                }`}
              >
                {/* Active Pill Glow Layer */}
                {isSelected && (
                  <motion.div
                    layoutId="legacy-active-tab"
                    className="absolute inset-0 bg-gradient-to-b from-[#D2F844]/25 via-transparent to-transparent pointer-events-none"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}

                {/* Top Accent Bar */}
                {isSelected && (
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#091420]" />
                )}

                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <span
                    className={`font-serif text-3xl sm:text-4xl font-black leading-none transition-colors ${
                      isSelected ? "text-[#091420] scale-105" : "text-slate-400 group-hover:text-slate-700"
                    }`}
                  >
                    {item.letter}
                  </span>
                  <span
                    className={`text-[9px] sm:text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full transition-colors ${
                      isSelected
                        ? "bg-[#D2F844] text-[#091420] border border-[#C2E834]"
                        : "text-slate-500 bg-slate-200/80 group-hover:text-slate-700"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                </div>

                <div className={`font-serif font-bold text-xs sm:text-sm truncate mb-0.5 ${isSelected ? "text-[#091420]" : "text-slate-800"}`}>
                  {item.word}
                </div>

                <div className="text-[10px] sm:text-[11px] text-slate-500 truncate hidden sm:block">
                  {item.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Dynamic Deep-Dive Feature Panel for Active Letter - Light Editorial Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.letter}
            initial={{ opacity: 0, y: 18, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.99 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="p-6 sm:p-10 rounded-3xl bg-[#F8FAFC] border border-slate-200 relative overflow-hidden shadow-xl"
          >
            {/* Ambient Corner Subtle Flare */}
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#D2F844]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              {/* Left Column: Attribute Showcase */}
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#091420] text-[#D2F844] font-serif font-black text-2xl flex items-center justify-center shrink-0 shadow-md">
                    {activeItem.letter}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-widest text-[#091420] font-bold">
                        Pillar 0{activeIndex + 1} of 06 &middot; {activeItem.word}
                      </span>
                      <ActiveIcon className="w-3.5 h-3.5 text-slate-700" />
                    </div>
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#091420] tracking-tight">
                      {activeItem.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-sans max-w-2xl">
                  {activeItem.elaboration}
                </p>

                {/* Operational Application Box */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-start gap-3.5">
                  <div className="p-1.5 rounded-lg bg-[#D2F844] text-[#091420] shrink-0 mt-0.5 border border-[#C2E834]">
                    <CheckCircle2 className="w-4 h-4 text-[#091420]" />
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong className="text-[#091420] block mb-1 uppercase tracking-wider text-[11px] font-sans font-bold">
                      Workplace Operational Application:
                    </strong>
                    {activeItem.actionableStep}
                  </div>
                </div>
              </div>

              {/* Right Column: Culture Champion Spotlight Card with Strategic Photograph */}
              <div className="lg:col-span-5 flex flex-col justify-between p-5 sm:p-6 rounded-2xl bg-[#091420] text-white border border-[#1E2D42] shadow-2xl relative overflow-hidden">
                {/* Strategic Image: Specific bespoke photograph per letter */}
                <div className="relative h-44 sm:h-48 w-full rounded-xl overflow-hidden mb-4 border border-white/10 shadow-inner group">
                  <Image
                    key={activeItem.letter}
                    src={activeItem.image}
                    alt={`${activeItem.title} in Action`}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#091420] via-transparent to-transparent" />
                  <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full bg-[#D2F844] text-[#091420] font-sans font-black text-[9px] uppercase tracking-wider shadow-xs">
                    {activeItem.imageBadge}
                  </span>
                </div>

                <div className="relative z-10 text-center sm:text-left">
                  <h4 className="font-serif font-bold text-lg sm:text-xl text-white mb-1.5 leading-snug">
                    Appointing the Culture Champion
                  </h4>

                  <p className="text-xs text-slate-300 leading-relaxed mb-5 font-sans">
                    At the conclusion of each culture discussion, our team appoints a Culture Champion to acknowledge and reward individual enactment of these values.
                  </p>

                  <Link
                    href="/nominate"
                    className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl bg-[#D2F844] hover:bg-[#C2E834] text-[#091420] font-bold text-xs tracking-wide shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>Nominate for &quot;{activeItem.word}&quot;</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#091420]" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom Footer Controls for Pillar Navigation */}
            <div className="mt-8 pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[#091420] font-bold">
                  {activeIndex + 1}
                </span>
                <span>/</span>
                <span>{LEGACY_ITEMS.length}</span>
                <span className="text-slate-400 ml-2 hidden sm:inline">
                  (Use Left / Right arrow keys to explore)
                </span>
              </div>

              {/* Step Dots & Prev/Next Buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-[#091420] hover:bg-slate-50 transition-colors flex items-center gap-1.5 text-[11px] font-medium shadow-2xs"
                  title={isAutoPlaying ? "Pause auto-rotation" : "Auto-rotate pillars"}
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3 h-3 text-[#091420]" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 text-[#091420]" />
                      <span>Auto Play</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev - 1 + LEGACY_ITEMS.length) % LEGACY_ITEMS.length)}
                    aria-label="Previous pillar"
                    className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#091420] transition-colors cursor-pointer shadow-2xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % LEGACY_ITEMS.length)}
                    aria-label="Next pillar"
                    className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#091420] transition-colors cursor-pointer shadow-2xs"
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
