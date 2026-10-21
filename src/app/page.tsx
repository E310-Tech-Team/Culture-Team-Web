import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroVisual } from "@/components/motion/HeroVisual";
import { WordRotator } from "@/components/motion/WordRotator";
import { ValuesBento } from "@/components/motion/ValuesBento";
import { ProcessDraw } from "@/components/motion/ProcessDraw";
import { CitationStack } from "@/components/motion/CitationStack";
import { TiltCard } from "@/components/motion/TiltCard";
import {
  Award,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Trophy,
  Gift,
  Users2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Navbar />

      <main className="flex-1">
        {/* ========================================================================= */}
        {/* HERO SECTION: Editorial, High-Impact, 3D Tangible Pass, Word Rotator     */}
        {/* ========================================================================= */}
        <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-[#E8DFD8]">
          {/* Ambient Lighting Gradients */}
          <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#851C32]/6 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-[#C59B27]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left Column: Headlines & Actions */}
              <div className="lg:col-span-7 text-left">
                {/* Clean Editorial Kicker */}
                <div className="text-xs uppercase tracking-[0.25em] font-bold text-[#851C32] mb-3">
                  Reach All Hub Limited &middot; Culture Awards 2026
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#1E1719] tracking-tight leading-[1.12] mb-4">
                  Culture Champion <br />
                  <span className="text-[#6B1426] italic font-normal">of the Month</span>
                </h1>

                {/* Kinetic Word Rotator Headline */}
                <div className="text-lg sm:text-xl font-medium text-[#5A4E51] mb-6 flex flex-wrap items-center">
                  <span>Spotlighting everyday</span>
                  <WordRotator />
                  <span>in action.</span>
                </div>

                {/* Core Mission Quote Card */}
                <div className="bg-white/80 backdrop-blur-xs p-5 sm:p-6 rounded-2xl border border-[#E8DFD8] shadow-2xs mb-8">
                  <p className="text-sm sm:text-base text-[#1E1719] font-serif italic leading-relaxed">
                    &ldquo;Recognize and celebrate individuals who consistently embody our core values—making
                    our values not just words on a wall, but everyday actions we see, feel, and celebrate.&rdquo;
                  </p>
                  <div className="mt-3 text-xs font-semibold text-[#851C32] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#DFB743]" />
                    HR Culture Series &middot; Month Theme: Lead by Example
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
                  <Link
                    href="/nominate"
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-semibold text-base shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <Award className="w-5 h-5 text-[#DFB743]" />
                    Nominate Someone Today
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>

                  <Link
                    href="#how-it-works"
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white hover:bg-[#F3ECE2] text-[#1E1719] border border-[#E8DFD8] font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Explore Selection Process
                  </Link>
                </div>

                {/* Value Micro-Pledges */}
                <div className="flex flex-wrap items-center gap-6 text-xs text-[#7A6D71] font-medium">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                    Observable Daily Behavior
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                    ₦20,000 Cash + Rotating Plaque
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                    Annual Grand Prizes
                  </div>
                </div>
              </div>

              {/* Right Column: 3D Interactive Emblem & Pass */}
              <div className="lg:col-span-5 flex justify-center">
                <HeroVisual />
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* THE LEGACY FRAMEWORK: Restyled & Relocated Badge + 6 Pillars              */}
        {/* ========================================================================= */}
        <section className="py-16 bg-[#FAF0F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              {/* Refined Badge Placement */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E8DFD8] text-[#6B1426] text-xs font-bold uppercase tracking-widest mb-3 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#C59B27]" />
                HR Culture Series &middot; Annual Theme: LEGACY
              </div>
              <h2 className="text-3xl font-serif font-bold text-[#1E1719] mt-2">
                The LEGACY Framework
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-2 max-w-xl mx-auto leading-relaxed">
                Every discussion, culture session, and recognition centers on these six actionable attributes:
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { letter: "L", title: "Lead by Example", desc: "Setting the standard through action" },
                { letter: "E", title: "Equip Others", desc: "Sharing skills & building capacity" },
                { letter: "G", title: "Guide with Wisdom", desc: "Thoughtful decisions & mentorship" },
                { letter: "A", title: "Activate Potentials", desc: "Bringing out the best in peers" },
                { letter: "C", title: "Coach Intentionally", desc: "Patient, purposeful growth" },
                { letter: "Y", title: "Yield Results", desc: "Delivering success through others" },
              ].map((item, idx) => (
                <TiltCard
                  key={idx}
                  className="p-5 rounded-2xl bg-white border border-[#E8DFD8] text-center hover:border-[#6B1426] transition-all shadow-2xs"
                >
                  <div className="w-10 h-10 mx-auto rounded-full bg-[#6B1426] text-white font-serif font-bold text-lg flex items-center justify-center mb-2 shadow-xs">
                    {item.letter}
                  </div>
                  <h3 className="font-bold text-xs text-[#1E1719] mb-1 leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-[#7A6D71] leading-tight">
                    {item.desc}
                  </p>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* INTERACTIVE BENTO: Organization's 6 Core Values & Observables             */}
        {/* ========================================================================= */}
        <section className="py-20 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
                Our Foundation
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#1E1719] mt-1">
                Organization&apos;s Core Values
              </h2>
              <p className="text-[#5A4E51] mt-2 text-sm sm:text-base">
                Click any core value below to explore its operational metric and observable workplace behavior.
              </p>
            </div>

            <ValuesBento />
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SELECTION CRITERIA: The 8 Pillars of Lead by Example                     */}
        {/* ========================================================================= */}
        <section className="py-20 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
                What We Evaluate
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#1E1719] mt-1">
                Selection Criteria: Lead by Example
              </h2>
              <p className="text-[#5A4E51] mt-2 text-sm sm:text-base">
                The focus is on the colleague whose behavior consistently sets a positive example for others in the workplace.
              </p>
            </div>

            {/* Anti-Bias Notice */}
            <div className="mb-12 p-6 rounded-2xl bg-amber-50/80 border border-amber-200 text-[#78350F] flex flex-col sm:flex-row items-start gap-4 shadow-2xs">
              <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold text-amber-900 mb-1">
                  Important Note on Nominations:
                </p>
                <p className="leading-relaxed">
                  The Culture Champion is <strong>never a popularity contest</strong> or about who has the highest number of friends.
                  Selection is grounded strictly in <strong>consistent, observable actions</strong> that embody our values in day-to-day office life.
                </p>
              </div>
            </div>

            {/* 8 Evaluation Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  num: "1",
                  title: "Consistency",
                  q: "Does this person demonstrate the right behaviour even when no one is watching?",
                },
                {
                  num: "2",
                  title: "Accountability",
                  q: "Do they take full responsibility, admit mistakes, and focus on solutions over excuses?",
                },
                {
                  num: "3",
                  title: "Work Ethic & Discipline",
                  q: "Do they maintain high standards, manage time well, and follow through on commitments?",
                },
                {
                  num: "4",
                  title: "Attitude Under Pressure",
                  q: "Do they maintain emotional maturity, composure, and a solution-focused attitude during challenges?",
                },
                {
                  num: "5",
                  title: "Respect & People Treatment",
                  q: "Do they treat support staff, peers, and senior leaders with equal dignity and empathy?",
                },
                {
                  num: "6",
                  title: "Initiative",
                  q: "Do they take positive action and solve workplace gaps without always waiting to be told?",
                },
                {
                  num: "7",
                  title: "Growth & Learning",
                  q: "Are they intentional about self-improvement, humble, and open to constructive feedback?",
                },
                {
                  num: "8",
                  title: "Positive Influence",
                  q: "Do their actions inspire others to work with excellence and treat people better?",
                },
              ].map((item) => (
                <TiltCard
                  key={item.num}
                  className="p-5 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/50 transition-all shadow-2xs"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-[#6B1426] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {item.num}
                    </span>
                    <h3 className="font-serif font-bold text-sm text-[#1E1719]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    {item.q}
                  </p>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* PEER CITATIONS STACK: Real Peer Affirmations (PDF Prompt 04)             */}
        {/* ========================================================================= */}
        <section className="py-20 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
              In Their Colleagues&apos; Words
            </span>
            <h2 className="text-3xl font-serif font-bold text-[#1E1719] mt-1 mb-2">
              Peer Citations in Action
            </h2>
            <p className="text-xs sm:text-sm text-[#5A4E51] mb-10 max-w-lg mx-auto">
              Real examples of how team members highlight everyday character in the nomination form.
            </p>

            <CitationStack />
          </div>
        </section>

        {/* ========================================================================= */}
        {/* REWARDS & RECOGNITION: Monthly Honors & Annual Points Catalog            */}
        {/* ========================================================================= */}
        <section id="rewards" className="py-20 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
                Celebrating Excellence
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#1E1719] mt-1">
                Rewards &amp; Recognition
              </h2>
              <p className="text-[#5A4E51] mt-2 text-sm sm:text-base">
                To celebrate and incentivize outstanding demonstration of our values, the monthly champion receives:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <TiltCard className="p-6 rounded-2xl bg-white border border-[#E8DFD8] text-center flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-4">
                    <Award className="w-6 h-6 text-[#DFB743]" />
                  </div>
                  <div className="text-2xl font-serif font-bold text-[#6B1426] mb-1">
                    &#8358;20,000
                  </div>
                  <h3 className="font-bold text-sm text-[#1E1719] mb-2">
                    Cash Prize
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Awarded as a tangible token of appreciation for exemplary behavior and contributions.
                  </p>
                </div>
              </TiltCard>

              <TiltCard className="p-6 rounded-2xl bg-white border border-[#E8DFD8] text-center flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-4">
                    <Trophy className="w-6 h-6 text-[#851C32]" />
                  </div>
                  <div className="text-lg font-serif font-bold text-[#1E1719] mb-1">
                    Desk Plaque
                  </div>
                  <h3 className="font-bold text-sm text-[#1E1719] mb-2">
                    Monthly Display
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Rotated monthly on the winner&apos;s desk. Win 3 consecutive times for a permanent personalized engraved plaque!
                  </p>
                </div>
              </TiltCard>

              <TiltCard className="p-6 rounded-2xl bg-white border border-[#E8DFD8] text-center flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-4">
                    <Users2 className="w-6 h-6 text-[#851C32]" />
                  </div>
                  <div className="text-lg font-serif font-bold text-[#1E1719] mb-1">
                    Culture Speaker
                  </div>
                  <h3 className="font-bold text-sm text-[#1E1719] mb-2">
                    Training Sessions
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Featured speaker twice in the Culture Series training sessions to inspire peers.
                  </p>
                </div>
              </TiltCard>

              <TiltCard className="p-6 rounded-2xl bg-white border border-[#E8DFD8] text-center flex flex-col justify-between shadow-2xs">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6 text-[#DFB743]" />
                  </div>
                  <div className="text-lg font-serif font-bold text-[#1E1719] mb-1">
                    Reception Honor
                  </div>
                  <h3 className="font-bold text-sm text-[#1E1719] mb-2">
                    Framed Display
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Framed portrait featured prominently in the office reception area all month long.
                  </p>
                </div>
              </TiltCard>
            </div>

            {/* Annual Points Reward System Banner */}
            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-[#6B1426] to-[#4E0B18] text-white shadow-md">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-wider mb-3">
                    <Gift className="w-3.5 h-3.5 text-[#DFB743]" />
                    Points Reward System
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-2">
                    Every Citation Earns Cumulative Annual Points
                  </h3>
                  <p className="text-white/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
                    Points accumulate based on monthly nominations, redeemable at year-end for exciting grand prizes
                    such as <strong>AirPods, headsets, smartwatches, TVs, washing machines, and air conditioners</strong>!
                  </p>
                </div>

                <Link
                  href="/nominate"
                  className="shrink-0 px-7 py-4 rounded-xl bg-white text-[#6B1426] font-bold text-sm shadow-md hover:bg-[#FAF7F2] transition-colors"
                >
                  Start Nominating &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* TIMELINE & HOW IT WORKS: Step-by-Step Flow (PDF Prompt 08)                */}
        {/* ========================================================================= */}
        <section id="how-it-works" className="py-20 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-14">
              <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
                Monthly Calendar
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#1E1719] mt-1">
                The Selection Journey
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-1">
                Conducted during the first week of each new month to reflect on the previous month.
              </p>
            </div>

            <ProcessDraw />
          </div>
        </section>

        {/* ========================================================================= */}
        {/* FINAL CLOSING INVITATION                                                  */}
        {/* ========================================================================= */}
        <section className="py-20 bg-gradient-to-br from-[#6B1426] to-[#4E0B18] text-white text-center">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Award className="w-12 h-12 mx-auto text-[#DFB743] mb-6" />
            <span className="text-xs font-bold uppercase tracking-widest text-white/70 block mb-2">
              The Final Question
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-4 max-w-2xl mx-auto leading-tight">
              &ldquo;Who has most consistently demonstrated through their actions the kind of workplace culture we want everyone to follow?&rdquo;
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto mb-8 leading-relaxed font-sans">
              Let&apos;s celebrate the best of who we are, one champion at a time. Take 5 minutes to submit your nomination.
            </p>
            <Link
              href="/nominate"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#6B1426] font-bold text-base shadow-lg transition-transform transform hover:-translate-y-0.5"
            >
              Open Nomination Form
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
