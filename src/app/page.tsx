"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WordRotator } from "@/components/motion/WordRotator";
import { LegacyShowcase } from "@/components/motion/LegacyShowcase";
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
  Check,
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
        {/* HERO SECTION: Editorial, Authoritative with Ambient Motion               */}
        {/* ========================================================================= */}
        <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 border-b border-[#E8DFD8] overflow-hidden">
          {/* Subtle Ambient Glowing Orbs with Fluid Motion */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.08, 0.15, 0.08],
              x: [-15, 15, -15],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-10 right-1/4 w-[520px] h-[520px] bg-[#6B1426] rounded-full blur-[130px] pointer-events-none"
          />
          <motion.div
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.06, 0.12, 0.06],
              x: [15, -15, 15],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-10 left-1/4 w-[480px] h-[480px] bg-[#DFB743] rounded-full blur-[110px] pointer-events-none"
          />

          <div className="max-w-5xl mx-auto px-6 sm:px-8 text-center relative z-10">
            {/* Supertitle with Burgundy Tag Accent */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAF0F2] border border-[#6B1426]/30 text-[#6B1426] text-xs font-bold uppercase tracking-[0.25em] mb-6 shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#DFB743]" />
              Reach All Hub Limited &middot; Culture Initiative
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="text-4xl sm:text-6xl md:text-7xl font-serif font-bold text-[#1E1719] tracking-tight leading-[1.08] mb-4"
            >
              Culture Champion <br />
              <span className="italic font-normal text-[#6B1426]">of the Month</span>
            </motion.h1>

            {/* Kinetic Rotator Sub-headline */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="text-base sm:text-xl font-serif text-[#5A4E51] mb-3 flex flex-wrap items-center justify-center"
            >
              <span>Spotlighting everyday</span>
              <WordRotator />
              <span>in action.</span>
            </motion.div>

            {/* Month Theme Sub-headline */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="text-sm font-serif text-[#7A6D71] mb-8"
            >
              Celebrating core values in action &middot; Month Theme:{" "}
              <span className="font-semibold text-[#6B1426] px-2.5 py-0.5 rounded-md bg-[#FAF0F2] border border-[#6B1426]/25">
                Lead by Example
              </span>
            </motion.p>

            {/* Exact Core Aim Quote Block from Document with Rich Burgundy Accent */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4, transition: { duration: 0.25 } }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="max-w-3xl mx-auto p-8 sm:p-10 rounded-3xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/40 shadow-xs hover:shadow-md text-left mb-10 relative overflow-hidden transition-all"
            >
              <div className="absolute top-0 left-0 bottom-0 w-2 bg-gradient-to-b from-[#6B1426] via-[#851C32] to-[#4E0B18]" />

              <span className="text-[11px] font-bold uppercase tracking-widest text-[#851C32] block mb-2">
                The Goal of this Initiative
              </span>
              <blockquote className="text-base sm:text-lg font-serif italic text-[#1E1719] leading-relaxed border-l-2 border-[#6B1426] pl-4">
                &ldquo;Recognize and celebrate individuals who consistently embody our core values—Integrity,
                Empathy, Accountability, Leadership, and a Can-Do Attitude in their daily work and interactions.&rdquo;
              </blockquote>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-4 leading-relaxed font-sans">
                Each month, we spotlight one of these values and invite team members to nominate colleagues
                who have demonstrated that specific value in outstanding ways. Through this, we aim to cultivate
                a culture where values are not just words on a wall, but everyday actions we see, feel, and celebrate.
              </p>
            </motion.div>

            {/* Primary Action Row with Motion Hover */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.45 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                href="/nominate"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-[#6B1426] via-[#851C32] to-[#4E0B18] hover:from-[#851C32] hover:to-[#6B1426] text-white font-medium text-sm tracking-wide shadow-md hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>Submit a Nomination</span>
                <ArrowRight className="w-4 h-4 text-white/80" />
              </Link>

              <Link
                href="#criteria"
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-4 rounded-xl bg-white hover:bg-[#FAF0F2] text-[#6B1426] border border-[#6B1426]/30 font-medium text-sm transition-all shadow-2xs hover:border-[#6B1426]"
              >
                View Selection Criteria
              </Link>
            </motion.div>

            {/* Sub-note from Document */}
            <p className="text-xs text-[#7A6D71] mt-8 max-w-xl mx-auto leading-relaxed">
              The Culture Champion is not just someone who performs well; he or she is someone who leads by example,
              supports others, and contributes to a positive, value-driven workplace.
            </p>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* FULL-SCREEN IMMERSIVE LEGACY FRAMEWORK SHOWCASE                          */}
        {/* ========================================================================= */}
        <LegacyShowcase />

        {/* ========================================================================= */}
        {/* ORGANIZATION'S CORE VALUES WITH BURGUNDY ACCENTS & HOVER MOTION          */}
        {/* ========================================================================= */}
        <section className="py-24 sm:py-28 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-16">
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
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                    className="p-7 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/50 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group relative overflow-hidden"
                  >
                    {/* Top Burgundy Accent Line on Hover */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-transparent group-hover:bg-gradient-to-r group-hover:from-[#6B1426] group-hover:to-[#DFB743] transition-colors" />

                    <div>
                      <div className="w-12 h-12 rounded-xl bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426] flex items-center justify-center mb-5 group-hover:bg-[#6B1426] group-hover:text-white group-hover:border-[#6B1426] transition-all shadow-2xs">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-serif font-bold text-[#1E1719] mb-2 group-hover:text-[#6B1426] transition-colors">
                        {val.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5A4E51] leading-relaxed">
                        {val.definition}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#E8DFD8] text-[11px] font-semibold text-[#851C32] flex items-center gap-1 opacity-80 group-hover:opacity-100">
                      <span>Evaluated monthly</span>
                      <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform text-[#6B1426]" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* OBJECTIVES OF THE INITIATIVE                                              */}
        {/* ========================================================================= */}
        <section className="py-24 sm:py-28 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-16">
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
              {OBJECTIVES.map((obj, i) => (
                <motion.div
                  key={obj.num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8] hover:border-[#6B1426]/40 transition-all shadow-2xs hover:shadow-sm"
                >
                  <span className="font-mono text-xs font-bold text-[#851C32] px-2.5 py-0.5 rounded bg-[#FAF0F2] border border-[#6B1426]/20 mb-3 inline-block">
                    0{obj.num}
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    {obj.title}
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    {obj.desc}
                  </p>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.4 }}
                whileHover={{ y: -4 }}
                className="p-7 rounded-2xl bg-gradient-to-br from-[#6B1426] via-[#4E0B18] to-[#2D060E] text-white flex flex-col justify-between shadow-lg"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#DFB743] px-2.5 py-0.5 rounded bg-white/10 mb-3 inline-block border border-[#DFB743]/20">
                    Our Vision
                  </span>
                  <h3 className="font-serif font-bold text-xl text-white mb-2">
                    Building Together
                  </h3>
                  <p className="text-xs text-white/85 leading-relaxed font-sans">
                    Together, we’re building an environment where values thrive and people feel seen, appreciated, and inspired.
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-white/20 text-[11px] text-[#DFB743] font-semibold flex items-center justify-between">
                  <span>Reach All Hub Culture Series</span>
                  <span>&rarr;</span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SELECTION CRITERIA: LEAD BY EXAMPLE WITH INTERACTIVE TABS                 */}
        {/* ========================================================================= */}
        <section id="criteria" className="py-24 sm:py-28 bg-[#FAF7F2] border-b border-[#E8DFD8]">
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

            {/* Important Note from Document with Burgundy Tint */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto mb-14 p-6 rounded-2xl bg-[#FFF9F2] border border-[#F0DDC5] text-[#7A4100] shadow-2xs"
            >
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
            </motion.div>

            {/* Interactive 8 Criteria Explorer with Motion */}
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
                      className={`relative w-full text-left p-4 rounded-xl transition-all cursor-pointer flex items-center justify-between border ${
                        isActive
                          ? "bg-white border-[#6B1426] shadow-md text-[#1E1719] ring-1 ring-[#6B1426]/30"
                          : "bg-white/70 border-transparent hover:border-[#E8DFD8] hover:bg-white text-[#5A4E51] hover:text-[#1E1719]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                            isActive
                              ? "bg-[#6B1426] text-white"
                              : "text-[#8A7D81] bg-[#FAF7F2]"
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
                          isActive ? "text-[#6B1426] translate-x-1" : "text-[#D5C9C0]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Detailed Criteria Panel */}
              <div className="lg:col-span-7">
                <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E8DFD8] shadow-sm min-h-[380px] flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#6B1426]/5 rounded-bl-full pointer-events-none" />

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

                      <div className="p-4 rounded-xl bg-[#FAF0F2] border border-[#6B1426]/20 mb-6">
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
                    <span className="flex items-center gap-1.5 text-[#6B1426] font-medium">
                      <Sparkles className="w-3.5 h-3.5 text-[#DFB743]" />
                      Evaluated in Nomination Questionnaire
                    </span>
                    <Link
                      href="/nominate"
                      className="text-[#6B1426] font-bold hover:underline flex items-center gap-1"
                    >
                      Nominate for this criteria &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Final Selection Question Highlight in Rich Burgundy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              whileHover={{ y: -3 }}
              className="mt-14 max-w-3xl mx-auto p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-[#6B1426] via-[#851C32] to-[#4E0B18] text-white text-center shadow-xl border border-[#DFB743]/20"
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#DFB743] block mb-2">
                Final Selection Question
              </span>
              <p className="text-lg sm:text-xl font-serif italic text-white leading-relaxed">
                &ldquo;Who has most consistently demonstrated through their actions the kind of workplace culture we want everyone to follow?&rdquo;
              </p>
              <p className="text-xs text-white/80 mt-3 font-sans">
                The individual who best represents this should be considered for the Culture Champion of the Month: Lead by Example.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* NOMINATION PROCESS & TIMELINE                                             */}
        {/* ========================================================================= */}
        <section className="py-24 sm:py-28 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-16">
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
              <motion.div
                whileHover={{ y: -5 }}
                className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8] hover:border-[#6B1426]/40 transition-all shadow-2xs hover:shadow-md"
              >
                <span className="font-mono text-xs font-bold text-[#851C32] px-2.5 py-0.5 rounded bg-[#FAF0F2] border border-[#6B1426]/20 mb-3 inline-block">
                  Step 1
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                  Monthly Voting via Form
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  Each staff member will have the opportunity to vote for who they believe best exemplifies the Culture Champion
                  for the selected core value of the month. Voting is conducted through a structured nomination form.
                </p>
              </motion.div>

              <motion.div
                whileHover={{ y: -5 }}
                className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8] hover:border-[#6B1426]/40 transition-all shadow-2xs hover:shadow-md"
              >
                <span className="font-mono text-xs font-bold text-[#851C32] px-2.5 py-0.5 rounded bg-[#FAF0F2] border border-[#6B1426]/20 mb-3 inline-block">
                  Step 2
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                  Validation of Nominations
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  If the nominee with the highest votes is a team member, their nomination will be vetted by their immediate Manager.
                  If the nominee is a Manager, the nomination will be vetted by Management to ensure criteria alignment.
                </p>
              </motion.div>

              <motion.div
                whileHover={{ y: -5 }}
                className="p-7 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD8] hover:border-[#6B1426]/40 transition-all shadow-2xs hover:shadow-md"
              >
                <span className="font-mono text-xs font-bold text-[#851C32] px-2.5 py-0.5 rounded bg-[#FAF0F2] border border-[#6B1426]/20 mb-3 inline-block">
                  Step 3
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                  Tie-Breaking Procedure
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  In the event of a tie between two or more nominees, a live voting process will be conducted to determine the final winner.
                  This ensures complete transparency and collective decision-making.
                </p>
              </motion.div>
            </div>

            {/* Timeline Breakdown */}
            <div className="p-7 sm:p-8 rounded-3xl bg-[#FAF7F2] border border-[#E8DFD8]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#851C32] block mb-4">
                Selection Timeline Overview:
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-5 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/30 transition-colors shadow-2xs">
                  <div className="inline-block px-2 py-0.5 rounded bg-[#FAF0F2] text-[#6B1426] font-bold text-xs mb-2">
                    Days 1–2
                  </div>
                  <span className="text-[#5A4E51] block leading-relaxed">
                    Nomination forms are shared and completed by all staff.
                  </span>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/30 transition-colors shadow-2xs">
                  <div className="inline-block px-2 py-0.5 rounded bg-[#FAF0F2] text-[#6B1426] font-bold text-xs mb-2">
                    Days 3–4
                  </div>
                  <span className="text-[#5A4E51] block leading-relaxed">
                    Nominations reviewed and validated by the appointed committee alongside management.
                  </span>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/30 transition-colors shadow-2xs">
                  <div className="inline-block px-2 py-0.5 rounded bg-[#FAF0F2] text-[#6B1426] font-bold text-xs mb-2">
                    Day 5
                  </div>
                  <span className="text-[#5A4E51] block leading-relaxed">
                    In the event of a tie, live voting session held. Champion announced and celebrated!
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* REWARDS & RECOGNITION WITH BURGUNDY ACCENTS                               */}
        {/* ========================================================================= */}
        <section className="py-24 sm:py-28 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-2xl mx-auto text-center mb-16">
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
              <motion.div
                whileHover={{ y: -6 }}
                className="p-7 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/50 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-3xl font-serif font-bold text-[#6B1426] block mb-2">
                    &#8358;20,000
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    1. Cash Prize
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Awarded as a token of appreciation for exemplary behavior and contribution.
                  </p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -6 }}
                className="p-7 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/50 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426] flex items-center justify-center mb-4 shadow-2xs">
                    <Trophy className="w-5 h-5" />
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
              </motion.div>

              <motion.div
                whileHover={{ y: -6 }}
                className="p-7 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/50 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426] flex items-center justify-center mb-4 shadow-2xs">
                    <Users2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    3. Culture Series Speaker
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Opportunity to share their belief system and be featured as a speaker in the Culture Series training sessions twice in the office the following month.
                  </p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -6 }}
                className="p-7 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/50 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426] flex items-center justify-center mb-4 shadow-2xs">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1E1719] mb-2">
                    4. Reception Display
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    A framed photograph of the Culture Champion displayed prominently at the office reception area, updated each month to showcase the current winner.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Points Reward System Block from Document */}
            <motion.div
              whileHover={{ y: -3 }}
              className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E8DFD8] shadow-xs"
            >
              <div className="flex items-center gap-2 mb-2">
                <Gift className="w-4 h-4 text-[#DFB743]" />
                <span className="text-xs font-bold uppercase tracking-widest text-[#851C32]">
                  Continuous Recognition
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#1E1719] mb-3">
                Points Reward System
              </h3>
              <p className="text-xs sm:text-sm text-[#5A4E51] leading-relaxed mb-6">
                Points will be awarded for each nomination a staff member receives. These points will accumulate over time
                and can be redeemed at the end of the year for special prizes:
              </p>

              <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-semibold">
                <span className="px-3.5 py-1.5 rounded-lg bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426]">AirPods</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426]">Headsets</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426]">Smartwatches</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426]">Air Conditioners</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426]">TVs</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426]">Washing Machines</span>
                <span className="px-3.5 py-1.5 rounded-lg bg-[#FAF0F2] border border-[#6B1426]/20 text-[#6B1426]">and more.</span>
              </div>

              <p className="text-xs text-[#7A6D71] leading-relaxed">
                This system encourages continuous demonstration of our core values and fosters healthy competition, motivating everyone to contribute positively to our culture all year round.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CONCLUSION: EXACT TEXT FROM DOCUMENT IN DEEP BURGUNDY HERO               */}
        {/* ========================================================================= */}
        <section className="py-28 bg-gradient-to-b from-[#2A050D] via-[#1E0308] to-[#120104] text-white text-center border-t border-[#4E0B18] relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:28px_28px] opacity-30 pointer-events-none" />

          <div className="max-w-4xl mx-auto px-6 sm:px-8 relative z-10">
            <span className="text-xs uppercase tracking-[0.28em] font-semibold text-[#DFB743] block mb-4">
              Conclusion
            </span>

            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-6">
              More than just an award
            </h2>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-6 font-sans">
              The Culture Champion of the Month initiative is more than just an award, it&apos;s a strategic effort to embed our core values
              into the everyday life of our organization. By recognizing and rewarding individuals who consistently uphold our core values,
              we are shaping a workplace culture that celebrates excellence, promotes growth, and builds stronger connections across teams.
            </p>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-8 font-sans">
              This initiative gives every team member a voice, a role in shaping our culture, and an opportunity to be celebrated not just
              for what they do, but for how they do it. Together, we’re building an environment where values thrive and people feel seen, appreciated, and inspired.
            </p>

            <p className="text-xl sm:text-2xl font-serif italic text-[#DFB743] mb-10">
              &ldquo;Let’s celebrate the best of who we are, one champion at a time.&rdquo;
            </p>

            <Link
              href="/nominate"
              className="inline-flex items-center justify-center gap-3 px-10 py-4 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#6B1426] font-bold text-sm tracking-wide shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Begin Nomination Form</span>
              <ArrowRight className="w-4 h-4 text-[#6B1426]" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
