"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { flushSync } from "react-dom";
import { CheckCircle2 } from "lucide-react";
import { ClosingDays } from "@/components/ClosingDays";
import { focusOnArrival, HoldingNotice, SavedNote } from "@/components/Delivery";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SignOut } from "@/components/SignOut";
import { StaffEmailGate } from "@/components/StaffEmailGate";
import { Steps } from "@/components/Steps";
import { withBasePath } from "@/lib/basePath";
import { RequestError, requestJson } from "@/lib/requestJson";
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
  const router = useRouter();
  const [isLive, setIsLive] = useState<boolean | null>(null);
  const [statusError, setStatusError] = useState("");
  /** Whether we have looked if this person is signed in already, so the email step does not flash past. */
  const [hasTriedToOpen, setHasTriedToOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [ballot, setBallot] = useState<Ballot | null>(null);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [hasSavedChoices, setHasSavedChoices] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [submitted, setSubmitted] = useState<{ editsLeftOut: boolean } | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const openBallot = useCallback(async () => {
    const data = await requestJson("/api/finalists");
    const staffEmail = String(data.email);
    const loaded = data.ballot as Ballot | null;
    setIsLive(data.isLive === true);
    if (data.isLive !== true || !loaded) return;
    const saved = readSavedBallot();
    setError("");
    setEmail(staffEmail);
    setBallot(loaded);
    setChecking(false);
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
      setHasSavedChoices(Object.keys(readSavedBallot()?.choices ?? {}).length > 0);
      void refreshStatus();
    }, 0);
    const interval = window.setInterval(() => void refreshStatus(), STATUS_CHECK_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [refreshStatus]);

  // Someone still signed in on this device goes straight to their ballot.
  useEffect(() => {
    if (!isLive) return;
    const first = window.setTimeout(() => {
      openBallot()
        .catch((openError: unknown) => {
          if (!(openError instanceof RequestError && openError.status === 401)) setError(openError instanceof Error ? openError.message : "Unable to open the ballot.");
        })
        .finally(() => setHasTriedToOpen(true));
    }, 0);
    return () => window.clearTimeout(first);
  }, [isLive, openBallot]);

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

  const unanswered = ballot?.categories.find((category) => !choices[category.id]);

  const focusContest = (categoryId: string) => {
    const contest = `input[name="${CSS.escape(categoryId)}"]`;
    (form.current?.querySelector<HTMLInputElement>(`${contest}:checked`) ?? form.current?.querySelector<HTMLInputElement>(contest))?.focus();
  };

  const checkChoices = (event: React.FormEvent) => {
    event.preventDefault();
    if (unanswered) {
      setError(`Choose a finalist for ${unanswered.title}.`);
      focusContest(unanswered.id);
      return;
    }
    setError("");
    setChecking(true);
    window.scrollTo(0, 0);
  };

  const changeChoice = (categoryId: string) => {
    flushSync(() => setChecking(false));
    focusContest(categoryId);
  };

  const castBallot = () => {
    if (!ballot) return;
    setChecking(false);
    delivery.submit({
      email,
      votes: ballot.categories.map((category) => ({ categoryId: category.id, finalistId: choices[category.id] })),
    });
  };

  const chosen = ballot ? Object.keys(choices).length : 0;

  return (
    <>
      <Navbar />
      <main className="flex-1 py-8 sm:py-14 md:py-20">
        <div tabIndex={-1} className="mx-auto max-w-5xl px-4 outline-none sm:px-6 lg:px-8">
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
          <section className="mx-auto max-w-2xl rounded-3xl border border-[#a7f3d0] bg-[#ecfdf5] p-8 text-center shadow-sm sm:p-10">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#047857]" aria-hidden="true" />
            <h1 ref={focusOnArrival} tabIndex={-1} className="mt-3 font-serif text-xl font-bold text-[#064e3b] outline-none sm:text-2xl" role="status">Your ballot is in.</h1>
            <p className="mt-2 text-sm text-[#065f46]">
              {submitted.editsLeftOut
                ? "Your first attempt had already reached us before the connection dropped, so those choices count. The changes you made afterwards were not added."
                : "Winners stay private until the official announcement."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href="/" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#091420] px-5 py-3 text-sm font-bold text-white">Back to home</Link>
              <SignOut label="Sharing this device? Sign out" onDone={() => router.push("/")} />
            </div>
          </section>
        ) : isLive && ballot && checking && !unanswered ? (
          <CheckChoices ballot={ballot} choices={choices} email={email} onChange={changeChoice} onCast={castBallot} />
        ) : isLive && ballot ? (
          <form ref={form} onSubmit={checkChoices} noValidate>
            <h1 className="wide max-w-[18ch] text-display">{ballot.title}</h1>
            <p className="mt-6 max-w-[60ch] text-lead text-muted">{ballot.instructions}</p>
            <div className="mt-6">
              <p className="font-bold">Voting as {email}</p>
              <SavedNote failed={saveFailed} onClear={() => { delivery.discard(); forgetDraft(); }} />
              <SignOut onDone={() => { setHasSavedChoices(chosen > 0); setBallot(null); setEmail(""); setChoices({}); setError(""); }} />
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
              <button type="submit" className="btn">Check your choices</button>
            </div>
          </form>
        ) : isLive && hasTriedToOpen ? (
          <>
            <h1 className="wide max-w-[14ch] text-display">Finalist voting is open</h1>
            <Steps items={[
              "Enter your work email, then the code we send you. It stops anyone voting in your name. After that you stay signed in on this device.",
              "Choose one finalist in every category, and check your choices.",
              "Cast your ballot. You get one, and it can't be changed afterwards.",
            ]} />
            <ClosingDays only="voting" className="mt-6 text-lead font-bold" />
            {hasSavedChoices && <p className="mt-6 max-w-[56ch] text-muted">If you started on this device, enter the same email to pick up where you left off.</p>}
            {/* A ballot kept from an earlier visit can be refused before this one is open. */}
            {error && <p role="alert" className="error mt-10 max-w-[52ch]">{error}</p>}
            <div className="mt-10"><StaffEmailGate onContinue={openBallot} /></div>
          </>
        ) : (
          <section aria-live="polite">
            <h1 className="wide max-w-[14ch] text-display">
              {statusError ? "We can't reach the ballot" : isLive === false ? "Finalist voting is closed" : "Checking the ballot"}
            </h1>
            <p role={statusError ? "alert" : undefined} className="mt-6 max-w-[52ch] text-lead text-muted">
              {statusError || (isLive !== false ? "One moment." : "HR will open it once the finalists are ready. This page opens by itself when that happens.")}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {statusError && <button type="button" onClick={() => void refreshStatus()} className="btn">Try again</button>}
              <Link href="/voting" className="btn btn-quiet">Nominate instead</Link>
            </div>
          </section>
        )}
        </div>
      </main>
      <Footer />
    </>
  );
}

type CheckProps = {
  ballot: Ballot;
  choices: Record<string, string>;
  email: string;
  onChange: (categoryId: string) => void;
  onCast: () => void;
};

/** The whole ballot on one page, because it cannot be changed once it is cast. */
function CheckChoices({ ballot, choices, email, onChange, onCast }: CheckProps) {
  return (
    <section aria-labelledby="check-heading" className="max-w-[60rem]">
      <h1 id="check-heading" ref={focusOnArrival} tabIndex={-1} className="wide text-display outline-none">Check your choices</h1>
      <p className="mt-6 max-w-[56ch] text-lead text-muted">
        Voting as <span className="wrap-anywhere">{email}</span>. You get one ballot, and it can&apos;t be changed once you cast it.
      </p>
      <ul className="mt-10 space-y-3">
        {ballot.categories.map((category) => {
          const finalist = category.finalists.find(({ id }) => id === choices[category.id]);
          return (
            <li key={category.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold">{category.title}</h2>
                <p className="hand text-3xl wrap-anywhere">{finalist?.displayName}</p>
              </div>
              <button type="button" onClick={() => onChange(category.id)} className="btn btn-quiet btn-small">
                Change<span className="sr-only"> {category.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={onCast} className="btn mt-8">Cast your ballot</button>
    </section>
  );
}

function Contest({ category, chosen, onChoose }: { category: BallotCategory; chosen?: string; onChoose: (finalistId: string) => void }) {
  const award = COMMUNITY_AWARD_CATEGORIES.find((item) => item === category.title);
  const description = category.description || (award && COMMUNITY_AWARD_DESCRIPTIONS[award]);

  return (
    <fieldset className="grid gap-x-12 gap-y-6 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:p-8">
      <legend className="sr-only">{category.title}</legend>
      <div>
        <h2 className="wide text-[clamp(1.5rem,1.1rem+1.6vw,2.375rem)]">{category.title}</h2>
        {description && <p className="mt-3 max-w-[48ch] text-muted">{description}</p>}
      </div>
      <div className="self-start overflow-hidden rounded-xl border border-line">
        {category.finalists.map((finalist) => (
          <label key={finalist.id} className="group flex cursor-pointer items-center gap-4 border-t border-line px-3 py-3 transition-colors duration-150 first:border-t-0 hover:bg-wash has-checked:inked has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand sm:px-4">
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
              <img src={withBasePath(finalist.photoUrl)} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
            )}
            <span className="min-w-0">
              <span className="block text-lead font-bold">{finalist.displayName}</span>
              {finalist.department && <span className="block text-sm text-muted group-has-checked:text-paper/80">{finalist.department}</span>}
              {finalist.details && <span className="mt-1 block text-sm">{finalist.details}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
