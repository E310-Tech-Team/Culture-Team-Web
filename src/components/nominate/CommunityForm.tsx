"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { bringIntoView } from "@/components/Delivery";
import { AwardDeck } from "@/components/nominate/AwardDeck";
import { NameLine } from "@/components/nominate/NameLine";
import { shortAwardName } from "@/lib/awardsContent";
import {
  CATCHPHRASE, cheerFor, CLIQUE, communityProblem, countComplete, departmentAfterRename, emptyNomination, isStarted, missingFrom,
  nomineeLabel, REVIEW_STEP, suggestionsFor,
  type CommunityNomination, type NominationDraft,
} from "@/lib/nominationDraft";
import type { Person } from "@/lib/people";
import { AWARD_REASONS, toggleReason } from "@/lib/reasons";
import { COMMUNITY_AWARD_CATEGORIES, COMMUNITY_AWARD_DESCRIPTIONS } from "@/lib/types";

type Props = {
  draft: NominationDraft;
  /** HR's list without the person signed in. Empty until an admin uploads it. */
  staff: readonly Person[];
  /** The person signed in, when they are on that list. */
  signer: Person | null;
  onChange: (change: Partial<NominationDraft>) => void;
  onSubmit: () => void;
  error: string;
  onError: (message: string) => void;
};

const TOTAL = COMMUNITY_AWARD_CATEGORIES.length;

export function CommunityForm({ draft, staff, signer, onChange, onSubmit, error, onError }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState(1);
  const { step } = draft;
  /** The award somebody said yes to, or came for by a link or the index. Its form opens instead of its card. */
  const [chosen, setChosen] = useState(() => (Number(new URLSearchParams(window.location.search).get("award")) === step + 1 ? step : null));
  const isReview = step === REVIEW_STEP;
  const category = COMMUNITY_AWARD_CATEGORIES[Math.min(step, TOTAL - 1)];
  const started = isStarted(category, draft.community[category]);
  const missing = missingFrom(category, draft.community[category]);
  const done = countComplete(draft);
  const isCard = !isReview && !started && chosen !== step;

  const goTo = (next: number, message = "", change: Partial<NominationDraft> = {}) => {
    setDirection(next < step ? -1 : 1);
    setChosen(null);
    onChange({ ...change, step: next });
    onError(message);
  };
  const choose = (award: number) => {
    goTo(award);
    setChosen(award);
  };
  const nominate = () => {
    flushSync(() => setChosen(step));
    panel.current?.querySelector<HTMLElement>("input, textarea")?.focus();
  };
  const skip = () => goTo(step + 1, "", { community: { ...draft.community, [category]: emptyNomination(category) } });

  const arrivedAt = useRef(step);
  useEffect(() => {
    if (arrivedAt.current === step) return;
    arrivedAt.current = step;
    heading.current?.focus({ preventScroll: true });
    const card = heading.current?.closest("article");
    if (card) card.scrollIntoView({ block: "nearest" });
    else heading.current?.scrollIntoView({ block: "center" });
  }, [step]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isReview) {
      if (started && missing) onError(missing);
      else goTo(step + 1);
      return;
    }
    const problem = communityProblem(draft);
    if (!problem) onSubmit();
    else if (problem.step === REVIEW_STEP) onError(problem.message);
    else goTo(problem.step, problem.message);
  };

  const steps = (
    <ol>
      {COMMUNITY_AWARD_CATEGORIES.map((item, index) => {
        const name = nomineeLabel(item, draft.community[item]);
        const complete = !missingFrom(item, draft.community[item]);
        return (
          <li key={item} className="border-t border-line">
            <button
              type="button"
              onClick={() => choose(index)}
              aria-current={index === step ? "step" : undefined}
              className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-1.5 text-left text-sm font-semibold hover:bg-wash aria-[current=step]:inked"
            >
              <span className="min-w-0">{shortAwardName(item)}</span>
              {name && <span className="hand max-w-[45%] truncate text-xl">{name}</span>}
              <span className="sr-only">{complete ? "complete" : isStarted(item, draft.community[item]) ? "needs more detail" : "nobody chosen"}</span>
            </button>
          </li>
        );
      })}
      <li className="border-y border-line">
        <button
          type="button"
          onClick={() => goTo(REVIEW_STEP)}
          aria-current={isReview ? "step" : undefined}
          className="flex min-h-11 w-full items-center px-3 py-1.5 text-left text-sm font-semibold hover:bg-wash aria-[current=step]:inked"
        >
          Review and send
        </button>
      </li>
    </ol>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="gap-x-14 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="mb-8 lg:sticky lg:top-26 lg:mb-0 lg:self-start">
        <p className="font-bold lg:mb-3">{done} of {TOTAL} done. <span className="font-normal text-muted">{cheerFor(done)}</span></p>
        <progress value={done} max={TOTAL} aria-label="Awards completed" className="mt-2 block h-2 w-full appearance-none border border-brand bg-paper lg:hidden [&::-moz-progress-bar]:bg-brand [&::-webkit-progress-bar]:bg-paper [&::-webkit-progress-value]:bg-brand" />
        <details key={step} className="mt-3 lg:hidden">
          <summary className="link inline-block list-none py-3 text-sm [&::-webkit-details-marker]:hidden">See all awards</summary>
          <nav aria-label="Awards" className="mt-2">{steps}</nav>
        </details>
        <nav aria-label="Awards" className="hidden lg:block">{steps}</nav>
      </div>

      <div ref={panel} key={`${step} ${isCard}`} className={`min-w-0 ${isCard ? "" : "step-in"}`} style={{ "--from": `${direction * 24}px` } as React.CSSProperties}>
        {isReview ? (
          <Review draft={draft} signer={signer} onChange={onChange} onChoose={choose} headingRef={heading} error={error} />
        ) : isCard ? (
          <AwardDeck step={step} direction={direction} headingRef={heading} onNominate={nominate} onSkip={() => goTo(step + 1)} />
        ) : (
          <Category
            key={category}
            category={category}
            number={step + 1}
            draft={draft}
            staff={staff}
            headingRef={heading}
            onChange={(entry) => {
              setChosen(step); // Emptying the form again must not turn it back into a card under someone's hands.
              onChange({ community: { ...draft.community, [category]: entry } });
            }}
          />
        )}

        {error && <p id="nomination-error" ref={bringIntoView} role="alert" className="error mt-8">{error}</p>}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {step > 0 && <button type="button" onClick={() => goTo(step - 1)} className={isCard ? "link min-h-11" : "btn btn-quiet"}>{isCard ? "Bring back the last one" : "Back"}</button>}
          {!isCard && <button type="submit" className="btn">{isReview ? sendLabel(done) : step === TOTAL - 1 ? "Review" : "Next award"}</button>}
          {!isReview && !isCard && missing && (
            <button type="button" onClick={skip} className="btn btn-quiet">{started ? "Clear and skip" : "Skip this award"}</button>
          )}
        </div>
      </div>
    </form>
  );
}

function sendLabel(count: number): string {
  if (count === 0) return "Send nominations";
  if (count === 1) return "Send 1 nomination";
  return `Send ${count === TOTAL ? "all " : ""}${count} nominations`;
}

type CategoryProps = {
  category: (typeof COMMUNITY_AWARD_CATEGORIES)[number];
  number: number;
  draft: NominationDraft;
  staff: readonly Person[];
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onChange: (entry: CommunityNomination) => void;
};

function Category({ category, number, draft, staff, headingRef, onChange }: CategoryProps) {
  const entry = draft.community[category];
  const suggest = (member?: number) => ({ people: suggestionsFor(draft, staff, category, member), hasStaffList: staff.length > 0 });
  const reasons = AWARD_REASONS[category] ?? [];
  const isCatchphrase = category === CATCHPHRASE;
  const setMember = (index: number, change: { name?: string; department?: string }) =>
    onChange({ ...entry, cliqueMembers: entry.cliqueMembers.map((member, at) => (at === index ? { ...member, ...change } : member)) });

  const reason = (
    <div>
      <label htmlFor="nomination-reason" className="label">{isCatchphrase ? "What is the catchphrase?" : "Why them?"}</label>
      {reasons.length > 0 && (
        <div role="group" aria-labelledby="ready-reasons" className="mb-4">
          <p id="ready-reasons" className="mb-3 text-muted">Tap any that fit, or write your own.</p>
          <div className="flex flex-wrap gap-2">
            {reasons.map((ready) => (
              <button
                key={ready}
                type="button"
                aria-pressed={entry.reason.includes(ready)}
                onClick={() => onChange({ ...entry, reason: toggleReason(entry.reason, ready) })}
                className="min-h-11 border-2 border-brand px-3 py-2 text-left text-sm font-semibold transition-transform duration-150 hover:bg-wash active:scale-[0.98] aria-pressed:inked"
              >
                {ready}
              </button>
            ))}
          </div>
        </div>
      )}
      <textarea
        id="nomination-reason"
        maxLength={5000}
        rows={isCatchphrase ? 2 : 4}
        value={entry.reason}
        onChange={(event) => onChange({ ...entry, reason: event.target.value })}
        placeholder={isCatchphrase ? "The exact words" : "One specific, respectful example"}
        className="field"
      />
    </div>
  );

  return (
    <>
      <p className="font-semibold text-muted">Award {number} of {TOTAL}</p>
      <h2 ref={headingRef} tabIndex={-1} className="wide mt-2 text-title outline-none">{category}</h2>
      <p className="mt-4 max-w-[60ch] text-lead text-muted">{COMMUNITY_AWARD_DESCRIPTIONS[category]}</p>

      <div className="mt-8 space-y-7">
        {category === CLIQUE ? (
          <>
            {entry.cliqueMembers.map((member, index) => (
              <fieldset key={index} className="grid items-end gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <legend className="sr-only">Clique member {index + 1}</legend>
                <NameLine
                  id={`clique-name-${index}`}
                  label={`Member ${index + 1}`}
                  value={member.name}
                  onChange={(name) => setMember(index, { name, department: departmentAfterRename(draft, staff, category, name, index) })}
                  {...suggest(index)}
                  department={member.department}
                  onPick={(person) => setMember(index, person)}
                />
                <div>
                  <label htmlFor={`clique-department-${index}`} className="label">Department</label>
                  <input id={`clique-department-${index}`} maxLength={160} autoComplete="off" value={member.department} onChange={(event) => setMember(index, { department: event.target.value })} className="field" />
                </div>
                {entry.cliqueMembers.length > 2 && (
                  <button type="button" onClick={() => onChange({ ...entry, cliqueMembers: entry.cliqueMembers.filter((_, at) => at !== index) })} className="link justify-self-start text-sm">
                    Remove member {index + 1}
                  </button>
                )}
              </fieldset>
            ))}
            <button type="button" onClick={() => onChange({ ...entry, cliqueMembers: [...entry.cliqueMembers, { name: "", department: "" }] })} className="btn btn-quiet btn-small">
              Add another member
            </button>
            {reason}
          </>
        ) : (
          <>
            {isCatchphrase && reason}
            <NameLine
              id="nominee-name"
              label={isCatchphrase ? "Who says it?" : "Their name"}
              value={entry.nomineeName}
              onChange={(nomineeName) => onChange({ ...entry, nomineeName, nomineeDepartment: departmentAfterRename(draft, staff, category, nomineeName) })}
              {...suggest()}
              department={entry.nomineeDepartment}
              onPick={(person) => onChange({ ...entry, nomineeName: person.name, nomineeDepartment: person.department })}
            />
            <div className="max-w-md">
              <label htmlFor="nominee-department" className="label">
                Their department{!isCatchphrase && <span className="font-normal text-muted"> (optional)</span>}
              </label>
              <input id="nominee-department" maxLength={160} autoComplete="off" value={entry.nomineeDepartment} onChange={(event) => onChange({ ...entry, nomineeDepartment: event.target.value })} className="field" />
            </div>
            {!isCatchphrase && reason}
          </>
        )}
      </div>
    </>
  );
}

type ReviewProps = {
  draft: NominationDraft;
  signer: Person | null;
  onChange: Props["onChange"];
  onChoose: (award: number) => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  error: string;
};

function reviewNote(draft: NominationDraft): string {
  const done = countComplete(draft);
  const halfFilled = COMMUNITY_AWARD_CATEGORIES.filter((category) => isStarted(category, draft.community[category])).length - done;
  if (halfFilled) return `${halfFilled === 1 ? "One award is" : `${halfFilled} awards are`} half filled. Finish or clear ${halfFilled === 1 ? "it" : "them"} before you send.`;
  if (done === 0) return "Choose someone for at least one award before you send. Somebody must deserve something.";
  if (done === TOTAL) return `All ${TOTAL} awards are sent together. You can change any name until then.`;
  return `You have filled in ${done} of ${TOTAL} awards. You can send without the others, but each email sends one set, so you can't add them later.`;
}

function Review({ draft, signer, onChange, onChoose, headingRef, error }: ReviewProps) {
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1} className="wide text-title outline-none">Check, then send</h2>
      <p className="mt-4 max-w-[60ch] text-lead text-muted">{reviewNote(draft)}</p>

      <ul className="mt-8 border-b-2 border-ink">
        {COMMUNITY_AWARD_CATEGORIES.map((category, index) => {
          const entry = draft.community[category];
          const missing = missingFrom(category, entry);
          const name = nomineeLabel(category, entry);
          const started = isStarted(category, entry);
          return (
            <li key={category} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-t-2 border-ink py-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">{category}</h3>
                {name && <p className="hand truncate text-3xl">{name}</p>}
                {missing && <p className={started ? "text-sm font-semibold text-alert" : "text-sm text-muted"}>{started ? missing : "Skipped"}</p>}
              </div>
              <button type="button" onClick={() => onChoose(index)} className="btn btn-quiet btn-small">
                {started ? "Change" : "Choose"}<span className="sr-only"> {category}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {signer ? (
        <div className="mt-10">
          <p className="font-bold">Signed by you</p>
          <p className="hand sign-here pt-1 text-[clamp(2rem,1.5rem+2vw,3.25rem)] wrap-anywhere">{signer.name}</p>
        </div>
      ) : (
        <div className="mt-10 grid items-end gap-x-6 gap-y-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <NameLine id="nominator-name" label="Signed by you" value={draft.nominatorName} onChange={(nominatorName) => onChange({ nominatorName })} placeholder="Your full name" />
          <div>
            <label htmlFor="nominator-department" className="label">Your department<span className="font-normal text-muted"> (optional)</span></label>
            <input id="nominator-department" maxLength={160} autoComplete="organization" value={draft.nominatorDepartment} onChange={(event) => onChange({ nominatorDepartment: event.target.value })} className="field" />
          </div>
        </div>
      )}
      <p className="mt-3 text-sm text-muted">Your name and work email are recorded with every nomination, for the Culture Team only. Nobody you nominate is told who chose them, or why.</p>

      <div className="mt-8 space-y-4" aria-describedby={error ? "nomination-error" : undefined}>
        <label className="flex gap-3">
          <input type="checkbox" checked={draft.acceptedRules} onChange={(event) => onChange({ acceptedRules: event.target.checked })} className="check" />
          <span>I have based these nominations on genuine appreciation, not mockery, and followed the applicable category rules.</span>
        </label>
        <label className="flex gap-3">
          <input type="checkbox" checked={draft.confirmedNoSelfNominations} onChange={(event) => onChange({ confirmedNoSelfNominations: event.target.checked })} className="check" />
          <span>I confirm that none of these nominations are for myself.</span>
        </label>
      </div>
    </>
  );
}
