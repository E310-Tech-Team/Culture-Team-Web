"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { focusOnArrival, HoldingNotice, SavedNote } from "@/components/Delivery";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ClosingDays } from "@/components/ClosingDays";
import { Steps } from "@/components/Steps";
import { CommunityForm } from "@/components/nominate/CommunityForm";
import { LegacyForm } from "@/components/nominate/LegacyForm";
import { SignOut } from "@/components/SignOut";
import { SmallGist } from "@/components/SmallGist";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import {
  clearNominationDraft, communityBody, legacyBody, loadNominationDraft, openDraftFor, parseDraft, saveNominationDraft, signDraft,
  type AwardTrack, type NominationDraft,
} from "@/lib/nominationDraft";
import type { Person } from "@/lib/people";
import { withBasePath } from "@/lib/basePath";
import { inviteMessage, whatsAppLink } from "@/lib/campaign";
import { RequestError, requestJson } from "@/lib/requestJson";
import { COMMUNITY_AWARD_CATEGORIES } from "@/lib/types";
import { useReliableSubmit, type Answer } from "@/lib/useReliableSubmit";

const PENDING_KEY = "culture-awards:nomination-pending:v1";
const TRACKS: ReadonlyArray<readonly [AwardTrack, string]> = [["community", "Community awards"], ["legacy", "LEGACY Champion"]];
const NOT_A_MANAGER =
  "LEGACY nominations are only for active managers and management members with manager access on the roster. Select Community awards to make a staff-voted nomination, or contact the Culture Team if you believe this is an error.";

/** Who is signed in, their own line on the staff list if they have one, and everyone else on it. */
type Session = { email: string; me: Person | null; people: Person[] };

/** A link such as /voting?award=3 opens that award; only the number is in the address, never a name. */
function atAwardInAddress(draft: NominationDraft): NominationDraft {
  const number = Number(new URLSearchParams(window.location.search).get("award"));
  const isAward = Number.isInteger(number) && number >= 1 && number <= COMMUNITY_AWARD_CATEGORIES.length;
  return isAward ? { ...draft, track: "community", step: number - 1 } : draft;
}

export default function VotingPage() {
  const [draft, setDraft] = useState<NominationDraft | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [access, setAccess] = useState<"checking" | "signed-out" | "ready">("checking");
  const [accessError, setAccessError] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ track: AwardTrack; editsLeftOut: boolean } | null>(null);

  const openForm = useCallback(async () => {
    setAccessError("");
    try {
      const opened = await requestJson("/api/staff") as Session;
      let own = signDraft(parseDraft(null), opened.email, opened.me);
      try {
        own = openDraftFor(opened.email, opened.me);
      } catch {
        setSaveFailed(true);
      }
      setSession(opened);
      // The copy on screen can be newer than the saved one, so it stays when it is this person's.
      setDraft((current) => current?.voterEmail === opened.email ? signDraft(current, opened.email, opened.me) : atAwardInAddress(own));
      setAccess("ready");
    } catch (openError) {
      if (openError instanceof RequestError && openError.status === 401) setAccess("signed-out");
      else setAccessError(openError instanceof Error ? openError.message : "Unable to open your nominations.");
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      let saved = parseDraft(null);
      try {
        saved = loadNominationDraft();
      } catch {
        setSaveFailed(true);
      }
      setDraft(atAwardInAddress(saved));
      void openForm();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [openForm]);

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
    setDraft(session ? signDraft(parseDraft(null), session.email, session.me) : parseDraft(null));
    setError("");
  }, [session]);

  const signedOut = () => {
    setDraft(parseDraft(null));
    setSession(null);
    setAccess("signed-out");
    setError("");
  };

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
        {delivery.phase === "code" ? (
          <>
            <h1 ref={focusOnArrival} tabIndex={-1} className="wide max-w-[16ch] text-display outline-none">Your nominations are ready to send</h1>
            <p className="mt-6 mb-10 max-w-[56ch] text-lead text-muted">
              They are safe on this device. Confirm your email once more and they go in exactly as you left them.
            </p>
            <StaffEmailGate knownEmail={delivery.codeFor} onContinue={async () => { await openForm(); await delivery.retryNow(); }} />
            <p className="mt-12 max-w-[56ch] text-muted">
              To change something, or if you are not <span className="wrap-anywhere">{delivery.codeFor}</span>, go back to the form.
            </p>
            <button type="button" onClick={delivery.backToEditing} className="link mt-2 min-h-11">Go back to the form</button>
          </>
        ) : delivery.phase !== "idle" ? (
          <HoldingNotice what="your nominations" phase={delivery.phase} retryAt={delivery.retryAt} onRetry={delivery.retryNow} onEdit={delivery.backToEditing} />
        ) : sent ? (
          <Sent track={sent.track} editsLeftOut={sent.editsLeftOut} />
        ) : accessError ? (
          <>
            <h1 className="wide max-w-[16ch] text-display">We can&apos;t open your nominations</h1>
            <p role="alert" className="mt-6 max-w-[52ch] text-lead text-muted">{accessError} Anything you wrote is still on this device.</p>
            <button type="button" onClick={() => void openForm()} className="btn mt-8">Try again</button>
          </>
        ) : !draft || !formProps || access === "checking" ? (
          <p role="status" className="text-lead">Opening your nominations</p>
        ) : access === "signed-out" || !session ? (
          <>
            <h1 className="wide max-w-[14ch] text-display">Nominate a colleague</h1>
            <div className="gap-x-16 lg:grid lg:grid-cols-2">
              <div>
                <p className="mt-6 max-w-[52ch] text-lead">Somebody in this office deserves their flowers. Oya, do the needful.</p>
                <Steps items={[
                  "Enter your work email, then the code we send you.",
                  `Flick through the ${COMMUNITY_AWARD_CATEGORIES.length} awards. Pick your person and tap why, or skip and keep it moving.`,
                  "Send everything once. You can't add a skipped award later, so no rushing.",
                ]} />
                <ClosingDays only="nominations" className="mt-6 text-lead font-bold" />
                <div className="mt-10"><StaffEmailGate onContinue={openForm} /></div>
                <p className="mt-8 text-muted">Looking for the final vote? <Link href="/finalists" className="link">Go to finalist voting</Link></p>
              </div>
              <section aria-labelledby="gist-heading" className="mt-14 border-t-2 border-ink pt-8 lg:mt-6 lg:border-t-0 lg:border-l-2 lg:pt-0 lg:pl-12">
                <h2 id="gist-heading" className="wide mb-6 text-title">Small gist before you start</h2>
                <SmallGist />
              </section>
            </div>
          </>
        ) : (
          <>
            <div className="mb-10 flex flex-col gap-5 border-b-2 border-ink pb-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="text-lead font-bold wrap-anywhere">Nominating as {session.me?.name ?? session.email}</h1>
                <SavedNote failed={saveFailed} onClear={() => { delivery.discard(); startAgain(); }} />
                <SignOut onDone={signedOut} />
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
            {draft.track === "community"
              ? <CommunityForm {...formProps} staff={session.people} signer={session.me} />
              : <LegacyForm {...formProps} staff={session.people} />}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

function Sent({ track, editsLeftOut }: { track: AwardTrack; editsLeftOut: boolean }) {
  const router = useRouter();
  return (
    <section className="inked p-6 sm:p-12 lg:p-16">
      <p aria-hidden="true" className="hand pen-in text-[clamp(4rem,12vw,9rem)]">thank you</p>
      <h1 ref={focusOnArrival} tabIndex={-1} className="wide mt-4 text-title outline-none" role="status">
        {track === "community" ? "Your nominations are in." : "Your LEGACY nominees are in."}
      </h1>
      <p className="mt-5 max-w-[54ch] text-lead text-paper/80">
        {editsLeftOut
          ? "Your first attempt had already reached us before the connection dropped, so that version counts. The changes you made afterwards were not added. Tell the Culture Team if something needs correcting."
          : track === "community"
            ? "You try! The Culture Team will check every entry. Keep your picks to yourself until the winners are announced, abeg."
            : "The Culture Team will review every entry. Please keep your choices to yourself until the winners are announced."}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
        {track === "community" ? (
          <>
            <a href={whatsAppLink(inviteMessage(`${window.location.origin}${withBasePath("/voting")}`))} target="_blank" rel="noopener noreferrer" className="btn">Call your people on WhatsApp</a>
            <Link href="/poster" className="btn btn-quiet">Make your own poster</Link>
          </>
        ) : <Link href="/" className="btn">Back to home</Link>}
        <SignOut label="Sharing this device? Sign out" onDone={() => router.push("/")} />
      </div>
    </section>
  );
}
