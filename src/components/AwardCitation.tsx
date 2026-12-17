"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Award, ChevronRight } from "lucide-react";
import { StageNote } from "@/components/ClosingDays";
import { nominateHref } from "@/lib/awardsContent";
import { withBasePath } from "@/lib/basePath";
import { countComplete, loadNominationDraft, saveNominationDraft, withNameLeft, withNominee } from "@/lib/nominationDraft";
import { COMMUNITY_AWARD_CATEGORIES } from "@/lib/types";
import { WordRotator } from "@/components/motion/WordRotator";

const TOTAL = COMMUNITY_AWARD_CATEGORIES.length;
const OPENING_AWARD = COMMUNITY_AWARD_CATEGORIES.indexOf("Rising Star of the Year");
/** Pause before each title while they roll past on arrival: quick at first, then settling. */
const ROLL_MS = [60, 60, 60, 70, 80, 95, 115, 145, 185, 240];
/** Names longer than this shrink to stay on the line. */
const COMFORTABLE_NAME_LENGTH = 13;

export function AwardCitation() {
  const router = useRouter();
  const { scrollY } = useScroll();
  const heroParallaxY = useTransform(scrollY, [0, 700], ["0%", "16%"]);
  const [award, setAward] = useState(OPENING_AWARD);
  const [name, setName] = useState("");
  const [completed, setCompleted] = useState(0);
  const category = COMMUNITY_AWARD_CATEGORIES[award];
  const firstName = name.trim().split(/\s+/)[0];

  useEffect(() => {
    let timer = window.setTimeout(() => {
      try {
        setCompleted(countComplete(loadNominationDraft()));
      } catch {
        // Storage is blocked: there is simply nothing to continue.
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const roll = (turn: number) => {
        setAward((OPENING_AWARD + TOTAL * ROLL_MS.length - (ROLL_MS.length - 1 - turn)) % TOTAL);
        if (turn < ROLL_MS.length - 1) timer = window.setTimeout(() => roll(turn + 1), ROLL_MS[turn]);
      };
      roll(0);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const keepName = useEffectEvent(() => {
    try {
      const draft = loadNominationDraft();
      const kept = withNameLeft(draft, category, name);
      if (kept !== draft) saveNominationDraft(kept);
    } catch {
      // Storage is blocked: the name can only be kept by staying on this page.
    }
  });

  // pagehide covers closing or reloading the tab; the cleanup covers moving to another page of this app.
  useEffect(() => {
    const leave = () => keepName();
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, []);

  const nominate = (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim()) {
      try {
        saveNominationDraft(withNominee(loadNominationDraft(), category, name.trim()));
      } catch {
        // Storage is blocked: the form still opens on the right award, and the name is typed there.
      }
    }
    router.push(nominateHref(category));
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] min-h-[calc(100svh-4rem)] overflow-hidden border-b border-[#1E2D42] bg-[#091420] py-12 text-white sm:min-h-[calc(100vh-5rem)] sm:min-h-[calc(100svh-5rem)] sm:py-20 md:py-24">
      <motion.div style={{ y: heroParallaxY }} className="absolute inset-0 z-0 scale-105">
        <Image
          src={withBasePath("/images/hero-african-team.jpg")}
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#091420]/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#091420]/75 via-transparent to-[#091420]/85" />
      </motion.div>

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-10rem)] max-w-4xl flex-col justify-center px-4 text-center sm:px-6 md:px-8">
        <motion.div
          initial={{ y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="mb-6 flex flex-col items-center justify-center"
        >
          <h1 className="font-serif text-4xl font-black leading-tight tracking-[-0.03em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl">
            End-of-Year Awards
          </h1>
          <div className="mt-2 flex items-center justify-center gap-3 sm:mt-3 sm:gap-5">
            <div className="h-px w-8 bg-gradient-to-r from-transparent to-[#D2F844]/60 sm:w-16" />
            <div className="flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 sm:gap-x-2.5">
              <span className="font-serif text-xl font-light italic tracking-wide text-slate-100 drop-shadow-sm sm:text-2xl md:text-3xl">Celebrating</span>
              <span className="font-sans text-xs font-extrabold uppercase tracking-[0.2em] text-[#D2F844] drop-shadow-sm sm:text-sm md:text-base sm:tracking-[0.3em]">Leadership &amp; Community</span>
            </div>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-[#D2F844]/60 sm:w-16" />
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="mb-6 flex flex-wrap items-center justify-center font-serif text-base text-slate-200 drop-shadow-sm sm:text-xl"
        >
          <span>Spotlighting everyday</span>
          <WordRotator />
          <span>in action.</span>
        </motion.div>

        <motion.p
          initial={{ y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          className="mx-auto mb-7 max-w-2xl font-sans text-sm leading-relaxed text-slate-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] sm:mb-8 sm:text-base"
        >
          Celebrating the LEGACY Culture Champion and the vibrant personalities, friendships, and moments that make our office community special.
        </motion.p>

        <motion.form
          onSubmit={nominate}
          initial={{ y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
          className="mx-auto w-full max-w-3xl"
        >
          <p className="mb-1 font-serif text-xl text-slate-100 drop-shadow-sm sm:text-2xl">{category} goes to</p>
          <label htmlFor="citation-name" className="sr-only">A colleague&apos;s name for {category}</label>
          <div className="pen-in mx-auto max-w-3xl">
            <input
              id="citation-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={200}
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
              placeholder="write a name"
              className="hand sign-here py-1 text-center placeholder:text-slate-200"
              style={{ fontSize: `calc(clamp(3rem, 9vw, 7rem) * ${Math.min(1, COMFORTABLE_NAME_LENGTH / Math.max(1, name.length))})`, height: "1.3em", minHeight: "clamp(4rem, 11vw, 9rem)" }}
            />
          </div>
          <div className="mt-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D2F844] px-7 py-3.5 text-sm font-bold tracking-wide text-[#091420] shadow-[0_0_25px_rgba(210,248,68,0.35)] transition-all hover:-translate-y-0.5 hover:bg-[#C2E834] hover:shadow-[0_0_35px_rgba(210,248,68,0.5)] active:translate-y-0 sm:w-auto">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>{firstName ? `Nominate ${firstName.length > 14 ? "them" : firstName}` : completed ? `Continue, ${completed} of ${TOTAL} done` : "Start nominating"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => setAward((current) => (current + 1) % TOTAL)} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-7 py-3.5 text-sm font-bold text-white shadow-xs backdrop-blur-md transition-colors hover:bg-white/20 sm:w-auto">
              Another award <ChevronRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-3 min-h-[1.6em] text-xs font-bold text-[#D2F844]"><StageNote /></p>
        </motion.form>
      </div>
    </section>
  );
}
