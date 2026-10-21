"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TiltCard } from "./TiltCard";
import {
  Compass,
  Shield,
  Heart,
  CheckCircle2,
  Flame,
  Clock,
  Sparkles,
  ArrowRight,
  Target,
  Users,
} from "lucide-react";

const VALUES = [
  {
    id: "leadership",
    name: "Leadership",
    icon: Compass,
    tagline: "Inspiring action regardless of title",
    description: "Guiding, lifting, and championing colleagues without needing a formal rank to do the right thing.",
    observableBehavior: "Steps up during ambiguous moments, offers calm clarity, and helps team members realize their potential.",
    prompt: "Who is most likely to step up and guide a peer who is struggling?",
  },
  {
    id: "integrity",
    name: "Integrity",
    icon: Shield,
    tagline: "Upholding principles when no one is watching",
    description: "Radical honesty, transparency in all professional interactions, and zero compromises on moral standards.",
    observableBehavior: "Communicates project realities truthfully, flags discrepancies early, and takes pride in principled conduct.",
    prompt: "Who does the right thing even when it requires extra effort or time?",
  },
  {
    id: "empathy",
    name: "Empathy",
    icon: Heart,
    tagline: "Respecting and elevating diverse perspectives",
    description: "Deep listening, compassion for colleagues' workloads, and fostering a psychologically safe atmosphere.",
    observableBehavior: "Listens actively in meetings, respects individual differences, and supports peers during difficult times.",
    prompt: "Who treats every single colleague—from support staff to executives—with equal dignity?",
  },
  {
    id: "accountability",
    name: "Accountability",
    icon: CheckCircle2,
    tagline: "Full ownership of commitments & deliverables",
    description: "Owning responsibilities end-to-end, admitting mistakes gracefully, and prioritizing solutions over excuses.",
    observableBehavior: "Never shifts blame; follows through on commitments and keeps stakeholders updated proactively.",
    prompt: "Who takes full responsibility when a deadline or deliverable faces obstacles?",
  },
  {
    id: "can-do",
    name: "Can-Do Attitude",
    icon: Flame,
    tagline: "Approaching challenges with optimism & grit",
    description: "Resilient problem-solving, infectious workplace energy, and an eagerness to find paths where others see dead ends.",
    observableBehavior: "Brings energy to morning standups, tackles difficult tasks enthusiastically, and rallies others.",
    prompt: "Who brings a solution-oriented smile and positive momentum into tough work weeks?",
  },
  {
    id: "punctuality",
    name: "Punctuality",
    icon: Clock,
    tagline: "Respecting collective time & promptness",
    description: "Treating everyone's calendar with honor, showing up prepared for morning devotions, and respecting deadlines.",
    observableBehavior: "Consistently prompt, minimizes waiting time for colleagues, and values time as a sacred organizational resource.",
    prompt: "Who sets an unshakeable standard of punctuality in meetings and deliverables?",
  },
];

export function ValuesBento() {
  const [activeValue, setActiveValue] = useState(VALUES[0]);

  return (
    <div className="w-full">
      {/* Interactive Value Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {VALUES.map((val) => {
          const isActive = val.id === activeValue.id;
          const Icon = val.icon;

          return (
            <button
              key={val.id}
              type="button"
              onClick={() => setActiveValue(val)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? "bg-[#091420] text-white shadow-sm scale-105"
                  : "bg-white text-[#475569] border border-[#E2E8F0] hover:border-[#091420]/50 hover:bg-[#F8FAFC]"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#D2F844]" : "text-[#334155]"}`} />
              <span>{val.name}</span>
            </button>
          );
        })}
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Active Value Showcase (Spans 7 cols) */}
        <div className="lg:col-span-7">
          <TiltCard className="h-full rounded-3xl bg-white border border-[#E2E8F0] p-8 sm:p-10 shadow-2xs">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeValue.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="flex flex-col justify-between h-full"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-[#091420] text-[#091420] flex items-center justify-center shadow-xs">
                      <activeValue.icon className="w-7 h-7" />
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#334155]">
                      <Sparkles className="w-3 h-3 text-[#D2F844]" />
                      Core Cultural Metric
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#091420] mb-2">
                    {activeValue.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155] font-semibold uppercase tracking-wider mb-4">
                    {activeValue.tagline}
                  </p>

                  <p className="text-base text-[#091420] leading-relaxed mb-6">
                    {activeValue.description}
                  </p>

                  <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] mb-6">
                    <div className="text-xs font-bold text-[#091420] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" /> Observable Workplace Behavior:
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {activeValue.observableBehavior}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <span className="italic text-[#64748B] max-w-sm">
                    &ldquo;{activeValue.prompt}&rdquo;
                  </span>
                  <span className="font-bold text-[#091420] shrink-0">
                    Evaluated in Form &rarr;
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </TiltCard>
        </div>

        {/* Side Bento Tiles (Spans 5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Tile 1: Live Peer Validation */}
          <TiltCard className="rounded-3xl bg-gradient-to-br from-[#091420] to-[#122238] text-white p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-[11px] font-bold uppercase tracking-wider mb-4">
                <Users className="w-3.5 h-3.5 text-[#D2F844]" />
                100% Peer-Nominated
              </div>
              <h4 className="text-xl font-serif font-bold text-white mb-2">
                Every Colleague Has a Voice
              </h4>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed mb-4">
                Nominations originate directly from colleagues across all departments.
                Every citation is vetted for authentic, observable daily character.
              </p>
            </div>
            <div className="text-xs font-semibold text-[#D2F844] flex items-center gap-1">
              Zero Popularity Bias &middot; Evidence-Based
            </div>
          </TiltCard>

          {/* Tile 2: Monthly Spotlight Metric */}
          <TiltCard className="rounded-3xl bg-white border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="text-xs uppercase font-bold tracking-widest text-[#334155] mb-1 block">
                Current Spotlight
              </span>
              <h4 className="text-xl font-serif font-bold text-[#091420] mb-2">
                Lead by Example
              </h4>
              <p className="text-xs text-[#475569] leading-relaxed">
                Consistency, accountability, and work ethic in action—demonstrating
                the exact standards we wish to see in everyone.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
              <span>8 Specific Criteria Pillars</span>
              <span className="text-[#091420] font-bold">13 Questions</span>
            </div>
          </TiltCard>
        </div>
      </div>
    </div>
  );
}
