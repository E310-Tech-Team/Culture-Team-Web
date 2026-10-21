"use client";

import { motion } from "framer-motion";
import { FileCheck, ShieldCheck, Vote, Trophy, ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "01",
    days: "Days 1–2",
    title: "Team Nominations",
    desc: "Every staff member completes the 13-question nomination form to highlight peers who showcase integrity, consistency, and positive leadership.",
    status: "Active Now",
    isCurrent: true,
    icon: FileCheck,
  },
  {
    step: "02",
    days: "Days 3–4",
    title: "Vetting & Validation",
    desc: "Nominations are collated by the Culture Team and vetted by immediate Managers or Management to confirm alignment with criteria.",
    status: "Step 2",
    isCurrent: false,
    icon: ShieldCheck,
  },
  {
    step: "03",
    days: "Day 5",
    title: "Live Voting (If Tied)",
    desc: "In the event of a tie among top-voted candidates, a transparent organization-wide live vote is conducted to elect the winner.",
    status: "Step 3",
    isCurrent: false,
    icon: Vote,
  },
  {
    step: "04",
    days: "End of Week",
    title: "Coronation & Rewards",
    desc: "The Culture Champion is announced with the ₦20,000 cash prize, desk plaque, reception frame, and training session platform.",
    status: "Finale",
    isCurrent: false,
    icon: Trophy,
  },
];

export function ProcessDraw() {
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
        {STEPS.map((s, idx) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.12, duration: 0.4 }}
              className={`p-6 rounded-3xl border transition-all flex flex-col justify-between relative ${
                s.isCurrent
                  ? "bg-white border-2 border-[#6B1426] shadow-md ring-4 ring-[#6B1426]/5"
                  : "bg-white/80 border-[#E8DFD8] hover:border-[#6B1426]/40 hover:bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs font-bold text-[#851C32] px-2.5 py-1 rounded-lg bg-[#FAF0F2]">
                    {s.step} &middot; {s.days}
                  </span>

                  {s.isCurrent ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#6B1426] text-white text-[10px] font-bold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DFB743] animate-pulse" />
                      Active Now
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#8A7D81]">
                      {s.status}
                    </span>
                  )}
                </div>

                <div className="w-12 h-12 rounded-2xl bg-[#F6E6E9] text-[#6B1426] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>

                <h4 className="font-serif font-bold text-lg text-[#1E1719] mb-2">
                  {s.title}
                </h4>
                <p className="text-xs text-[#5A4E51] leading-relaxed">
                  {s.desc}
                </p>
              </div>

              <div className="mt-6 pt-3 border-t border-[#E8DFD8] text-[11px] font-semibold text-[#6B1426] flex items-center justify-between">
                <span>Phase {idx + 1}</span>
                {idx < STEPS.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-[#8A7D81]" />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
