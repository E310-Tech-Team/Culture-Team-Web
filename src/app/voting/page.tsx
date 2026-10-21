"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Award, ArrowRight, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function VotingPage() {
  const [stats, setStats] = useState({ totalSubmissions: 3, uniqueNominees: 2 });

  useEffect(() => {
    fetch("/api/nominations")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.stats) {
          setStats({
            totalSubmissions: data.stats.totalSubmissions,
            uniqueNominees: data.stats.uniqueNominees,
          });
        }
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Navbar />

      <main className="flex-1 py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Phase Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F6E6E9] border border-[#6B1426]/20 text-[#6B1426] text-xs font-bold uppercase tracking-widest mb-6 shadow-2xs">
            <Clock className="w-3.5 h-3.5" />
            Phase 2: Coming Soon
          </div>

          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#1E1719] mb-4">
            Culture Champion Voting Portal
          </h1>

          <p className="text-base sm:text-lg text-[#5A4E51] max-w-xl mx-auto mb-10 leading-relaxed">
            The final voting ballot will open here once the nomination window
            closes and the Culture Team finishes collating the top candidates.
          </p>

          {/* Current Status Box */}
          <div className="bg-white rounded-3xl border border-[#E8DFD8] p-8 sm:p-10 shadow-sm text-left max-w-2xl mx-auto mb-12">
            <div className="flex items-center gap-3 pb-6 border-b border-[#E8DFD8]">
              <div className="w-12 h-12 rounded-2xl bg-[#F6E6E9] text-[#6B1426] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-serif font-bold text-[#1E1719]">
                  Phase 1 is Currently Live
                </h3>
                <p className="text-xs text-[#5A4E51]">
                  Help determine who makes it to the final ballot by submitting your nominations.
                </p>
              </div>
            </div>

            <div className="py-6 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A4E51] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Nominations Recorded So Far:
                </span>
                <span className="font-bold text-[#1E1719] font-mono text-sm">
                  {stats.totalSubmissions} Citations
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A4E51] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Unique Colleagues Nominated:
                </span>
                <span className="font-bold text-[#1E1719] font-mono text-sm">
                  {stats.uniqueNominees} Colleagues
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5A4E51] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#851C32]" />
                  Voting Ballot Launch:
                </span>
                <span className="font-semibold text-[#851C32]">
                  Following Nomination Window Close
                </span>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E8DFD8]">
              <Link
                href="/nominate"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#6B1426] hover:bg-[#4E0B18] text-white font-semibold text-sm shadow-md transition-all"
              >
                <Award className="w-4 h-4" />
                Submit a Nomination Now
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="text-xs text-[#7A6D71] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#6B1426]" />
            Managed by Reach All Hub Limited Culture Team
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
