"use client";

import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WordRotator } from "@/components/motion/WordRotator";
import { LegacyShowcase } from "@/components/motion/LegacyShowcase";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Award,
  ArrowRight,
  Target,
  Users2,
  Trophy,
  ChevronRight,
} from "lucide-react";

export default function HomePage() {
  const { scrollY } = useScroll();
  const heroParallaxY = useTransform(scrollY, [0, 700], ["0%", "16%"]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased selection:bg-[#D2F844] selection:text-[#091420]">
      <Navbar />

      <main className="flex-1">
        {/* ========================================================================= */}
        {/* HERO SECTION: Concise, High-Impact Introduction with Smooth Depth        */}
        {/* ========================================================================= */}
        <section
          className="relative min-h-[calc(100vh-4rem)] min-h-[calc(100svh-4rem)] sm:min-h-[calc(100vh-5rem)] sm:min-h-[calc(100svh-5rem)] flex flex-col justify-center py-12 sm:py-20 md:py-24 border-b border-[#1E2D42] overflow-hidden bg-[#091420] bg-cover bg-center"
          style={{ backgroundImage: "url('/images/hero-african-team.jpg')" }}
        >
          {/* Full Screen Background Image with Smooth Parallax Depth */}
          <motion.div
            style={{ y: heroParallaxY }}
            className="absolute inset-0 z-0 scale-105"
          >
            <Image
              src="/images/hero-african-team.jpg"
              alt="Reach All Hub Culture Team collaborating in modern office"
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover object-center"
            />
            {/* Smooth, subtle full-screen dimming scrim for optimal readability without any boxed card */}
            <div className="absolute inset-0 bg-[#091420]/55" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#091420]/75 via-transparent to-[#091420]/85" />
          </motion.div>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 md:px-8 text-center relative z-10">

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="flex flex-col items-center justify-center mb-6 text-center"
            >
              {/* Culture Champion - Crisp White with Subtle Shadow on Cinematic Background */}
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-serif font-black text-white tracking-[-0.03em] leading-tight select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] break-words sm:whitespace-nowrap">
                Culture Champion
              </h1>

              {/* Sophisticated Editorial Lockup */}
              <div className="flex items-center justify-center gap-3 sm:gap-5 mt-2 sm:mt-3">
                <div className="w-8 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#D2F844]/60" />
                <div className="flex items-baseline gap-2 sm:gap-2.5">
                  <span className="font-serif italic text-xl sm:text-2xl md:text-3xl text-slate-100 font-light tracking-wide drop-shadow-sm">
                    of the
                  </span>
                  <span className="text-xs sm:text-sm md:text-base font-sans uppercase tracking-[0.3em] font-extrabold text-[#D2F844] drop-shadow-sm">
                    Month
                  </span>
                </div>
                <div className="w-8 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#D2F844]/60" />
              </div>
            </motion.div>

            {/* Kinetic Rotator Sub-headline */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="text-base sm:text-xl font-serif text-slate-200 mb-6 flex flex-wrap items-center justify-center drop-shadow-sm"
            >
              <span>Spotlighting everyday</span>
              <WordRotator />
              <span>in action.</span>
            </motion.div>

            {/* Clear, Concise Purpose Statement */}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
              className="text-sm sm:text-base text-slate-100 leading-relaxed font-sans max-w-2xl mx-auto mb-10 drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]"
            >
              A monthly recognition initiative celebrating colleagues who lead by example
              and embody our core values in daily work. Values are not just words on a wall—they are
              the everyday actions we see, feel, and celebrate together.
            </motion.p>

            {/* Primary Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                href="/nominate"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#D2F844] hover:bg-[#C2E834] text-[#091420] font-bold text-sm tracking-wide shadow-[0_0_25px_rgba(210,248,68,0.35)] hover:shadow-[0_0_35px_rgba(210,248,68,0.5)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <Award className="w-4 h-4 text-[#091420]" />
                <span>Nominate a Champion</span>
                <ArrowRight className="w-4 h-4 text-[#091420]" />
              </Link>

              <Link
                href="/about"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md font-bold text-sm transition-all shadow-xs"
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
        <section className="py-14 sm:py-20 md:py-24 bg-[#F8FAFC] border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="text-center max-w-2xl mx-auto mb-14"
            >
              <span className="text-xs uppercase tracking-[0.24em] font-bold text-slate-500 block mb-2">
                Our Purpose
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#091420]">
                What This Initiative Achieves
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 font-sans">
                Three core objectives guiding our recognition program every month:
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Pillar 1 */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="p-7 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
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
              </motion.div>

              {/* Pillar 2 */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="p-7 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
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
              </motion.div>

              {/* Pillar 3 */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.65, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -5, transition: { duration: 0.25 } }}
                className="p-7 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#091420] text-[#D2F844] flex items-center justify-center mb-5">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#091420] mb-2">
                    Meaningful Rewards
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
                    Celebrating each winner with{" "}
                    <span className="inline-flex items-center px-2.5 py-0.5 my-0.5 rounded-lg bg-[#D2F844] text-[#091420] font-mono font-black text-sm tracking-tight shadow-xs border border-[#C2E834]">
                      ₦20,000 cash
                    </span>
                    , the{" "}
                    <span className="font-serif font-bold italic text-[#091420] bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 underline decoration-[#D2F844] decoration-2 underline-offset-2">
                      distinguished Desk Plaque
                    </span>
                    , and company-wide recognition.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-slate-500">
                  Honoring true consistency
                </div>
              </motion.div>
            </div>

            {/* Strategic Feature: Peer Recognition in Action with Viewport Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow grid grid-cols-1 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-6 relative h-52 sm:h-72 md:h-80 w-full overflow-hidden group">
                <Image
                  src="/images/team-recognition-celebration.jpg"
                  alt="African Corporate Team Applauding a Colleague"
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091420]/70 via-transparent to-transparent lg:hidden" />
              </div>

              <div className="lg:col-span-6 p-5 sm:p-8 md:p-10 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#091420] tracking-tight mb-3">
                    Values Are Celebrated When They Are Seen
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans mb-6">
                    Real culture is built through the everyday moments we share. Every month, we come together to celebrate our Culture Champion with the distinguished Desk Plaque, a ₦20,000 cash honorarium, and cross-departmental acclaim in the office reception and company all-hands.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link
                    href="/nominate"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#091420] hover:bg-[#1E2D42] text-white font-bold text-xs tracking-wide transition-all shadow-xs"
                  >
                    <span>Nominate a Colleague</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#D2F844]" />
                  </Link>
                  <Link
                    href="/about#criteria"
                    className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#091420] font-semibold text-xs transition-colors border border-slate-200"
                  >
                    Review Selection Criteria
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Quick Link to About Us */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-10 text-center"
            >
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#091420] hover:text-slate-600 transition-colors group"
              >
                <span>Want to see full selection criteria, SOP timelines, and guidelines? Visit the About Us page</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* DIRECT NOMINATION CALL-TO-ACTION                                         */}
        {/* ========================================================================= */}
        <section
          className="py-12 sm:py-16 md:py-20 text-white relative overflow-hidden bg-[#091420] bg-cover bg-center"
          style={{ backgroundImage: "url('/images/culture-champion-spotlight.jpg')" }}
        >
          {/* Subtle Background Image of African Culture Champion Recognition */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/culture-champion-spotlight.jpg"
              alt="Reach All Hub Culture Recognition"
              fill
              unoptimized
              sizes="100vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-[#091420]/80" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091420] via-transparent to-[#091420]/80" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 text-center relative z-10"
          >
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
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
