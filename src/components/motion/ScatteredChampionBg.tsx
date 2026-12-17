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

// 8 Letters strictly positioned in the generous outer margins (never overlapping the central 896px form)
// Container width: 1440px. Form occupies center (272px to 1168px).
// Left letters strictly within 40px-200px (60px-170px clearance from form edge).
// Right letters strictly within 1240px-1400px (70px-180px clearance from form edge).
const CHAMPION_LETTERS: LetterConfig[] = [
  { char: "C", order: "01", top: "30px", left: "60px", baseRotate: -7, floatY: -8, duration: 4.8, delay: 0 },
  { char: "H", order: "02", top: "180px", right: "60px", baseRotate: 6, floatY: 10, duration: 5.2, delay: 0.15 },
  { char: "A", order: "03", top: "370px", left: "110px", baseRotate: 9, floatY: -10, duration: 4.6, delay: 0.3 },
  { char: "M", order: "04", top: "560px", right: "100px", baseRotate: -6, floatY: 9, duration: 5.5, delay: 0.45 },
  { char: "P", order: "05", top: "750px", left: "40px", baseRotate: -10, floatY: -11, duration: 4.9, delay: 0.6 },
  { char: "I", order: "06", top: "940px", right: "50px", baseRotate: 8, floatY: 11, duration: 4.4, delay: 0.75 },
  { char: "O", order: "07", top: "1120px", left: "95px", baseRotate: 6, floatY: -9, duration: 5.3, delay: 0.9 },
  { char: "N", order: "08", top: "1300px", right: "80px", baseRotate: -7, floatY: 10, duration: 5.1, delay: 1.05 },
];

export function ScatteredChampionBg() {
  return (
    <div
      aria-hidden="true"
      className="hidden xl:block absolute inset-0 pointer-events-none select-none z-0"
    >
      {/* SVG Connecting Architectural Constellation Line (1440px reference frame) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1440 1450"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="subtleConstellationLine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#091420" stopOpacity="0.10" />
            <stop offset="35%" stopColor="#091420" stopOpacity="0.04" />
            <stop offset="50%" stopColor="#D2F844" stopOpacity="0.25" />
            <stop offset="65%" stopColor="#091420" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#091420" stopOpacity="0.10" />
          </linearGradient>
        </defs>

        {/* Ethereal thin architectural constellation hairline */}
        <motion.path
          d="M 105 85 L 1335 235 L 155 425 L 1295 615 L 85 805 L 1345 995 L 140 1175 L 1315 1355"
          fill="none"
          stroke="url(#subtleConstellationLine)"
          strokeWidth="1.25"
          strokeDasharray="4 6"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />

        {/* Delicate satellite vertex node dots at each letter position */}
        {[
          [105, 85],
          [1335, 235],
          [155, 425],
          [1295, 615],
          [85, 805],
          [1345, 995],
          [140, 1175],
          [1315, 1355],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="6" fill="#091420" fillOpacity="0.03" />
            <circle cx={cx} cy={cy} r="2.5" fill="#091420" fillOpacity="0.25" />
          </g>
        ))}
      </svg>

      {/* Scattered Interactive Letters */}
      {CHAMPION_LETTERS.map((item) => (
        <motion.div
          key={item.order}
          drag
          dragSnapToOrigin
          dragElastic={0.25}
          dragConstraints={{ left: -35, right: 35, top: -35, bottom: 35 }}
          style={{
            top: item.top,
            left: item.left,
            right: item.right,
          }}
          initial={{ opacity: 0, scale: 0.9, rotate: item.baseRotate }}
          animate={{
            opacity: 1,
            scale: 1,
            rotate: [item.baseRotate - 1, item.baseRotate + 1, item.baseRotate - 1],
            y: [0, item.floatY, 0],
          }}
          transition={{
            opacity: { duration: 0.6, delay: item.delay },
            scale: { duration: 0.6, delay: item.delay },
            rotate: { duration: item.duration * 1.5, repeat: Infinity, ease: "easeInOut" },
            y: { duration: item.duration, repeat: Infinity, ease: "easeInOut" },
          }}
          whileHover={{
            scale: 1.12,
            rotate: 0,
            transition: { type: "spring", stiffness: 350, damping: 22 },
          }}
          whileTap={{
            scale: 0.96,
            cursor: "grabbing",
          }}
          className="absolute pointer-events-auto cursor-grab active:cursor-grabbing group outline-none focus:outline-none select-none transition-colors duration-200"
        >
          <div className="relative flex flex-col items-center outline-none">
            {/* Subtle Editorial Order Badge */}
            <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100/90 text-slate-500 border border-slate-200/80 shadow-2xs group-hover:bg-[#091420] group-hover:text-[#D2F844] group-hover:border-[#091420] group-hover:scale-105 transition-all mb-[-6px] select-none pointer-events-none">
              {item.order}
            </span>

            {/* Giant Refined Architectural Letter (Appropriate Contrast, Clean Margin) */}
            <span className="font-serif font-black text-6xl md:text-7xl lg:text-8xl text-slate-900/[0.09] group-hover:text-slate-900/[0.25] transition-colors leading-none tracking-tight select-none">
              {item.char}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
