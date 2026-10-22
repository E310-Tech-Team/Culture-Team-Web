"use client";

import { motion } from "framer-motion";

interface LetterConfig {
  char: string;
  order: string;
  top: string;
  left?: string;
  right?: string;
  baseRotate: number;
  floatY: number;
  duration: number;
  delay: number;
}

const CHAMPION_LETTERS: LetterConfig[] = [
  { char: "C", order: "01", top: "5%", left: "3%", baseRotate: -8, floatY: -10, duration: 4.8, delay: 0 },
  { char: "H", order: "02", top: "14%", right: "4%", baseRotate: 7, floatY: 12, duration: 5.2, delay: 0.3 },
  { char: "A", order: "03", top: "27%", left: "4%", baseRotate: 10, floatY: -14, duration: 4.5, delay: 0.6 },
  { char: "M", order: "04", top: "40%", right: "3%", baseRotate: -6, floatY: 10, duration: 5.6, delay: 0.9 },
  { char: "P", order: "05", top: "53%", left: "3%", baseRotate: -11, floatY: -12, duration: 4.9, delay: 1.2 },
  { char: "I", order: "06", top: "66%", right: "5%", baseRotate: 9, floatY: 14, duration: 4.3, delay: 1.5 },
  { char: "O", order: "07", top: "79%", left: "4%", baseRotate: 6, floatY: -10, duration: 5.4, delay: 1.8 },
  { char: "N", order: "08", top: "91%", right: "4%", baseRotate: -8, floatY: 12, duration: 5.0, delay: 2.1 },
];

export function ScatteredChampionBg() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
    >
      {/* Dynamic Ambient Background Dots */}
      <div className="absolute inset-0 bg-[radial-gradient(#0914200a_1px,transparent_1px)] [background-size:32px_32px]" />

      {/* Scattered Interactive Letters */}
      {CHAMPION_LETTERS.map((item) => (
        <motion.div
          key={item.order}
          drag
          dragSnapToOrigin
          dragElastic={0.25}
          dragConstraints={{ left: -50, right: 50, top: -50, bottom: 50 }}
          style={{
            top: item.top,
            left: item.left,
            right: item.right,
          }}
          initial={{ opacity: 0, scale: 0.85, rotate: item.baseRotate }}
          animate={{
            opacity: 1,
            scale: 1,
            rotate: [item.baseRotate - 2, item.baseRotate + 2, item.baseRotate - 2],
            y: [0, item.floatY, 0],
          }}
          transition={{
            opacity: { duration: 0.8, delay: item.delay },
            scale: { duration: 0.8, delay: item.delay },
            rotate: { duration: item.duration * 1.5, repeat: Infinity, ease: "easeInOut" },
            y: { duration: item.duration, repeat: Infinity, ease: "easeInOut" },
          }}
          whileHover={{
            scale: 1.18,
            rotate: 0,
            transition: { type: "spring", stiffness: 350, damping: 20 },
          }}
          whileTap={{
            scale: 0.95,
            cursor: "grabbing",
          }}
          className="absolute pointer-events-auto cursor-grab active:cursor-grabbing group transition-colors duration-200"
        >
          <div className="relative flex flex-col items-center">
            {/* Tiny Order Indicator so reading sequence is unmistakable */}
            <span className="font-mono text-[9px] sm:text-[10px] font-bold text-slate-400/40 group-hover:text-[#091420] group-hover:bg-[#D2F844] px-1.5 py-0.5 rounded-full transition-all mb-[-6px] sm:mb-[-10px] opacity-60 group-hover:opacity-100">
              {item.order}
            </span>

            {/* Giant Architectural Letter */}
            <span className="font-serif font-black text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-slate-900/[0.04] group-hover:text-slate-900/[0.16] transition-colors leading-none tracking-tight drop-shadow-xs">
              {item.char}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
