"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WordRotator } from "@/components/motion/WordRotator";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  ArrowRight,
  Shield,
  Heart,
  Clock,
  Compass,
  Gift,
  Flame,
  Calendar,
  Trophy,
  AlertCircle,
  CheckCircle2,
  Users2,
  ChevronRight,
  Sparkles,
} from "lucide-react";

const CORE_VALUES = [
  {
    name: "Leadership",
    icon: Compass,
    definition: "Inspiring, guiding, and supporting colleagues regardless of formal title or position.",
  },
  {
    name: "Integrity",
    icon: Shield,
    definition: "Upholding honesty, transparency, and strong moral principles in all interactions.",
  },
  {
    name: "Empathy",
    icon: Heart,
    definition: "Understanding and respecting the diverse perspectives and feelings of colleagues and stakeholders.",
  },
  {
    name: "Accountability",
    icon: CheckCircle2,
    definition: "Taking full ownership of individual and collective commitments, decisions, and deliverables.",
  },
  {
    name: "Can-Do Attitude",
    icon: Flame,
    definition: "Approaching challenges with optimism, resilience, and a solution-driven mindset.",
  },
  {
    name: "Punctuality",
    icon: Clock,
    definition: "Demonstrating respect for time, commitment to promptness, and reliability in all duties and meetings.",
  },
];

const SELECTION_CRITERIA = [
  {
    number: "01",
    title: "Consistency",
    question: "Does this person consistently demonstrate the right behaviour, even when no one is watching?",
    elaboration:
      "The nominee should not only demonstrate positive behaviour occasionally. Their actions should show consistency in their work ethic, attitude, communication, and interactions with others.",
  },
  {
    number: "02",
    title: "Accountability",
    question: "Does this person take responsibility for their actions and work?",
    elaboration:
      "The nominee should demonstrate accountability by owning their responsibilities, admitting mistakes when necessary, and focusing on solutions rather than excuses or blame.",
  },
  {
    number: "03",
    title: "Work Ethic and Discipline",
    question: "Does this person demonstrate the standard of work they expect from others?",
    elaboration:
      "Consider how the individual approaches their responsibilities, manages their time, follows through on commitments, and maintains quality in their work.",
  },
  {
    number: "04",
    title: "Attitude Under Pressure",
    question: "Does this person maintain a positive and solution-focused attitude, especially during challenges?",
    elaboration:
      "The nominee should demonstrate emotional maturity by responding thoughtfully, remaining professional under pressure, and avoiding behaviour that negatively affects the team.",
  },
  {
    number: "05",
    title: "Respect and People Treatment",
    question: "Does this person treat colleagues with respect regardless of their role or position?",
    elaboration:
      "The nominee should demonstrate kindness, empathy, professionalism, and respect in their communication and interactions with others. A good example is reflected not only in how a person treats senior management, but also in how they treat colleagues, support staff, and everyone around them.",
  },
  {
    number: "06",
    title: "Initiative",
    question: "Does this person take positive action without always waiting to be told?",
    elaboration:
      "Consider whether the nominee identifies problems, suggests solutions, takes responsibility, and contributes beyond the minimum required of them.",
  },
  {
    number: "07",
    title: "Growth and Openness to Learning",
    question: "Does this person demonstrate a willingness to learn and improve?",
    elaboration:
      "The nominee should be open to feedback, willing to improve, and intentional about personal and professional growth. A person who leads by example understands that they must continue growing themselves.",
  },
  {
    number: "08",
    title: "Positive Influence",
    question: "Does this person's behaviour positively influence the people around them?",
    elaboration:
      "This is the overall measure of the month's theme. Consider whether the person's actions inspire others to: Be more responsible, Work with excellence, Treat people better, Take initiative, Maintain a positive attitude, Grow and improve.",
  },
];

const OBJECTIVES = [
  {
    num: "1",
    title: "Promote Core Values",
    desc: "Reinforce and bring awareness to our organizational values by recognizing individuals who exemplify them.",
  },
  {
    num: "2",
    title: "Encourage Positive Behavior",
    desc: "Inspire employees to embody behaviors that reflect the culture we want to nurture across teams and departments.",
  },
  {
    num: "3",
    title: "Foster Cross-Team Recognition",
    desc: "Create opportunities for team members to acknowledge and celebrate one another, even across different departments or locations.",
  },
  {
    num: "4",
    title: "Boost Morale and Motivation",
    desc: "Increase employee engagement and satisfaction by recognizing and appreciating contributions that may otherwise go unnoticed.",
  },
  {
    num: "5",
    title: "Strengthen a Culture of Excellence",
    desc: "Build a work environment where high standards, value-driven actions, and leadership at all levels are encouraged and celebrated.",
  },
];

export default function HomePage() {
  const [activeCriterion, setActiveCriterion] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1719] antialiased selection:bg-[#6B1426] selection:text-[#FAF7F2]">
      <Navbar />

      <main className="flex-1">
        {/* ========================================================================= */}
        {/* HERO SECTION: Editorial, Authoritative, Minimalist Prestige              */}
        {/* ========================================================================= */}
        <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 border-b border-[#E8DFD8]">
          <div className="max-w-5xl mx-auto px-6 sm:px-8 text-center">
            {/* Supertitle */}
            <p className="text-xs uppercase tracking-[0.28em] font-semibold text-[#851C32] mb-5">
              Reach All Hub Limited &middot; Culture Initiative
            </p>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif font-bold text-[#1E1719] tracking-tight leading-[1.08] mb-4">
              Culture Champion <br />
              <span className="italic font-normal text-[#6B1426]">of the Month</span>
            </h1>

            {/* Kinetic Rotator Sub-headline */}
            <div className="text-base sm:text-xl font-serif text-[#5A4E51] mb-3 flex flex-wrap items-center justify-center">
              <span>Spotlighting everyday</span>
              <WordRotator />
              <span>in action.</span>
            </div>

            {/* Month Theme Sub-headline */}
            <p className="text-sm font-serif text-[#7A6D71] mb-8">
              Celebrating core values in action &middot; Month Theme: <span className="font-semibold text-[#1E1719]">Lead by Example</span>
            </p>

            {/* Exact Core Aim Quote Block from Document */}
            <div className="max-w-3xl mx-auto p-8 rounded-2xl bg-white border border-[#E8DFD8] shadow-xs text-left mb-10">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#851C32] block mb-2">
                The Goal of this Initiative
              </span>
              <blockquote className="text-base sm:text-lg font-serif italic text-[#1E1719] leading-relaxed border-l-2 border-[#6B1426] pl-4">
                &ldquo;Recognize and celebrate individuals who consistently embody our core values—Integrity,
                Empathy, Accountability, Leadership, and a Can-Do Attitude in their daily work and interactions.&rdquo;
              </blockquote>
              <p className="text-xs text-[#5A4E51] mt-4 leading-relaxed font-sans">
                Each month, we spotlight one of these values and invite team members to nominate colleagues
                who have demonstrated that specific value in outstanding ways. Through this, we aim to cultivate
                a culture where values are not just words on a wall, but everyday actions we see, feel, and celebrate.
              </p>
            </div>

            {/* Primary Action Row */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/nominate"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-medium text-sm tracking-wide shadow-xs transition-colors"
              >
                <span>Submit a Nomination</span>
                <ArrowRight className="w-4 h-4 text-white/80" />
              </Link>

              <Link
                href="#criteria"
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 rounded-xl bg-white hover:bg-[#F3ECE2] text-[#1E1719] border border-[#E8DFD8] font-medium text-sm transition-colors"
              >
                View Selection Criteria
              </Link>
            </div>

            {/* Sub-note from Document */}
            <p className="text-xs text-[#7A6D71] mt-8 max-w-xl mx-auto leading-relaxed">
              The Culture Champion is not just someone who performs well; he or she is someone who leads by example,
              supports others, and contributes to a positive, value-driven workplace.
            </p>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* ANNUAL THEME: LEGACY FRAMEWORK                                            */}
        {/* ========================================================================= */}
        <section className="py-20 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <span className="text-xs uppercase tracking-[0.24em] font-semibold text-[#851C32] block mb-2">
                Annual Focus &amp; Theme
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719]">
                The LEGACY Framework
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-3 leading-relaxed">
                This calendar year, our overarching theme is LEGACY. Every discussion, module, and team action
                centers around key actionable attributes representing the updated acronym:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              {[
                { letter: "L", title: "Lead by example", desc: "Setting the standard through authentic conduct" },
                { letter: "E", title: "Equip others", desc: "Building capacity and sharing knowledge" },
                { letter: "G", title: "Guide with wisdom", desc: "Thoughtful, grounded decision making" },
                { letter: "A", title: "Activate potentials", desc: "Nurturing latent talents across teams" },
                { letter: "C", title: "Coach intentionally", desc: "Purposeful, patient colleague development" },
                { letter: "Y", title: "Yield results through others", desc: "Achieving collective excellence together" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8] flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block text-2xl font-serif font-bold text-[#6B1426] mb-2">
                      {item.letter}
                    </span>
                    <h3 className="text-xs font-bold text-[#1E1719] mb-1.5 leading-tight">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-[#5A4E51] leading-relaxed mt-2 pt-2 border-t border-[#E8DFD8]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* ORGANIZATION'S CORE VALUES                                                */}
        {/* ========================================================================= */}
        <section className="py-20 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <span className="text-xs uppercase tracking-[0.24em] font-semibold text-[#851C32] block mb-2">
                Foundational Metrics
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719]">
                Organization&apos;s Core Values
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-3 leading-relaxed">
                Our workplace culture and operational metrics are anchored on six core values:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CORE_VALUES.map((val, idx) => {
                const Icon = val.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl bg-white border border-[#E8DFD8] shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-[#FAF0F2] text-[#6B1426] flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-serif font-bold text-[#1E1719] mb-2">
                        {val.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5A4E51] leading-relaxed">
                        {val.definition}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* OBJECTIVES OF THE INITIATIVE                                              */}
        {/* ========================================================================= */}
        <section className="py-20 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <span className="text-xs uppercase tracking-[0.24em] font-semibold text-[#851C32] block mb-2">
                Purpose &amp; Alignment
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719]">
                Strategic Objectives
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-3 leading-relaxed">
                The Culture Champion of the Month initiative is designed to:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {OBJECTIVES.map((obj) => (
                <div
                  key={obj.num}
                  className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]"
                >
                  <span className="font-mono text-xs font-bold text-[#851C32] mb-3 block">
                    0{obj.num}.
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    {obj.title}
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    {obj.desc}
                  </p>
                </div>
              ))}

              <div className="p-6 rounded-2xl bg-[#6B1426] text-white flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-white/70 mb-3 block">
                    Our Vision
                  </span>
                  <h3 className="font-serif font-bold text-lg text-white mb-2">
                    Building Together
                  </h3>
                  <p className="text-xs text-white/80 leading-relaxed">
                    Together, we’re building an environment where values thrive and people feel seen, appreciated, and inspired.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/20 text-[11px] text-[#DFB743] font-semibold">
                  Reach All Hub Culture Series
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SELECTION CRITERIA: LEAD BY EXAMPLE                                       */}
        {/* ========================================================================= */}
        <section id="criteria" className="py-24 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <span className="text-xs uppercase tracking-[0.24em] font-semibold text-[#851C32] block mb-2">
                Month Theme: Lead by Example
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719]">
                Selection Criteria
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-3 leading-relaxed">
                For this month, the Culture Champion should be someone who consistently demonstrates positive leadership
                through their actions. The focus is not necessarily on who has the highest position or who speaks the most.
                The focus is on the person whose behaviour consistently sets a positive example for others in the workplace.
              </p>
            </div>

            {/* Important Note from Document */}
            <div className="max-w-3xl mx-auto mb-14 p-6 rounded-2xl bg-[#FFF9F2] border border-[#F0DDC5] text-[#7A4100]">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#B85C00] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm leading-relaxed">
                  <p className="font-bold text-[#572E00] mb-1 uppercase tracking-wider text-xs">
                    Important Note
                  </p>
                  <p className="mb-2">
                    The Culture Champion should <strong>not simply be the most popular person in the office</strong> or
                    the person with the highest number of friends.
                  </p>
                  <p className="text-xs text-[#7A4100]">
                    The selection should be based on <strong>consistent, observable behaviour</strong>. The goal is to recognise
                    someone whose actions genuinely reflect the lessons taught during the month and whose example contributes positively to the workplace culture.
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive 8 Criteria Explorer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Numbered Selector */}
              <div className="lg:col-span-5 space-y-2">
                {SELECTION_CRITERIA.map((crit, idx) => {
                  const isActive = idx === activeCriterion;
                  return (
                    <button
                      key={crit.number}
                      type="button"
                      onClick={() => setActiveCriterion(idx)}
                      className={`w-full text-left p-4 rounded-xl transition-all cursor-pointer flex items-center justify-between border ${
                        isActive
                          ? "bg-white border-[#6B1426] shadow-xs text-[#1E1719]"
                          : "bg-white/60 border-transparent hover:border-[#E8DFD8] text-[#5A4E51] hover:text-[#1E1719]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`font-mono text-xs font-bold ${isActive ? "text-[#6B1426]" : "text-[#8A7D81]"}`}>
                          {crit.number}
                        </span>
                        <span className="text-xs font-semibold">
                          {crit.title}
                        </span>
                      </div>
                      <ChevronRight className={`w-4 h-4 transition-transform ${isActive ? "text-[#6B1426] translate-x-0.5" : "text-[#D5C9C0]"}`} />
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Detailed Criteria Panel */}
              <div className="lg:col-span-7">
                <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E8DFD8] shadow-xs min-h-[380px] flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCriterion}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="font-mono text-xs font-bold text-[#851C32] block mb-2">
                        Criterion {SELECTION_CRITERIA[activeCriterion].number} of 08
                      </span>

                      <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E1719] mb-4">
                        {SELECTION_CRITERIA[activeCriterion].title}
                      </h3>

                      <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E8DFD8] mb-6">
                        <p className="text-sm font-medium text-[#6B1426] leading-snug">
                          &ldquo;{SELECTION_CRITERIA[activeCriterion].question}&rdquo;
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-[#5A4E51] leading-relaxed">
                        {SELECTION_CRITERIA[activeCriterion].elaboration}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="pt-6 border-t border-[#E8DFD8] flex items-center justify-between text-xs text-[#7A6D71] mt-6">
                    <span>Evaluated in Nomination Questionnaire</span>
                    <Link
                      href="/nominate"
                      className="text-[#6B1426] font-semibold hover:underline flex items-center gap-1"
                    >
                      Nominate for this criteria &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Final Selection Question Highlight */}
            <div className="mt-14 max-w-3xl mx-auto p-8 rounded-2xl bg-[#6B1426] text-white text-center shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-widest text-white/70 block mb-2">
                Final Selection Question
              </span>
              <p className="text-lg sm:text-xl font-serif italic text-white leading-relaxed">
                &ldquo;Who has most consistently demonstrated through their actions the kind of workplace culture we want everyone to follow?&rdquo;
              </p>
              <p className="text-xs text-white/80 mt-3">
                The individual who best represents this should be considered for the Culture Champion of the Month: Lead by Example.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* NOMINATION PROCESS & TIMELINE                                             */}
        {/* ========================================================================= */}
        <section className="py-20 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <span className="text-xs uppercase tracking-[0.24em] font-semibold text-[#851C32] block mb-2">
                Standard Operating Procedure
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719]">
                Nomination Process &amp; Timeline
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-3 leading-relaxed">
                The selection process for the Culture Champion of the Month takes place during the first week of each new month,
                allowing reflection on the previous month&apos;s activities.
              </p>
            </div>

            {/* 3 Step Process from Document */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]">
                <span className="font-mono text-xs font-bold text-[#851C32] block mb-2">
                  Step 1
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                  Monthly Voting via Form
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  Each staff member will have the opportunity to vote for who they believe best exemplifies the Culture Champion
                  for the selected core value of the month. Voting is conducted through a structured nomination form.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]">
                <span className="font-mono text-xs font-bold text-[#851C32] block mb-2">
                  Step 2
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                  Validation of Nominations
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  If the nominee with the highest votes is a team member, their nomination will be vetted by their immediate Manager.
                  If the nominee is a Manager, the nomination will be vetted by Management to ensure criteria alignment.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]">
                <span className="font-mono text-xs font-bold text-[#851C32] block mb-2">
                  Step 3
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                  Tie-Breaking Procedure
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  In the event of a tie between two or more nominees, a live voting process will be conducted to determine the final winner.
                  This ensures complete transparency and collective decision-making.
                </p>
              </div>
            </div>

            {/* Timeline Breakdown */}
            <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#851C32] block mb-4">
                Selection Timeline Overview:
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-white border border-[#E8DFD8]">
                  <strong className="text-[#1E1719] block mb-1">Days 1–2:</strong>
                  <span className="text-[#5A4E51]">Nomination forms are shared and completed by all staff.</span>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#E8DFD8]">
                  <strong className="text-[#1E1719] block mb-1">Days 3–4:</strong>
                  <span className="text-[#5A4E51]">Nominations reviewed and validated by the appointed committee alongside management.</span>
                </div>
                <div className="p-4 rounded-xl bg-white border border-[#E8DFD8]">
                  <strong className="text-[#1E1719] block mb-1">Day 5:</strong>
                  <span className="text-[#5A4E51]">In the event of a tie, live voting session held. Champion announced and celebrated!</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* REWARDS & RECOGNITION & POINTS REWARD SYSTEM                              */}
        {/* ========================================================================= */}
        <section className="py-24 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-14">
              <span className="text-xs uppercase tracking-[0.24em] font-semibold text-[#851C32] block mb-2">
                Incentives &amp; Honors
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719]">
                Rewards &amp; Recognition
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-3 leading-relaxed">
                To celebrate and incentivize outstanding demonstration of our core values, the Culture Champion of the Month receives:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <div className="p-6 rounded-2xl bg-white border border-[#E8DFD8] shadow-xs flex flex-col justify-between">
                <div>
                  <span className="text-2xl font-serif font-bold text-[#6B1426] block mb-2">
                    &#8358;20,000
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    1. Cash Prize
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Awarded as a token of appreciation for exemplary behavior and contribution.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#E8DFD8] shadow-xs flex flex-col justify-between">
                <div>
                  <div className="w-8 h-8 rounded-lg bg-[#FAF0F2] text-[#6B1426] flex items-center justify-center mb-3">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    2. Plaque Display
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    A generic plaque bearing the title &ldquo;Culture Champion of the Month&rdquo; placed on the winner&apos;s desk for the whole month (rotated monthly).
                  </p>
                  <p className="text-[11px] text-[#851C32] font-semibold mt-2 pt-2 border-t border-[#E8DFD8]">
                    Win 3 consecutive times: Awarded a unique personalized plaque engraved with their name.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#E8DFD8] shadow-xs flex flex-col justify-between">
                <div>
                  <div className="w-8 h-8 rounded-lg bg-[#FAF0F2] text-[#6B1426] flex items-center justify-center mb-3">
                    <Users2 className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    3. Culture Series Speaker
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Opportunity to share their belief system and be featured as a speaker in the Culture Series training sessions twice in the office the following month.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#E8DFD8] shadow-xs flex flex-col justify-between">
                <div>
                  <div className="w-8 h-8 rounded-lg bg-[#FAF0F2] text-[#6B1426] flex items-center justify-center mb-3">
                    <Award className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    4. Reception Display
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    A framed photograph of the Culture Champion displayed prominently at the office reception area, updated each month to showcase the current winner.
                  </p>
                </div>
              </div>
            </div>

            {/* Points Reward System Block from Document */}
            <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E8DFD8] shadow-xs">
              <span className="text-xs font-bold uppercase tracking-widest text-[#851C32] block mb-2">
                Continuous Recognition
              </span>
              <h3 className="text-2xl font-serif font-bold text-[#1E1719] mb-3">
                Points Reward System
              </h3>
              <p className="text-xs sm:text-sm text-[#5A4E51] leading-relaxed mb-4">
                In addition to the monthly recognition, points will be awarded to nominees based on the number of nominations they receive each month.
                These points will accumulate throughout the year, allowing employees to redeem them for exciting prizes such as:
              </p>

              <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-semibold text-[#1E1719]">
                <span className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DFD8]">AirPods</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DFD8]">Headsets</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DFD8]">Smartwatches</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DFD8]">Air Conditioners</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DFD8]">TVs</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DFD8]">Washing Machines</span>
                <span className="px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8DFD8]">and more.</span>
              </div>

              <p className="text-xs text-[#7A6D71] leading-relaxed">
                This system encourages continuous demonstration of our core values and fosters healthy competition, motivating everyone to contribute positively to our culture all year round.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CONCLUSION: EXACT TEXT FROM DOCUMENT                                     */}
        {/* ========================================================================= */}
        <section className="py-24 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-4xl mx-auto px-6 sm:px-8 text-center">
            <span className="text-xs uppercase tracking-[0.24em] font-semibold text-[#851C32] block mb-4">
              Conclusion
            </span>

            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1E1719] mb-6">
              More than just an award
            </h2>

            <p className="text-sm sm:text-base text-[#5A4E51] leading-relaxed mb-6 font-sans">
              The Culture Champion of the Month initiative is more than just an award, it&apos;s a strategic effort to embed our core values
              into the everyday life of our organization. By recognizing and rewarding individuals who consistently uphold our core values,
              we are shaping a workplace culture that celebrates excellence, promotes growth, and builds stronger connections across teams.
            </p>

            <p className="text-sm sm:text-base text-[#5A4E51] leading-relaxed mb-8 font-sans">
              This initiative gives every team member a voice, a role in shaping our culture, and an opportunity to be celebrated not just
              for what they do, but for how they do it. Together, we’re building an environment where values thrive and people feel seen, appreciated, and inspired.
            </p>

            <p className="text-xl sm:text-2xl font-serif italic text-[#6B1426] mb-10">
              &ldquo;Let’s celebrate the best of who we are, one champion at a time.&rdquo;
            </p>

            <Link
              href="/nominate"
              className="inline-flex items-center justify-center gap-3 px-10 py-4 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-medium text-sm tracking-wide shadow-xs transition-colors"
            >
              <span>Begin Nomination Form</span>
              <ArrowRight className="w-4 h-4 text-white/80" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
