"use client";

import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WordRotator } from "@/components/motion/WordRotator";
import { LegacyShowcase } from "@/components/motion/LegacyShowcase";
import { motion } from "framer-motion";
import {
  Award,
  ArrowRight,
  Sparkles,
  Target,
  Users2,
  Trophy,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased selection:bg-[#D2F844] selection:text-[#091420]">
      <Navbar />

      <main className="flex-1">
        {/* ========================================================================= */}
        {/* HERO SECTION: Concise, High-Impact Introduction                          */}
        {/* ========================================================================= */}
        <section className="relative pt-20 pb-20 md:pt-28 md:pb-28 border-b border-slate-200 overflow-hidden bg-white">
          {/* Subtle Ambient Glowing Orbs */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.06, 0.12, 0.06],
              x: [-15, 15, -15],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-10 right-1/4 w-[520px] h-[520px] bg-[#091420] rounded-full blur-[130px] pointer-events-none"
          />
          <motion.div
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.08, 0.18, 0.08],
              x: [15, -15, 15],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-10 left-1/4 w-[480px] h-[480px] bg-[#D2F844] rounded-full blur-[120px] pointer-events-none"
          />

          <div className="max-w-4xl mx-auto px-6 sm:px-8 text-center relative z-10">
            {/* Supertitle Badge */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#091420] text-[#D2F844] text-xs font-bold uppercase tracking-[0.22em] mb-6 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D2F844]" />
              Reach All Hub Limited &middot; Culture Initiative
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="text-4xl sm:text-6xl md:text-7xl font-serif font-bold text-[#091420] tracking-tight leading-[1.08] mb-4"
            >
              Culture Champion <br />
              <span className="italic font-normal text-[#091420]">of the Month</span>
            </motion.h1>

            {/* Kinetic Rotator Sub-headline */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="text-base sm:text-xl font-serif text-slate-600 mb-6 flex flex-wrap items-center justify-center"
            >
              <span>Spotlighting everyday</span>
              <WordRotator />
              <span>in action.</span>
            </motion.div>

            {/* Clear, Concise Purpose Statement */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="text-sm sm:text-base text-slate-600 leading-relaxed font-sans max-w-2xl mx-auto mb-10"
            >
              A monthly recognition initiative celebrating colleagues who lead by example
              and embody our core values in daily work. Values are not just words on a wall—they are
              the everyday actions we see, feel, and celebrate together.
            </motion.p>

            {/* Primary Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                href="/nominate"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#D2F844] hover:bg-[#C2E834] text-[#091420] font-bold text-sm tracking-wide shadow-md hover:shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <Award className="w-4 h-4 text-[#091420]" />
                <span>Nominate a Champion</span>
                <ArrowRight className="w-4 h-4 text-[#091420]" />
              </Link>

              <Link
                href="/about"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#091420] hover:bg-[#122238] text-white border border-[#091420] font-bold text-sm transition-all shadow-xs"
              >
                <span>Read Full About Us</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* FULL-SCREEN IMMERSIVE LEGACY FRAMEWORK SHOWCASE                          */}
        {/* ========================================================================= */}
        <LegacyShowcase />

        {/* ========================================================================= */}
        {/* WHAT THIS PLATFORM ACHIEVES: Concise 3-Pillar Snapshot                    */}
        {/* ========================================================================= */}
        <section className="py-20 sm:py-24 bg-[#F8FAFC] border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-6 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs uppercase tracking-[0.24em] font-bold text-slate-500 block mb-2">
                Our Purpose
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#091420]">
                What This Initiative Achieves
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 font-sans">
                Three core objectives guiding our recognition program every month:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Pillar 1 */}
              <div className="p-7 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#091420] text-[#D2F844] flex items-center justify-center mb-5">
                    <Target className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#091420] mb-2">
                    Spotlight Living Values
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    Transforming organizational values into observable everyday actions that teams can clearly see, feel, and emulate.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-slate-500">
                  Monthly spotlight themes
                </div>
              </div>

              {/* Pillar 2 */}
              <div className="p-7 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#091420] text-[#D2F844] flex items-center justify-center mb-5">
                    <Users2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#091420] mb-2">
                    100% Peer-Nominated
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    Giving every team member an equal voice to acknowledge, appreciate, and celebrate colleagues across all departments.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-slate-500">
                  Open to all employees
                </div>
              </div>

              {/* Pillar 3 */}
              <div className="p-7 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#091420] text-[#D2F844] flex items-center justify-center mb-5">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#091420] mb-2">
                    Meaningful Rewards
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    Celebrating each winner with ₦20,000 cash, the distinguished Desk Plaque, and company-wide recognition.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-slate-500">
                  Honoring true consistency
                </div>
              </div>
            </div>

            {/* Quick Link to About Us */}
            <div className="mt-10 text-center">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#091420] hover:text-slate-600 transition-colors"
              >
                <span>Want to see full selection criteria, SOP timelines, and guidelines? Visit the About Us page</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* DIRECT NOMINATION CALL-TO-ACTION                                         */}
        {/* ========================================================================= */}
        <section className="py-16 sm:py-20 bg-[#091420] text-white relative overflow-hidden">
          <div className="max-w-4xl mx-auto px-6 sm:px-8 text-center relative z-10">
            <span className="text-xs uppercase tracking-[0.24em] font-bold text-[#D2F844] block mb-3">
              Fast &middot; Simple &middot; Meaningful
            </span>

            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mb-4 tracking-tight">
              Ready to Nominate a Champion?
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-8 max-w-xl mx-auto font-sans">
              Takes just 3–5 minutes to submit your colleague. Your nomination ensures outstanding work and positive culture never go unnoticed.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/nominate"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#D2F844] hover:bg-[#C2E834] text-[#091420] font-bold text-sm tracking-wide shadow-xl transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>Begin Nomination Form</span>
                <ArrowRight className="w-4 h-4 text-[#091420]" />
              </Link>

              <Link
                href="/about"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm transition-colors border border-white/15"
              >
                Explore About Us
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
