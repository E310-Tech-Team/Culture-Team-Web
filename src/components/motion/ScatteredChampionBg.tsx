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

// 8 Letters scattered in non-linear undulating pattern closer to the central form
const CHAMPION_LETTERS: LetterConfig[] = [
  { char: "C", order: "01", top: "40px", left: "1%", baseRotate: -8, floatY: -10, duration: 4.8, delay: 0 },
  { char: "H", order: "02", top: "190px", right: "1%", baseRotate: 7, floatY: 12, duration: 5.2, delay: 0.2 },
  { char: "A", order: "03", top: "390px", left: "6%", baseRotate: 10, floatY: -12, duration: 4.5, delay: 0.4 },
  { char: "M", order: "04", top: "560px", right: "5%", baseRotate: -7, floatY: 10, duration: 5.6, delay: 0.6 },
  { char: "P", order: "05", top: "760px", left: "0%", baseRotate: -11, floatY: -12, duration: 4.9, delay: 0.8 },
  { char: "I", order: "06", top: "940px", right: "0%", baseRotate: 9, floatY: 14, duration: 4.3, delay: 1.0 },
  { char: "O", order: "07", top: "1120px", left: "5%", baseRotate: 6, floatY: -10, duration: 5.4, delay: 1.2 },
  { char: "N", order: "08", top: "1290px", right: "4%", baseRotate: -8, floatY: 12, duration: 5.0, delay: 1.4 },
];

export function ScatteredChampionBg() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-visible pointer-events-none select-none z-0"
    >
      {/* SVG Connecting Architectural Constellation Line */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 1152 1450"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="championLineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#091420" stopOpacity="0.25" />
            <stop offset="25%" stopColor="#D2F844" stopOpacity="0.75" />
            <stop offset="50%" stopColor="#091420" stopOpacity="0.3" />
            <stop offset="75%" stopColor="#D2F844" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#091420" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* Thin connecting constellation line */}
        <motion.path
          d="M 45 80 L 1105 240 L 115 440 L 1040 610 L 35 810 L 1115 990 L 105 1170 L 1055 1340"
          fill="none"
          stroke="url(#championLineGrad)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: "easeInOut" }}
        />

        {/* Vertex nodes at each letter */}
        {[
          [45, 80],
          [1105, 240],
          [115, 440],
          [1040, 610],
          [35, 810],
          [1115, 990],
          [105, 1170],
          [1055, 1340],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="6" fill="#D2F844" fillOpacity="0.5" />
            <circle cx={cx} cy={cy} r="3" fill="#091420" />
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
          dragConstraints={{ left: -45, right: 45, top: -45, bottom: 45 }}
          style={{
            top: item.top,
            left: item.left,
            right: item.right,
          }}
          initial={{ opacity: 0, scale: 0.85, rotate: item.baseRotate }}
          animate={{
            opacity: 1,
            scale: 1,
            rotate: [item.baseRotate - 1.5, item.baseRotate + 1.5, item.baseRotate - 1.5],
            y: [0, item.floatY, 0],
          }}
          transition={{
            opacity: { duration: 0.6, delay: item.delay },
            scale: { duration: 0.6, delay: item.delay },
            rotate: { duration: item.duration * 1.4, repeat: Infinity, ease: "easeInOut" },
            y: { duration: item.duration, repeat: Infinity, ease: "easeInOut" },
          }}
          whileHover={{
            scale: 1.15,
            rotate: 0,
            transition: { type: "spring", stiffness: 350, damping: 20 },
          }}
          whileTap={{
            scale: 0.95,
            cursor: "grabbing",
          }}
          className="absolute pointer-events-auto cursor-grab active:cursor-grabbing group transition-all duration-200"
        >
          <div className="relative flex flex-col items-center">
            {/* Pill Order Indicator */}
            <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#091420] shadow-xs group-hover:bg-[#D2F844] group-hover:border-[#C2E834] group-hover:scale-110 transition-all mb-[-6px] sm:mb-[-8px]">
              {item.order}
            </span>

            {/* Giant Architectural Letter with Enhanced Visibility */}
            <span className="font-serif font-black text-6xl sm:text-7xl md:text-8xl lg:text-[7.5rem] text-[#091420]/16 group-hover:text-[#091420]/45 transition-colors leading-none tracking-tight drop-shadow-sm select-none">
              {item.char}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
