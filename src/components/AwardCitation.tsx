"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { StageNote } from "@/components/ClosingDays";
import { nominateHref } from "@/lib/awardsContent";
import { countComplete, loadNominationDraft, saveNominationDraft, withNameLeft, withNominee } from "@/lib/nominationDraft";
import { COMMUNITY_AWARD_CATEGORIES } from "@/lib/types";

const TOTAL = COMMUNITY_AWARD_CATEGORIES.length;
const OPENING_AWARD = COMMUNITY_AWARD_CATEGORIES.indexOf("Rising Star of the Year");
/** Pause before each title while they roll past on arrival: quick at first, then settling. */
const ROLL_MS = [60, 60, 60, 70, 80, 95, 115, 145, 185, 240];
/** Names longer than this shrink to stay on the line. */
const COMFORTABLE_NAME_LENGTH = 13;

export function AwardCitation() {
  const router = useRouter();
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
    <section className="wrap flex min-h-[min(48rem,calc(100svh-4.5rem))] flex-col justify-center py-10 sm:py-14">
      <form onSubmit={nominate}>
        <h1 className="wide text-display">
          <span className="flex min-h-[2em] items-end"><span className="min-w-0">{category}</span></span>
          goes to
        </h1>
        <label htmlFor="citation-name" className="sr-only">A colleague&apos;s name for {category}</label>
        <div className="pen-in mt-2">
          <input
            id="citation-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={200}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            placeholder="write a name"
            className="hand sign-here py-1"
            style={{ fontSize: `calc(clamp(3.5rem, 10.5vw, 9.5rem) * ${Math.min(1, COMFORTABLE_NAME_LENGTH / Math.max(1, name.length))})`, height: "1.3em", minHeight: "clamp(4.5rem, 13.5vw, 12rem)" }}
          />
        </div>
        <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="max-w-[34ch] text-lead">
              Reach All Hub&apos;s End-of-Year Awards are written by the people who work here.
            </p>
            <div className="mt-2 min-h-[1.6em] font-bold"><StageNote /></div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn">
              {firstName ? `Nominate ${firstName.length > 14 ? "them" : firstName}` : completed ? `Continue, ${completed} of ${TOTAL} done` : "Start nominating"}
            </button>
            <button type="button" onClick={() => setAward((current) => (current + 1) % TOTAL)} className="btn btn-quiet">
              Another award
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
