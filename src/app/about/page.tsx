"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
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
  Check,
} from "lucide-react";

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

export default function AboutPage() {
  const [activeCriterion, setActiveCriterion] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased selection:bg-[#D2F844] selection:text-[#091420]">
      <Navbar />

      <main className="flex-1">
        {/* ========================================================================= */}
        {/* ABOUT HERO HEADER - PURE WHITE BACKGROUND                                */}
        {/* ========================================================================= */}
        <section className="bg-white text-slate-900 pt-12 pb-14 sm:pt-20 sm:pb-24 md:pt-24 md:pb-28 border-b border-slate-200 relative overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-5xl mx-auto px-6 sm:px-8 text-center relative z-10"
          >
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-black text-[#091420] tracking-tight leading-[1.1] mb-4 sm:mb-5">
              About the <br />
              <span className="underline decoration-[#D2F844] decoration-4 underline-offset-8">
                Culture Initiative
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto font-sans">
              The strategic vision, standard operating procedures, selection criteria, and recognition structure
              behind the Culture Champion of the Month initiative.
            </p>
          </motion.div>
        </section>

        {/* ========================================================================= */}
        {/* THE GOAL & STRATEGIC OBJECTIVES                                           */}
        {/* ========================================================================= */}
        <section className="py-14 sm:py-20 md:py-24 bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
            {/* The Goal & Recognition Spotlight - 2 Column Editorial Lockup */}
            <motion.div
              initial={{ opacity: 0, y: 35, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-5xl mx-auto rounded-3xl bg-[#F8FAFC] border border-slate-200 mb-16 overflow-hidden shadow-xs hover:shadow-md transition-shadow grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-7 p-5 sm:p-8 md:p-10 flex flex-col justify-between relative">
                <div className="absolute top-0 left-0 bottom-0 w-2 bg-[#D2F844]" />

                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#091420] block mb-3">
                    The Goal of this Initiative
                  </span>
                  <blockquote className="text-lg sm:text-xl font-serif italic text-[#091420] leading-relaxed border-l-2 border-[#091420] pl-4 mb-4">
                    &ldquo;Recognize and celebrate individuals who consistently embody our core values—Integrity,
                    Empathy, Accountability, Leadership, and a Can-Do Attitude in their daily work and interactions.&rdquo;
                  </blockquote>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    Each month, we spotlight one of these values and invite team members to nominate colleagues
                    who have demonstrated that specific value in outstanding ways. Through this, we aim to cultivate
                    a culture where values are not just words on a wall, but everyday actions we see, feel, and celebrate.
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-200 flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#D2F844] shadow-xs" />
                  <span className="text-xs font-semibold text-slate-600">
                    Lead by Example &middot; Monthly Recognition Standard
                  </span>
                </div>
              </div>

              {/* Editorial Spotlight Image: African Culture Champion Recognition */}
              <div className="lg:col-span-5 relative min-h-[300px] sm:min-h-[380px] bg-slate-900 overflow-hidden group">
                <Image
                  src="/images/culture-champion-spotlight.jpg"
                  alt="African Culture Champion receiving recognition award"
                  fill
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091420]/80 via-transparent to-black/20 pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-[#091420]/80 backdrop-blur-md border border-white/10 text-white flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#D2F844] block">
                      Culture Champion
                    </span>
                    <span className="text-xs font-serif font-bold text-white">
                      Celebrated in Reception &amp; All-Hands
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Strategic Objectives Header */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl mx-auto text-center mb-14"
            >
              <span className="text-xs uppercase tracking-widest font-bold text-slate-500 block mb-2">
                Purpose &amp; Alignment
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#091420]">
                Strategic Objectives
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2">
                The Culture Champion of the Month initiative is designed to:
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {OBJECTIVES.map((obj, i) => (
                <motion.div
                  key={obj.num}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="p-7 rounded-2xl bg-[#F8FAFC] border border-slate-200 hover:border-slate-300 transition-colors shadow-2xs hover:shadow-sm"
                >
                  <span className="font-mono text-xs font-bold text-[#091420] px-2.5 py-1 rounded bg-[#D2F844] mb-3 inline-block">
                    0{obj.num}
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#091420] mb-2">
                    {obj.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    {obj.desc}
                  </p>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="p-7 rounded-2xl bg-[#091420] text-white flex flex-col justify-between shadow-lg border border-[#1E2D42]"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#D2F844] px-2.5 py-0.5 rounded bg-white/10 mb-3 inline-block">
                    Our Vision
                  </span>
                  <h3 className="font-serif font-bold text-lg text-white mb-2">
                    Building Together
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    Together, we’re building an environment where values thrive and people feel seen, appreciated, and inspired.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-700 text-[11px] text-[#D2F844] font-semibold flex items-center justify-between">
                  <span>Reach All Hub Culture Series</span>
                  <span>&rarr;</span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 6 CORE VALUES OVERVIEW                                                   */}
        {/* ========================================================================= */}
        <section className="py-14 sm:py-20 md:py-24 bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14"
            >
              <div>
                <span className="text-xs uppercase tracking-[0.24em] font-bold text-slate-500 block mb-2">
                  Foundational Metrics
                </span>
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#091420]">
                  Organization&apos;s Core Values
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-2">
                  Our workplace culture and operational metrics are anchored on six core values:
                </p>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {CORE_VALUES.map((val, idx) => {
                const Icon = val.icon;
                return (
                  <motion.div
                    key={val.name}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className="p-7 rounded-2xl bg-[#F8FAFC] border border-slate-200 hover:border-slate-300 transition-colors shadow-2xs hover:shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#091420] flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-serif font-bold text-[#091420] mb-2">
                        {val.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                        {val.definition}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-200 text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                      <span>Evaluated monthly</span>
                      <Link
                        href="/nominate"
                        className="text-[#091420] font-bold hover:underline flex items-center gap-0.5"
                      >
                        Nominate &rarr;
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SELECTION CRITERIA: LEAD BY EXAMPLE WITH INTERACTIVE EXPLORER             */}
        {/* ========================================================================= */}
        <section id="criteria" className="py-14 sm:py-20 md:py-24 bg-[#F8FAFC] border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl mx-auto text-center mb-14"
            >
              <span className="text-xs uppercase tracking-widest font-bold text-slate-500 block mb-2">
                Month Theme: Lead by Example
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#091420]">
                Selection Criteria
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
                For this month, the Culture Champion should be someone who consistently demonstrates positive leadership
                through their actions. The focus is not necessarily on who has the highest position or who speaks the most.
                The focus is on the person whose behaviour consistently sets a positive example for others in the workplace.
              </p>
            </motion.div>

            {/* Strategic Feature: Observable Workplace Excellence */}
            <motion.div
              initial={{ opacity: 0, y: 35, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-5xl mx-auto mb-14 rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow grid grid-cols-1 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-5 relative h-64 sm:h-80 w-full overflow-hidden group">
                <Image
                  src="/images/culture-values-excellence.jpg"
                  alt="African Corporate Professional Demonstrating Workplace Excellence"
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091420]/80 via-transparent to-transparent lg:hidden" />
              </div>

              <div className="lg:col-span-7 p-5 sm:p-7 md:p-9 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      SOP Standard #3 &middot; Objective Culture Benchmark
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#091420] leading-snug mb-3">
                    Ground Selection in Observable Action, Not Popularity
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans mb-3">
                    The Culture Champion should <strong className="text-[#091420]">not simply be the most popular person in the office</strong> or the colleague with the most social connections.
                  </p>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    Selection is strictly grounded in <strong className="text-[#091420]">consistent, observable behaviour</strong>. The goal is to celebrate someone whose daily actions genuinely reflect our core values and actively uplift team performance.
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-700">
                    Evaluated against 8 core operational criteria below &darr;
                  </span>
                  <span className="font-mono font-bold text-[#091420]">
                    100% Peer Assessed
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Interactive 8 Criteria Explorer */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Column: Numbered Selector */}
              <div className="lg:col-span-5 space-y-2">
                {SELECTION_CRITERIA.map((crit, idx) => {
                  const isActive = idx === activeCriterion;
                  return (
                    <button
                      key={crit.number}
                      type="button"
                      onClick={() => setActiveCriterion(idx)}
                      className={`relative w-full text-left p-4 rounded-xl transition-all cursor-pointer flex items-center justify-between border ${
                        isActive
                          ? "bg-[#091420] border-[#091420] text-white shadow-md ring-1 ring-[#091420]"
                          : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                            isActive
                              ? "bg-[#D2F844] text-[#091420]"
                              : "text-slate-500 bg-slate-100"
                          }`}
                        >
                          {crit.number}
                        </span>
                        <span className="text-xs font-semibold">
                          {crit.title}
                        </span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${
                          isActive ? "text-[#D2F844] translate-x-1" : "text-slate-400"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Detailed Criteria Panel */}
              <div className="lg:col-span-7">
                <div className="p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm min-h-0 sm:min-h-[380px] flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCriterion}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="font-mono text-xs font-bold text-slate-500 block mb-2">
                        Criterion {SELECTION_CRITERIA[activeCriterion].number} of 08
                      </span>

                      <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#091420] mb-4">
                        {SELECTION_CRITERIA[activeCriterion].title}
                      </h3>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 mb-6">
                        <p className="text-sm font-semibold text-[#091420] leading-snug">
                          &ldquo;{SELECTION_CRITERIA[activeCriterion].question}&rdquo;
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                        {SELECTION_CRITERIA[activeCriterion].elaboration}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 mt-6">
                    <span className="text-slate-700 font-medium">
                      Evaluated in Nomination Questionnaire
                    </span>
                    <Link
                      href="/nominate"
                      className="text-[#091420] font-bold hover:underline flex items-center gap-1"
                    >
                      Nominate for this criteria &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Final Selection Question Highlight */}
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mt-14 max-w-3xl mx-auto p-8 sm:p-10 rounded-3xl bg-[#091420] text-white text-center shadow-xl border border-slate-800"
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#D2F844] block mb-2">
                Final Selection Question
              </span>
              <p className="text-lg sm:text-xl font-serif italic text-white leading-relaxed">
                &ldquo;Who has most consistently demonstrated through their actions the kind of workplace culture we want everyone to follow?&rdquo;
              </p>
              <p className="text-xs text-slate-300 mt-3 font-sans">
                The individual who best represents this should be considered for the Culture Champion of the Month: Lead by Example.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* NOMINATION PROCESS & TIMELINE (SOP)                                       */}
        {/* ========================================================================= */}
        <section className="py-16 sm:py-24 md:py-32 bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl mx-auto text-center mb-16 sm:mb-20"
            >
              <span className="text-xs sm:text-sm uppercase tracking-[0.25em] font-bold text-slate-500 block mb-3">
                Standard Operating Procedure
              </span>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#091420] tracking-tight mb-4">
                Nomination Process &amp; Timeline
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed font-sans max-w-2xl mx-auto">
                The selection process for the Culture Champion of the Month takes place during the first week of each new month,
                allowing reflection on the previous month&apos;s activities.
              </p>
            </motion.div>

            {/* 3 Step Process: Significantly Bigger, Bolder, and More Prominent */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Step 1 */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="p-8 sm:p-10 rounded-3xl bg-[#F8FAFC] border border-slate-200 shadow-xs hover:shadow-lg hover:border-[#091420]/30 transition-all flex flex-col justify-between group"
              >
                <div>
                  <span className="font-mono text-sm sm:text-base font-extrabold text-[#091420] px-4 py-1.5 rounded-xl bg-[#D2F844] mb-6 inline-block shadow-xs tracking-wide">
                    Step 1
                  </span>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#091420] mb-3 tracking-tight">
                    Monthly Voting via Form
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-sans">
                    Each staff member will have the opportunity to vote for who they believe best exemplifies the Culture Champion
                    for the selected core value of the month. Voting is conducted through a structured nomination form.
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-slate-200 text-xs font-semibold text-slate-500 flex items-center justify-between">
                  <span>Company-wide participation</span>
                  <span className="text-[#091420] font-bold group-hover:translate-x-1 transition-transform">&rarr;</span>
                </div>
              </motion.div>

              {/* Step 2 */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="p-8 sm:p-10 rounded-3xl bg-[#F8FAFC] border border-slate-200 shadow-xs hover:shadow-lg hover:border-[#091420]/30 transition-all flex flex-col justify-between group"
              >
                <div>
                  <span className="font-mono text-sm sm:text-base font-extrabold text-[#091420] px-4 py-1.5 rounded-xl bg-[#D2F844] mb-6 inline-block shadow-xs tracking-wide">
                    Step 2
                  </span>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#091420] mb-3 tracking-tight">
                    Validation of Nominations
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-sans">
                    If the nominee with the highest votes is a team member, their nomination will be vetted by their immediate Manager.
                    If the nominee is a Manager, the nomination will be vetted by Management to ensure criteria alignment.
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-slate-200 text-xs font-semibold text-slate-500 flex items-center justify-between">
                  <span>Managerial &amp; committee vetting</span>
                  <span className="text-[#091420] font-bold group-hover:translate-x-1 transition-transform">&rarr;</span>
                </div>
              </motion.div>

              {/* Step 3 */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="p-8 sm:p-10 rounded-3xl bg-[#F8FAFC] border border-slate-200 shadow-xs hover:shadow-lg hover:border-[#091420]/30 transition-all flex flex-col justify-between group"
              >
                <div>
                  <span className="font-mono text-sm sm:text-base font-extrabold text-[#091420] px-4 py-1.5 rounded-xl bg-[#D2F844] mb-6 inline-block shadow-xs tracking-wide">
                    Step 3
                  </span>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#091420] mb-3 tracking-tight">
                    Tie-Breaking Protocol
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-sans">
                    In the event of a tie, the Culture Committee will review the nominations and vote to determine the final winner,
                    ensuring fairness and integrity in the outcome.
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-slate-200 text-xs font-semibold text-slate-500 flex items-center justify-between">
                  <span>Transparent resolution</span>
                  <span className="text-[#091420] font-bold group-hover:translate-x-1 transition-transform">&rarr;</span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* REWARDS & RECOGNITION                                                     */}
        {/* ========================================================================= */}
        <section className="py-14 sm:py-20 md:py-24 bg-[#F8FAFC] border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl mx-auto text-center mb-16"
            >
              <span className="text-xs uppercase tracking-widest font-bold text-slate-500 block mb-2">
                Incentives &amp; Honors
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#091420]">
                Rewards &amp; Recognition
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
                To celebrate and incentivize outstanding demonstration of our core values, the Culture Champion of the Month receives:
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="p-7 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="text-2xl sm:text-3xl font-mono font-black text-[#091420] bg-[#D2F844] px-3.5 py-1 rounded-xl inline-block mb-3 shadow-xs border border-[#C2E834]">
                    &#8358;20,000
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#091420] mb-2">
                    1. Cash Prize
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    Awarded as a token of appreciation for exemplary behavior and contribution.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="p-7 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#091420] flex items-center justify-center mb-4">
                    <Trophy className="w-5 h-5 text-[#091420]" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#091420] mb-2">
                    2. Plaque Display
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    A generic plaque bearing the title &ldquo;Culture Champion of the Month&rdquo; placed on the winner&apos;s desk for the whole month (rotated monthly).
                  </p>
                  <p className="text-[11px] text-[#091420] font-bold mt-2 pt-2 border-t border-slate-100">
                    Win 3 consecutive times: Awarded a unique personalized plaque engraved with their name.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="p-7 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#091420] flex items-center justify-center mb-4">
                    <Users2 className="w-5 h-5 text-[#091420]" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#091420] mb-2">
                    3. Culture Series Speaker
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    Opportunity to share their belief system and be featured as a speaker in the Culture Series training sessions twice in the office the following month.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="p-7 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#091420] flex items-center justify-center mb-4">
                    <Award className="w-5 h-5 text-[#091420]" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#091420] mb-2">
                    4. Reception Display
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    A framed photograph of the Culture Champion displayed prominently at the office reception area, updated each month to showcase the current winner.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Points Reward System Block from Document */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-xs hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center gap-2 mb-2">
                <Gift className="w-4 h-4 text-[#091420]" />
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  Continuous Recognition
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#091420] mb-3">
                Points Reward System
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 font-sans">
                Points will be awarded for each nomination a staff member receives. These points will accumulate over time
                and can be redeemed at the end of the year for special prizes:
              </p>

              <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-semibold">
                <span className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-[#091420] border border-slate-200">AirPods</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-[#091420] border border-slate-200">Headsets</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-[#091420] border border-slate-200">Smartwatches</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-[#091420] border border-slate-200">Air Conditioners</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-[#091420] border border-slate-200">TVs</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-[#091420] border border-slate-200">Washing Machines</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-[#091420] border border-slate-200">and more.</span>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                This system encourages continuous demonstration of our core values and fosters healthy competition, motivating everyone to contribute positively to our culture all year round.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CONCLUSION: EXACT TEXT FROM DOCUMENT IN DARK MIDNIGHT HERO               */}
        {/* ========================================================================= */}
        <section className="py-16 sm:py-24 bg-[#091420] text-white text-center border-t border-[#1E2D42] relative overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-4xl mx-auto px-6 sm:px-8 relative z-10"
          >
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-6">
              More than just an award
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 font-sans">
              The Culture Champion of the Month initiative is more than just an award, it&apos;s a strategic effort to embed our core values
              into the everyday life of our organization. By recognizing and rewarding individuals who consistently uphold our core values,
              we are shaping a workplace culture that celebrates excellence, promotes growth, and builds stronger connections across teams.
            </p>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-8 font-sans">
              This initiative gives every team member a voice, a role in shaping our culture, and an opportunity to be celebrated not just
              for what they do, but for how they do it. Together, we’re building an environment where values thrive and people feel seen, appreciated, and inspired.
            </p>

            <p className="text-xl sm:text-2xl font-serif italic text-[#D2F844] mb-10">
              &ldquo;Let’s celebrate the best of who we are, one champion at a time.&rdquo;
            </p>

            <Link
              href="/nominate"
              className="inline-flex items-center justify-center gap-3 px-10 py-4 rounded-xl bg-[#D2F844] hover:bg-[#C2E834] text-[#091420] font-bold text-sm tracking-wide shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Begin Nomination Form</span>
              <ArrowRight className="w-4 h-4 text-[#091420]" />
            </Link>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
