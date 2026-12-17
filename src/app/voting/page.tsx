"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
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
      <main tabIndex={-1} className="wrap py-10 outline-none sm:py-16">
        {delivery.phase === "sending" || delivery.phase === "waiting" ? (
          <HoldingNotice what="your nominations" phase={delivery.phase} retryAt={delivery.retryAt} onRetry={delivery.retryNow} onEdit={delivery.backToEditing} />
        ) : sent ? (
          <Sent track={sent.track} editsLeftOut={sent.editsLeftOut} />
        ) : !draft || !formProps ? (
          <p role="status" className="text-lead">Opening your nominations</p>
        ) : !isCompanyEmail(draft.voterEmail) ? (
          <>
            <h1 className="wide max-w-[14ch] text-display">Nominate a colleague</h1>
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
            <div className="mt-8 rounded-3xl border border-line bg-white p-4 shadow-sm sm:p-8 lg:p-10">
              {draft.track === "community" ? <CommunityForm {...formProps} /> : <LegacyForm {...formProps} />}
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

function Sent({ track, editsLeftOut }: { track: AwardTrack; editsLeftOut: boolean }) {
  return (
    <section className="inked p-6 sm:p-12 lg:p-16">
      <p aria-hidden="true" className="hand text-[clamp(4rem,12vw,9rem)]">thank you</p>
      <h1 ref={focusOnArrival} tabIndex={-1} className="wide mt-4 text-title outline-none" role="status">
        {track === "community" ? "Your nominations are in." : "Your LEGACY nominees are in."}
      </h1>
      <p className="mt-5 max-w-[54ch] text-lead text-paper/80">
        {editsLeftOut
          ? "Your first attempt had already reached us before the connection dropped, so that version counts. The changes you made afterwards were not added. Tell the Culture Team if something needs correcting."
          : "The Culture Team will review every entry. Please keep your choices to yourself until the winners are announced."}
      </p>
      <Link href="/" className="btn mt-8">Back to home</Link>
    </section>
  );
}
