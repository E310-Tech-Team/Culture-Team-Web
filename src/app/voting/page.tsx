"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { focusOnArrival, HoldingNotice, SavedNote } from "@/components/Delivery";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ClosingDays } from "@/components/ClosingDays";
import { Steps } from "@/components/Steps";
import { CommunityForm } from "@/components/nominate/CommunityForm";
import { LegacyForm } from "@/components/nominate/LegacyForm";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import { isCompanyEmail } from "@/lib/companyEmail";
import {
  clearNominationDraft, communityBody, legacyBody, loadNominationDraft, parseDraft, saveNominationDraft,
  type AwardTrack, type NominationDraft,
} from "@/lib/nominationDraft";
import { COMMUNITY_AWARD_CATEGORIES } from "@/lib/types";
import { useReliableSubmit, type Answer } from "@/lib/useReliableSubmit";

const PENDING_KEY = "culture-awards:nomination-pending:v1";
const TRACKS: ReadonlyArray<readonly [AwardTrack, string]> = [["community", "Community awards"], ["legacy", "LEGACY Champion"]];
const NOT_A_MANAGER =
  "LEGACY nominations are only for active managers and management members with manager access on the roster. Select Community awards to make a staff-voted nomination, or contact the Culture Team if you believe this is an error.";

/** A link such as /voting?award=3 opens that award; only the number is in the address, never a name. */
function awardFromAddress(): number | null {
  const number = Number(new URLSearchParams(window.location.search).get("award"));
  return Number.isInteger(number) && number >= 1 && number <= COMMUNITY_AWARD_CATEGORIES.length ? number - 1 : null;
}

export default function VotingPage() {
  const [draft, setDraft] = useState<NominationDraft | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ track: AwardTrack; editsLeftOut: boolean } | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      let saved = parseDraft(null);
      try {
        saved = loadNominationDraft();
      } catch {
        setSaveFailed(true);
      }
      const award = awardFromAddress();
      setDraft(award === null ? saved : { ...saved, track: "community", step: award });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const update = useCallback((next: NominationDraft) => {
    setDraft(next);
    try {
      saveNominationDraft(next);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, []);

  const startAgain = useCallback(() => {
    try {
      clearNominationDraft();
    } catch {
      // Nothing was saved, so there is nothing to clear.
    }
    setDraft(parseDraft(null));
    setError("");
  }, []);

  const handleAnswer = useCallback((answer: Answer) => {
    const track = draft?.track ?? "community";
    if (answer.data.success !== true) {
      const message = typeof answer.data.error === "string" ? answer.data.error : "Could not submit your nominations.";
      setError(answer.status === 403 && track === "legacy" ? NOT_A_MANAGER : message);
      return;
    }
    setSent({ track, editsLeftOut: answer.editsLeftOut });
    startAgain();
    window.scrollTo(0, 0);
  }, [draft?.track, startAgain]);

  const delivery = useReliableSubmit("/api/nominations", PENDING_KEY, handleAnswer);

  const change = (part: Partial<NominationDraft>) => {
    if (!draft) return;
    setError("");
    update({ ...draft, ...part });
  };

  const formProps = draft && {
    draft,
    onChange: change,
    error,
    onError: setError,
    onSubmit: () => delivery.submit(draft.track === "community" ? communityBody(draft) : legacyBody(draft)),
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 py-8 sm:py-14 md:py-20">
        <div tabIndex={-1} className="mx-auto max-w-5xl px-4 outline-none sm:px-6 lg:px-8">
        {delivery.phase === "sending" || delivery.phase === "waiting" ? (
          <HoldingNotice what="your nominations" phase={delivery.phase} retryAt={delivery.retryAt} onRetry={delivery.retryNow} onEdit={delivery.backToEditing} />
        ) : sent ? (
          <Sent track={sent.track} editsLeftOut={sent.editsLeftOut} />
        ) : !draft || !formProps ? (
          <p role="status" className="text-lead">Opening your nominations</p>
        ) : !isCompanyEmail(draft.voterEmail) ? (
          <>
            <header className="mb-8 text-center">
              <span className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">End-of-Year Awards</span>
              <h1 className="mt-2 font-serif text-3xl font-bold text-[#091420] sm:text-5xl">Submit an award nomination</h1>
            </header>
            <Steps items={[
              `Go through the ${COMMUNITY_AWARD_CATEGORIES.length} awards. Name someone and say why, or skip any where you don't know who to choose.`,
              "Stop whenever you like. Your answers are kept on this device.",
              "Send them together. Each email sends one set, so a skipped award can't be added later.",
            ]} />
            <ClosingDays only="nominations" className="mt-6 text-lead font-bold" />
            <div className="mt-10"><StaffEmailGate onContinue={(voterEmail) => change({ voterEmail })} /></div>
            <p className="mt-12 text-muted">Looking for the final vote? <Link href="/finalists" className="link">Go to finalist voting</Link></p>
          </>
        ) : (
          <>
            <div className="mb-10 flex flex-col gap-5 border-b-2 border-ink pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="text-lead font-bold">Nominating as {draft.voterEmail}</h1>
                <SavedNote failed={saveFailed} onClear={() => { delivery.discard(); startAgain(); }} />
              </div>
              <div role="group" aria-label="Award track" className="flex">
                {TRACKS.map(([track, label]) => (
                  <button
                    key={track}
                    type="button"
                    aria-pressed={draft.track === track}
                    onClick={() => change({ track })}
                    className="min-h-11 flex-1 border-2 border-brand px-3 py-2 text-sm font-bold first:border-r-0 sm:whitespace-nowrap hover:bg-wash aria-pressed:inked"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8 lg:p-10">
              <div className="-mx-4 -mt-4 mb-8 h-1.5 bg-[#D2F844] sm:-mx-8 sm:-mt-8 lg:-mx-10 lg:-mt-10" />
              {draft.track === "community" ? <CommunityForm {...formProps} /> : <LegacyForm {...formProps} />}
            </div>
          </>
        )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function Sent({ track, editsLeftOut }: { track: AwardTrack; editsLeftOut: boolean }) {
  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-[#a7f3d0] bg-[#ecfdf5] p-8 text-center shadow-sm sm:p-10">
      <CheckCircle2 className="mx-auto h-8 w-8 text-[#047857]" aria-hidden="true" />
      <h1 ref={focusOnArrival} tabIndex={-1} className="mt-3 font-serif text-xl font-bold text-[#064e3b] outline-none sm:text-2xl" role="status">
        {track === "community" ? "Your nominations are in." : "Your LEGACY nominees are in."}
      </h1>
      <p className="mt-2 text-sm text-[#065f46]">
        {editsLeftOut
          ? "Your first attempt had already reached us before the connection dropped, so that version counts. The changes you made afterwards were not added. Tell the Culture Team if something needs correcting."
          : "The Culture Team will review every entry. Please keep your choices to yourself until the winners are announced."}
      </p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#091420] px-5 py-3 text-sm font-bold text-white">Back to home</Link>
    </section>
  );
}
