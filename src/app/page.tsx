import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  Award,
  ArrowRight,
  Shield,
  Heart,
  Sparkles,
  CheckCircle2,
  Clock,
  Compass,
  Gift,
  Flame,
  Calendar,
  Users2,
  Trophy,
  AlertCircle,
  HelpCircle,
  TrendingUp,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-14 pb-20 md:pt-24 md:pb-28 border-b border-[#E8DFD8]">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#851C32]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#6B1426]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            {/* Elegant Subtitle Kicker */}
            <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#851C32] mb-3">
              Reach All Hub Limited &middot; Culture Awards 2026
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#1E1719] tracking-tight leading-[1.15] mb-4">
              Culture Champion of the Month
            </h1>
            <p className="text-xl sm:text-2xl font-serif italic text-[#6B1426] mb-8">
              Month Spotlight: Lead by Example
            </p>

            {/* Core Mission Quote */}
            <div className="max-w-3xl mx-auto bg-white/70 backdrop-blur-xs p-6 sm:p-7 rounded-2xl border border-[#E8DFD8] shadow-2xs mb-8">
              <p className="text-base sm:text-lg text-[#1E1719] font-medium italic leading-relaxed">
                &ldquo;Recognize and celebrate individuals who consistently embody our core values
                in their daily work and interactions—making our values not just words on a wall,
                but everyday actions we see, feel, and celebrate.&rdquo;
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#5A4E51] max-w-2xl mx-auto mb-10 leading-relaxed font-sans">
              The Culture Champion is not simply someone with high technical output; they are someone
              who leads by example, supports others, and contributes to a positive, value-driven workplace.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/nominate"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-semibold text-base shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Award className="w-5 h-5 text-[#DFB743]" />
                Nominate a Colleague
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <Link
                href="#rewards"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white hover:bg-[#F3ECE2] text-[#1E1719] border border-[#E8DFD8] font-semibold text-base transition-colors"
              >
                <Trophy className="w-4 h-4 text-[#851C32]" />
                View Champion Rewards &amp; Prizes
              </Link>
            </div>

            {/* Quick Guiding Principles */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-[#7A6D71] font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                Observable Daily Behavior
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                Open to All Departments
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                Verified &amp; Vetted Process
              </div>
            </div>
          </div>
        </section>

        {/* Annual Theme Banner: LEGACY */}
        <section className="py-16 bg-[#FAF0F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              {/* Refined Badge Placement */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E8DFD8] text-[#6B1426] text-xs font-bold uppercase tracking-widest mb-3 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-[#C59B27]" />
                HR Culture Series &middot; Annual Theme: LEGACY
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E1719] mt-2">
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
                { letter: "G", title: "Guide with Wisdom", desc: "Thoughtful decisions and mentorship" },
                { letter: "A", title: "Activate Potentials", desc: "Bringing out the best in peers" },
                { letter: "C", title: "Coach Intentionally", desc: "Patient, purposeful growth" },
                { letter: "Y", title: "Yield Results", desc: "Delivering success through others" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white border border-[#E8DFD8] text-center hover:border-[#6B1426] transition-all"
                >
                  <div className="w-10 h-10 mx-auto rounded-full bg-[#6B1426] text-white font-serif font-bold text-lg flex items-center justify-center mb-2">
                    {item.letter}
                  </div>
                  <h3 className="font-bold text-xs text-[#1E1719] mb-1 leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-[#7A6D71] leading-tight">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The 6 Core Organizational Values */}
        <section className="py-16 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
                Our Foundation
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#1E1719] mt-1">
                Organization&apos;s Core Values
              </h2>
              <p className="text-[#5A4E51] mt-2 text-sm sm:text-base">
                Anchoring our workplace culture, relationships, and operational metrics.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: Compass,
                  name: "Leadership",
                  summary: "Inspiring, guiding, and supporting colleagues regardless of formal title or position.",
                },
                {
                  icon: Shield,
                  name: "Integrity",
                  summary: "Upholding honesty, transparency, and strong moral principles in all interactions.",
                },
                {
                  icon: Heart,
                  name: "Empathy",
                  summary: "Understanding and respecting the diverse perspectives and feelings of colleagues and stakeholders.",
                },
                {
                  icon: CheckCircle2,
                  name: "Accountability",
                  summary: "Taking full ownership of individual and collective commitments, decisions, and deliverables.",
                },
                {
                  icon: Flame,
                  name: "Can-Do Attitude",
                  summary: "Approaching challenges with optimism, resilience, and a solution-driven mindset.",
                },
                {
                  icon: Clock,
                  name: "Punctuality",
                  summary: "Demonstrating respect for time, commitment to promptness, and reliability in all duties and meetings.",
                },
              ].map((val, i) => {
                const IconComponent = val.icon;
                return (
                  <div
                    key={i}
                    className="p-6 rounded-2xl bg-[#FDFAF6] border border-[#E8DFD8] hover:border-[#6B1426]/50 hover:bg-white hover:shadow-md transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F6E6E9] text-[#6B1426] flex items-center justify-center mb-4 group-hover:bg-[#6B1426] group-hover:text-white transition-colors">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif font-bold text-lg text-[#1E1719] mb-2">
                      {val.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5A4E51] leading-relaxed">
                      {val.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Selection Criteria: Lead by Example */}
        <section className="py-20 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
                What We Measure This Month
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#1E1719] mt-1">
                Selection Criteria: Lead by Example
              </h2>
              <p className="text-[#5A4E51] mt-2 text-sm sm:text-base">
                Focus is on the person whose behavior consistently sets a positive example for others in the workplace.
              </p>
            </div>

            {/* Important Guidance Alert */}
            <div className="mb-12 p-6 rounded-2xl bg-amber-50/80 border border-amber-200 text-[#78350F] flex flex-col sm:flex-row items-start gap-4">
              <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold text-amber-900 mb-1">
                  Important Note on Nominations:
                </p>
                <p className="leading-relaxed">
                  The Culture Champion should <strong>not simply be the most popular person in the office</strong> or
                  the person with the highest number of friends. Selection must be based on
                  <strong> consistent, observable behavior</strong> that genuinely reflects our values in action.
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
                <div
                  key={item.num}
                  className="p-5 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/40 transition-all shadow-2xs"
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
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Rewards & Recognition Section */}
        <section id="rewards" className="py-20 bg-white border-b border-[#E8DFD8]">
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
              {/* Reward 1 */}
              <div className="p-6 rounded-2xl bg-[#FDFAF6] border border-[#E8DFD8] text-center flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-full bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-4">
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
              </div>

              {/* Reward 2 */}
              <div className="p-6 rounded-2xl bg-[#FDFAF6] border border-[#E8DFD8] text-center flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-full bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-4">
                    <Trophy className="w-6 h-6 text-[#851C32]" />
                  </div>
                  <div className="text-lg font-serif font-bold text-[#1E1719] mb-1">
                    Desk Plaque
                  </div>
                  <h3 className="font-bold text-sm text-[#1E1719] mb-2">
                    Monthly Display
                  </h3>
                  <p className="text-xs text-[#5A4E51] leading-relaxed">
                    Rotated monthly on the winner&apos;s desk. Win 3 consecutive times to receive a permanent personalized engraved plaque!
                  </p>
                </div>
              </div>

              {/* Reward 3 */}
              <div className="p-6 rounded-2xl bg-[#FDFAF6] border border-[#E8DFD8] text-center flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-full bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-4">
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
              </div>

              {/* Reward 4 */}
              <div className="p-6 rounded-2xl bg-[#FDFAF6] border border-[#E8DFD8] text-center flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-full bg-[#F6E6E9] text-[#6B1426] mx-auto flex items-center justify-center mb-4">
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
              </div>
            </div>

            {/* Annual Points Reward System Banner */}
            <div className="p-8 rounded-3xl bg-gradient-to-r from-[#6B1426] to-[#4E0B18] text-white">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-wider mb-3">
                    <Gift className="w-3.5 h-3.5 text-[#DFB743]" />
                    Points Reward System
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-white mb-2">
                    Every Nomination Earns Cumulative Points
                  </h3>
                  <p className="text-white/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
                    Points accumulate based on monthly nominations, redeemable at year-end for exciting grand prizes
                    such as <strong>AirPods, headsets, smartwatches, TVs, washing machines, and air conditioners</strong>!
                  </p>
                </div>

                <Link
                  href="/nominate"
                  className="shrink-0 px-6 py-3.5 rounded-xl bg-white text-[#6B1426] font-bold text-sm shadow-md hover:bg-[#FAF7F2] transition-colors"
                >
                  Nominate &amp; Award Points &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Selection Timeline */}
        <section className="py-16 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-12">
              <span className="text-xs uppercase font-bold tracking-widest text-[#851C32]">
                Monthly Calendar
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E1719] mt-1">
                Selection Timeline
              </h2>
              <p className="text-xs sm:text-sm text-[#5A4E51] mt-1">
                Conducted during the first week of each new month to reflect on the previous month.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-white border border-[#E8DFD8] relative">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#6B1426] text-white text-[11px] font-bold uppercase mb-3">
                  Days 1–2
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-1">
                  Staff Nominations
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  Nomination form shared and completed by all staff members across every department.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#E8DFD8] relative">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8DFD8] text-[#6B1426] text-[11px] font-bold uppercase mb-3">
                  Days 3–4
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-1">
                  Committee Review &amp; Validation
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  Nominations vetted with immediate managers and executive management to verify criteria alignment.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#E8DFD8] relative">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8DFD8] text-[#6B1426] text-[11px] font-bold uppercase mb-3">
                  Day 5
                </span>
                <h3 className="font-serif font-bold text-base text-[#1E1719] mb-1">
                  Tie-Break Vote &amp; Celebration
                </h3>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  In case of a tie, a transparent live vote is held. Winner announced and celebrated organization-wide!
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final Selection Question & Call to Action */}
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
