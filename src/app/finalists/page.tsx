"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { focusOnArrival, HoldingNotice, SavedNote } from "@/components/Delivery";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import { withBasePath } from "@/lib/basePath";
import { requestJson } from "@/lib/requestJson";
import { clearDraft, loadDraft, saveDraft } from "@/lib/savedDraft";
import { COMMUNITY_AWARD_CATEGORIES, COMMUNITY_AWARD_DESCRIPTIONS } from "@/lib/types";
import { useReliableSubmit, type Answer } from "@/lib/useReliableSubmit";

type Finalist = { id: string; displayName: string; department: string; details: string; photoUrl: string };
type BallotCategory = { id: string; title: string; description: string; finalists: Finalist[] };
type Ballot = { title: string; instructions: string; categories: BallotCategory[] };
type SavedBallot = { email: string; choices: Record<string, string> };

const DRAFT_KEY = "culture-awards:ballot-draft:v1";
const PENDING_KEY = "culture-awards:ballot-pending:v1";
const STATUS_CHECK_MS = 15_000;

function readSavedBallot(): SavedBallot | null {
  try {
    const saved = loadDraft(DRAFT_KEY) as Partial<SavedBallot> | null;
    return saved && typeof saved.email === "string" ? { email: saved.email, choices: saved.choices ?? {} } : null;
  } catch {
    return null;
  }
}

/** Keeps only the saved choices that are still on the ballot. */
function choicesOnBallot(ballot: Ballot, choices: Record<string, string>): Record<string, string> {
  return Object.fromEntries(ballot.categories.flatMap((category) =>
    category.finalists.some((finalist) => finalist.id === choices[category.id]) ? [[category.id, choices[category.id]]] : [],
  ));
}

export default function FinalistsPage() {
  const [isLive, setIsLive] = useState<boolean | null>(null);
  const [statusError, setStatusError] = useState("");
  const [email, setEmail] = useState("");
  const [ballot, setBallot] = useState<Ballot | null>(null);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [hasSavedChoices, setHasSavedChoices] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{ editsLeftOut: boolean } | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const openBallot = useCallback(async (staffEmail: string) => {
    const data = await requestJson("/api/finalists");
    const loaded = data.ballot as Ballot | null;
    setIsLive(data.isLive === true);
    if (data.isLive !== true || !loaded) return;
    const saved = readSavedBallot();
    setError("");
    setEmail(staffEmail);
    setBallot(loaded);
    setChoices(saved?.email === staffEmail ? choicesOnBallot(loaded, saved.choices) : {});
  }, []);

  const refreshStatus = useCallback(async () => {
    try {
      const data = await requestJson("/api/finalists/status");
      setIsLive(data.isLive === true);
      setStatusError("");
      if (data.isLive !== true) setBallot(null);
    } catch (requestError) {
      setStatusError(requestError instanceof Error ? requestError.message : "Unable to check finalist voting.");
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => {
      // The email is asked for again, so a shared computer never opens on someone else's choices.
      setHasSavedChoices(Object.keys(readSavedBallot()?.choices ?? {}).length > 0);
      void refreshStatus();
    }, 0);
    const interval = window.setInterval(() => void refreshStatus(), STATUS_CHECK_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [refreshStatus]);

  const forgetDraft = useCallback(() => {
    try {
      clearDraft(DRAFT_KEY);
    } catch {
      // Nothing was saved, so there is nothing to clear.
    }
    setChoices({});
    setHasSavedChoices(false);
  }, []);

  const handleAnswer = useCallback((answer: Answer) => {
    if (answer.data.success !== true) {
      setError(typeof answer.data.error === "string" ? answer.data.error : "Unable to submit your ballot.");
      return;
    }
    forgetDraft();
    setSubmitted({ editsLeftOut: answer.editsLeftOut });
    window.scrollTo(0, 0);
  }, [forgetDraft]);
  const delivery = useReliableSubmit("/api/finalists/vote", PENDING_KEY, handleAnswer);

  const choose = (categoryId: string, finalistId: string) => {
    const next = { ...choices, [categoryId]: finalistId };
    setChoices(next);
    setError("");
    try {
      saveDraft(DRAFT_KEY, { email, choices: next } satisfies SavedBallot);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  };

  const submitVotes = (event: React.FormEvent) => {
    event.preventDefault();
    if (!ballot) return;
    const unanswered = ballot.categories.find((category) => !choices[category.id]);
    if (unanswered) {
      setError(`Choose a finalist for ${unanswered.title}.`);
      form.current?.querySelector<HTMLInputElement>(`input[name="${CSS.escape(unanswered.id)}"]`)?.focus();
      return;
    }
    delivery.submit({
      email,
      votes: ballot.categories.map((category) => ({ categoryId: category.id, finalistId: choices[category.id] })),
    });
  };

  const chosen = ballot ? Object.keys(choices).length : 0;

  return (
    <>
      <Navbar />
      <main tabIndex={-1} className="wrap py-10 outline-none sm:py-16">
        {delivery.phase === "code" ? (
          <>
            <h1 ref={focusOnArrival} tabIndex={-1} className="wide max-w-[16ch] text-display outline-none">Your ballot is ready to send</h1>
            <p className="mt-6 mb-10 max-w-[56ch] text-lead text-muted">
              It is safe on this device. Confirm your email once more and it goes in exactly as you left it.
            </p>
            <StaffEmailGate knownEmail={delivery.codeFor} onContinue={delivery.retryNow} />
            <p className="mt-12 max-w-[56ch] text-muted">
              To change something, or if you are not <span className="wrap-anywhere">{delivery.codeFor}</span>, go back to the ballot. A ballot cast here by someone else replaces this one.
            </p>
            <button type="button" onClick={delivery.backToEditing} className="link mt-2 min-h-11">Go back to the ballot</button>
          </>
        ) : delivery.phase !== "idle" ? (
          <HoldingNotice what="your ballot" phase={delivery.phase} retryAt={delivery.retryAt} onRetry={delivery.retryNow} onEdit={delivery.backToEditing} />
        ) : submitted ? (
          <section className="on-ink bg-ink p-6 text-paper sm:p-12 lg:p-16">
            <p aria-hidden="true" className="hand text-[clamp(4rem,12vw,9rem)]">thank you</p>
            <h1 ref={focusOnArrival} tabIndex={-1} className="wide mt-4 text-title outline-none" role="status">Your ballot is in.</h1>
            <p className="mt-5 max-w-[54ch] text-lead text-smoke">
              {submitted.editsLeftOut
                ? "Your first attempt had already reached us before the connection dropped, so those choices count. The changes you made afterwards were not added."
                : "Winners stay private until the official announcement."}
            </p>
            <Link href="/" className="btn mt-8">Back to home</Link>
          </section>
        ) : isLive && ballot ? (
          <form ref={form} onSubmit={submitVotes} noValidate>
            <h1 className="wide max-w-[18ch] text-display">{ballot.title}</h1>
            <p className="mt-6 max-w-[60ch] text-lead text-muted">{ballot.instructions}</p>
            <div className="mt-6">
              <p className="font-bold">Voting as {email}</p>
              <SavedNote failed={saveFailed} onClear={() => { delivery.discard(); forgetDraft(); setBallot(null); setEmail(""); }} />
            </div>

            <div className="mt-12">
              {ballot.categories.map((category) => (
                <Contest key={category.id} category={category} chosen={choices[category.id]} onChoose={(id) => choose(category.id, id)} />
              ))}
            </div>

            <div className="sticky bottom-0 -mx-1 flex flex-col gap-3 border-t-2 border-ink bg-paper px-1 py-4 sm:flex-row sm:items-center sm:justify-between">
              {error
                ? <p role="alert" className="error">{error}</p>
                : <p className="font-bold">{chosen} of {ballot.categories.length} chosen</p>}
              <button type="submit" className="btn">Cast your ballot</button>
            </div>
          </form>
        ) : isLive ? (
          <>
            <h1 className="wide max-w-[14ch] text-display">Finalist voting is open</h1>
            <p className="mt-6 mb-10 max-w-[52ch] text-lead text-muted">One ballot each. Choose one finalist in every category. We email you a code first, so nobody can vote in your name.{hasSavedChoices && " If you started on this device, enter the same email to pick up where you left off."}</p>
            {/* A ballot kept from an earlier visit can be refused before this one is open. */}
            {error && <p role="alert" className="error mb-10 max-w-[52ch]">{error}</p>}
            <StaffEmailGate withCode onContinue={openBallot} />
          </>
        ) : (
          <section aria-live="polite">
            <h1 className="wide max-w-[14ch] text-display">
              {statusError ? "We can't reach the ballot" : isLive === null ? "Checking the ballot" : "Finalist voting is closed"}
            </h1>
            <p role={statusError ? "alert" : undefined} className="mt-6 max-w-[52ch] text-lead text-muted">
              {statusError || (isLive === null ? "One moment." : "HR will open it once the finalists are ready. This page opens by itself when that happens.")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {statusError && <button type="button" onClick={() => void refreshStatus()} className="btn">Try again</button>}
              <Link href="/voting" className="btn btn-quiet">Nominate instead</Link>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

function Contest({ category, chosen, onChoose }: { category: BallotCategory; chosen?: string; onChoose: (finalistId: string) => void }) {
  const award = COMMUNITY_AWARD_CATEGORIES.find((item) => item === category.title);
  const description = category.description || (award && COMMUNITY_AWARD_DESCRIPTIONS[award]);

  return (
    <fieldset className="grid gap-x-12 gap-y-6 border-t-2 border-ink py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <legend className="sr-only">{category.title}</legend>
      <div>
        <h2 className="wide text-[clamp(1.5rem,1.1rem+1.6vw,2.375rem)]">{category.title}</h2>
        {description && <p className="mt-3 max-w-[48ch] text-muted">{description}</p>}
      </div>
      <div className="self-start border-b border-ink">
        {category.finalists.map((finalist) => (
          <label key={finalist.id} className="group flex cursor-pointer items-center gap-4 border-t border-ink px-2 py-3 transition-colors duration-150 hover:bg-wash has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink">
            <input type="radio" name={category.id} value={finalist.id} checked={chosen === finalist.id} onChange={() => onChoose(finalist.id)} className="sr-only" />
            <span aria-hidden="true" className="relative size-10 shrink-0 border-2 border-current">
              {chosen === finalist.id && (
                <svg viewBox="0 0 40 40" className="absolute -inset-x-1 -top-3 size-14 overflow-visible" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                  <path pathLength={1} className="pen-tick" d="M7 22c3 3 5 6 7 10C18 20 25 11 35 4" />
                </svg>
              )}
            </span>
            {finalist.photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={withBasePath(finalist.photoUrl)} alt="" className="size-16 shrink-0 object-cover" />
            )}
            <span className="min-w-0">
              <span className="block text-lead font-bold">{finalist.displayName}</span>
              {finalist.department && <span className="block text-sm text-muted group-has-checked:text-smoke">{finalist.department}</span>}
              {finalist.details && <span className="mt-1 block text-sm">{finalist.details}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
