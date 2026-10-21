import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  Award,
  ArrowRight,
  Shield,
  HeartHandshake,
  Sparkles,
  CheckCircle2,
  Users,
  Compass,
  Vote,
  FileCheck,
  TrendingUp,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-[#E8DFD8]">
          {/* Subtle Burgundy Gradient Orbs */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#851C32]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#6B1426]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            {/* Tag Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F6E6E9] border border-[#6B1426]/20 text-[#6B1426] text-xs font-bold uppercase tracking-widest mb-6 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              Reach All Hub Limited &middot; Culture Awards 2026
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#1E1719] tracking-tight leading-[1.15] mb-6">
              Culture Champion: <br />
              <span className="text-[#6B1426] italic font-normal">
                Lead by Example
              </span>
            </h1>

            {/* Description */}
            <p className="text-lg sm:text-xl text-[#5A4E51] max-w-2xl mx-auto mb-10 leading-relaxed font-sans">
              Recognizing teammates who show up with integrity, elevate others,
              and quietly set the gold standard for our entire organization every
              single day.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/nominate"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-semibold text-base shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Award className="w-5 h-5" />
                Nominate Someone Today
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <Link
                href="#how-it-works"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white hover:bg-[#F3ECE2] text-[#1E1719] border border-[#E8DFD8] font-semibold text-base transition-colors"
              >
                How the Process Works
              </Link>
            </div>

            {/* Trust Signals */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-[#7A6D71] font-medium">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                Takes ~5–7 Minutes
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                13 Values-Driven Questions
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#6B1426]" />
                Optional Anonymous Submissions
              </div>
            </div>
          </div>
        </section>

        {/* Process Roadmap: Nomination -> Collation -> Voting */}
        <section id="how-it-works" className="py-20 bg-white border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-xs uppercase font-bold tracking-widest text-[#851C32] mb-2">
                The Journey
              </h2>
              <h3 className="text-3xl font-serif font-bold text-[#1E1719]">
                From Recognition to Coronation
              </h3>
              <p className="text-[#5A4E51] mt-3 text-sm sm:text-base">
                How our Culture Champion is nominated, verified, and elected by the team.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Step 1 */}
              <div className="relative rounded-2xl bg-[#FDFAF6] border-2 border-[#6B1426] p-8 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6B1426] text-white text-xs font-bold uppercase tracking-wider mb-5">
                    Step 1 &middot; Active Now
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#F6E6E9] text-[#6B1426] flex items-center justify-center mb-5">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <h4 className="text-xl font-serif font-bold text-[#1E1719] mb-3">
                    Team Nominations
                  </h4>
                  <p className="text-sm text-[#5A4E51] leading-relaxed">
                    Colleagues complete the 13-question nomination form to
                    highlight peers who showcase integrity, consistency, and
                    inspirational character.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E8DFD8] text-xs font-semibold text-[#6B1426]">
                  Open for all staff members &rarr;
                </div>
              </div>

              {/* Step 2 */}
              <div className="relative rounded-2xl bg-[#FDFAF6] border border-[#E8DFD8] p-8 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8DFD8] text-[#5A4E51] text-xs font-bold uppercase tracking-wider mb-5">
                    Step 2 &middot; Up Next
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#F3ECE2] text-[#851C32] flex items-center justify-center mb-5">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <h4 className="text-xl font-serif font-bold text-[#1E1719] mb-3">
                    Culture Team Collation
                  </h4>
                  <p className="text-sm text-[#5A4E51] leading-relaxed">
                    The Culture Team collates every response, identifies the
                    most frequently cited nominees, and prepares the verified
                    voting shortlist.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E8DFD8] text-xs font-medium text-[#7A6D71]">
                  Exportable records &amp; audit
                </div>
              </div>

              {/* Step 3 */}
              <div className="relative rounded-2xl bg-[#FDFAF6] border border-[#E8DFD8] p-8 shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8DFD8] text-[#5A4E51] text-xs font-bold uppercase tracking-wider mb-5">
                    Step 3 &middot; Grand Finale
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-[#F3ECE2] text-[#851C32] flex items-center justify-center mb-5">
                    <Vote className="w-6 h-6" />
                  </div>
                  <h4 className="text-xl font-serif font-bold text-[#1E1719] mb-3">
                    Organization-Wide Voting
                  </h4>
                  <p className="text-sm text-[#5A4E51] leading-relaxed">
                    This portal transitions into a live voting booth where all
                    staff vote for the final winner from the top-nominated
                    candidates.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E8DFD8] text-xs font-medium text-[#7A6D71]">
                  Celebrated at Team Townhall
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* The 7 Cultural Pillars */}
        <section className="py-20 bg-[#FAF7F2] border-b border-[#E8DFD8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-xs uppercase font-bold tracking-widest text-[#851C32] mb-2">
                What We Look For
              </h2>
              <h3 className="text-3xl font-serif font-bold text-[#1E1719]">
                The Pillars of a Culture Champion
              </h3>
              <p className="text-[#5A4E51] mt-3 text-sm sm:text-base">
                These core criteria guide the 13 questions in the nomination form.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: Shield,
                  title: "Integrity & Ethics",
                  desc: "Uncompromising honesty, doing what is right even when no one is watching, and building deep trust.",
                },
                {
                  icon: CheckCircle2,
                  title: "Unshakable Consistency",
                  desc: "Reliable, high-standard execution week after week, making them a steady pillar for the whole team.",
                },
                {
                  icon: Sparkles,
                  title: "Excellence & Work Ethic",
                  desc: "Diligence, thoroughness, and a genuine passion for high-caliber deliverables across every task.",
                },
                {
                  icon: Compass,
                  title: "Grace Under Pressure",
                  desc: "Composed, solution-oriented poise when faced with tight deadlines, unexpected obstacles, or ambiguity.",
                },
                {
                  icon: Users,
                  title: "Elevating Others",
                  desc: "Patiently mentoring peers, sharing knowledge selflessly, and cheering others on to succeed.",
                },
                {
                  icon: HeartHandshake,
                  title: "Respect & Inclusivity",
                  desc: "Treating everyone with profound dignity, active listening, and creating a psychologically safe space.",
                },
              ].map((pillar, i) => {
                const IconComponent = pillar.icon;
                return (
                  <div
                    key={i}
                    className="p-6 rounded-2xl bg-white border border-[#E8DFD8] hover:border-[#6B1426]/40 hover:shadow-md transition-all group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#F6E6E9] text-[#6B1426] flex items-center justify-center mb-4 group-hover:bg-[#6B1426] group-hover:text-white transition-colors">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <h4 className="font-serif font-bold text-lg text-[#1E1719] mb-2">
                      {pillar.title}
                    </h4>
                    <p className="text-sm text-[#5A4E51] leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Big CTA Banner */}
        <section className="py-16 md:py-24 bg-gradient-to-br from-[#6B1426] to-[#4E0B18] text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Award className="w-12 h-12 mx-auto text-[#DFB743] mb-6" />
            <h2 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight mb-4">
              Someone in our office deserves to be celebrated.
            </h2>
            <p className="text-base sm:text-lg text-white/80 max-w-xl mx-auto mb-8 leading-relaxed font-sans">
              Take a few moments to complete the 13 questions and give them the recognition they have earned.
            </p>
            <Link
              href="/nominate"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#6B1426] font-bold text-base shadow-lg transition-transform transform hover:-translate-y-0.5"
            >
              Start Nomination Form
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
