"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScatteredChampionBg } from "@/components/motion/ScatteredChampionBg";
import { ArrowLeft, ArrowRight, Award, ShieldCheck, Users2 } from "lucide-react";

const COMMUNITY_AWARDS = [
  "Best Dressed Male of the Year",
  "Best Dressed Female of the Year",
  "Most Fashionable Male of the Year",
  "Most Fashionable Female of the Year",
  "Most Social Person of the Year",
  "Best Friendship Clique",
  "Most Punctual Person of the Year",
  "Most Reserved Person of the Year",
  "Mr./Mrs./Miss Eloquent",
  "Rising Star of the Year",
  "Office Celebrity",
  "Ultimate Team Player",
  "Social Media Personality of the Year",
  "Best Catchphrase of the Year",
  "Foodie of the Year",
];

export default function AwardsInformationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased selection:bg-[#D2F844] selection:text-[#091420]">
      <Navbar />

      <main className="flex-1 py-8 sm:py-14 md:py-20 relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 md:px-8 relative">
          <ScatteredChampionBg />

          <div className="max-w-5xl mx-auto relative z-10">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#091420] transition-colors mb-8"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to overview
            </Link>

            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <div className="h-1.5 bg-[#D2F844]" />
              <div className="bg-[#091420] text-white p-6 sm:p-9 md:p-12">
                <span className="text-[11px] uppercase tracking-[0.24em] font-bold text-[#D2F844]">
                  End-of-Year Awards
                </span>
                <h1 className="mt-2 text-3xl sm:text-5xl font-serif font-bold tracking-tight">
                  Celebrate leadership. Celebrate community.
                </h1>
                <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-slate-300">
                  Reach All Hub Limited will recognize the people who live the LEGACY framework
                  and the personalities that make our office community special.
                </p>
              </div>

              <div className="p-5 sm:p-8 md:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <article className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                    <div className="w-11 h-11 rounded-xl bg-[#091420] text-[#D2F844] flex items-center justify-center mb-5">
                      <Award className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-serif font-bold text-[#091420]">LEGACY Culture Champion</h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      The flagship award for colleagues who consistently lead by example,
                      equip others, guide with wisdom, activate potential, coach intentionally,
                      and yield results.
                    </p>
                  </article>

                  <article className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                    <div className="w-11 h-11 rounded-xl bg-[#091420] text-[#D2F844] flex items-center justify-center mb-5">
                      <Users2 className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-serif font-bold text-[#091420]">Community Awards</h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Fifteen staff-voted categories celebrating friendships, personalities,
                      punctuality, style, team spirit, and memorable office moments.
                    </p>
                  </article>
                </div>

                <div className="mt-8">
                  <div className="flex items-end justify-between gap-4 mb-5">
                    <div>
                      <span className="text-xs uppercase tracking-widest font-bold text-slate-500">
                        15 Categories
                      </span>
                      <h2 className="mt-1 text-2xl font-serif font-bold text-[#091420]">
                        Staff-voted community awards
                      </h2>
                    </div>
                    <Link href="/about" className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-[#091420]">
                      View all criteria <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {COMMUNITY_AWARDS.map((award, index) => (
                      <div key={award} className="p-4 rounded-xl border border-slate-200 bg-white flex items-center gap-3">
                        <span className="font-mono text-[10px] font-bold text-[#091420] px-2 py-1 rounded bg-[#D2F844]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#091420]">
                          {award}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 p-5 rounded-2xl border border-slate-200 bg-slate-50 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#091420] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#091420]">Participation guidelines</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Nominate with genuine appreciation, never at someone&apos;s expense.
                      Gender-specific categories must be followed, and awards have no effect on
                      HR appraisals, promotions, or salaries.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  <Link href="/voting" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#091420] text-white text-sm font-bold">
                    Submit a nomination <ArrowRight className="w-4 h-4 text-[#D2F844]" />
                  </Link>
                  <Link href="/" className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl bg-slate-100 border border-slate-200 text-[#091420] text-sm font-bold">
                    Return to Home
                  </Link>
                </div>
              </div>
            </motion.section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
