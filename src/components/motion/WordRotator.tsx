"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const WORDS = [
  "Integrity",
  "Leadership",
  "Accountability",
  "Empathy",
  "Consistency",
  "Can-Do Spirit",
];

export function WordRotator() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % WORDS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="inline-flex items-center align-middle mx-2 overflow-hidden py-1 px-3.5 rounded-xl bg-[#6B1426] text-white shadow-sm border border-[#4E0B18]">
      <AnimatePresence mode="wait">
        <motion.span
          key={WORDS[index]}
          initial={{ y: 24, opacity: 0, filter: "blur(4px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -24, opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif italic font-bold tracking-tight text-white whitespace-nowrap text-2xl sm:text-3xl md:text-4xl"
        >
          {WORDS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
