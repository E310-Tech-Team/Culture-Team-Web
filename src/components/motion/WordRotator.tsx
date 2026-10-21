"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const WORDS = [
  "Integrity",
  "Leadership",
  "Accountability",
  "Empathy",
  "Can-Do Spirit",
  "Consistency",
];

export function WordRotator() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % WORDS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="inline-flex items-center align-middle mx-2 overflow-hidden py-1 px-3.5 rounded-xl bg-[#091420] text-[#D2F844] shadow-xs border border-[#1E2D42]">
      <AnimatePresence mode="wait">
        <motion.span
          key={WORDS[index]}
          initial={{ y: 22, opacity: 0, filter: "blur(3px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -22, opacity: 0, filter: "blur(3px)" }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="font-serif italic font-bold tracking-tight text-[#D2F844] whitespace-nowrap text-xl sm:text-2xl md:text-3xl"
        >
          {WORDS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
