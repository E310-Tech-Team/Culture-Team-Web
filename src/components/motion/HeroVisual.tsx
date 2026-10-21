"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Award, Sparkles, CheckCircle2, ShieldCheck, Heart } from "lucide-react";

export function HeroVisual() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    damping: 18,
    stiffness: 150,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), {
    damping: 18,
    stiffness: 150,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-md mx-auto perspective-1000 py-6"
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative rounded-3xl bg-white border border-[#E8DFD8] p-7 shadow-xl overflow-hidden"
      >
        {/* Subtle holographic sheen overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#6B1426]/5 via-transparent to-[#DFB743]/10 pointer-events-none" />

        {/* Card Header with Logo */}
        <div className="flex items-center justify-between pb-5 border-b border-[#E8DFD8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-white border border-[#E8DFD8] flex items-center justify-center p-0.5 shadow-2xs">
              <Image
                src="/logo.png"
                alt="Reach All Hub Limited"
                width={36}
                height={36}
                className="object-contain"
              />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-widest text-[#851C32]">
                Official Pass
              </div>
              <div className="text-xs font-serif font-bold text-[#1E1719]">
                Reach All Hub Limited
              </div>
            </div>
          </div>

          <div className="px-2.5 py-1 rounded-full bg-[#FAF0F2] border border-[#6B1426]/20 text-[10px] font-bold text-[#6B1426] uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#DFB743]" />
            2026 Edition
          </div>
        </div>

        {/* Center Champion Emblem */}
        <div className="my-6 text-center">
          <div className="relative inline-block">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#851C32] via-[#6B1426] to-[#4E0B18] text-white flex items-center justify-center mx-auto shadow-md transform hover:rotate-6 transition-transform duration-300">
              <Award className="w-10 h-10 text-[#DFB743]" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-[#DFB743] text-[#380811] flex items-center justify-center shadow-xs text-xs font-bold">
              ★
            </div>
          </div>

          <h3 className="font-serif font-bold text-xl text-[#1E1719] mt-4 mb-1">
            Culture Champion
          </h3>
          <p className="text-xs text-[#851C32] font-semibold tracking-wider uppercase">
            Lead by Example &middot; Monthly Honor
          </p>
        </div>

        {/* Live Criteria Chips */}
        <div className="space-y-2 pt-2 border-t border-[#E8DFD8]">
          <div className="flex items-center justify-between text-xs text-[#5A4E51] bg-[#FDFAF6] p-2.5 rounded-xl border border-[#E8DFD8]">
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#6B1426]" />
              Integrity &amp; Consistency
            </span>
            <span className="font-bold text-[#1E1719]">Observed</span>
          </div>

          <div className="flex items-center justify-between text-xs text-[#5A4E51] bg-[#FDFAF6] p-2.5 rounded-xl border border-[#E8DFD8]">
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#6B1426]" />
              Accountability &amp; Composure
            </span>
            <span className="font-bold text-[#1E1719]">Vetted</span>
          </div>
        </div>

        {/* Bottom Card Footer */}
        <div className="mt-5 pt-4 border-t border-[#E8DFD8] flex items-center justify-between text-[11px] text-[#7A6D71]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#6B1426]" />
            HR Culture Series
          </span>
          <span className="font-mono text-[#851C32] font-bold">
            ₦20,000 + Desk Plaque
          </span>
        </div>
      </motion.div>
    </div>
  );
}
