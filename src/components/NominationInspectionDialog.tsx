"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { awardOf } from "@/lib/tally";
import { LEGACY_GUIDING_QUESTION, type NominationSubmission } from "@/lib/types";

interface NominationInspectionDialogProps {
  submission: NominationSubmission;
  onClose: () => void;
}

const LEGACY_RESPONSE_FIELDS = [
  ["Good example", "goodExample"],
  ["Integrity", "integrity"],
  ["Consistency", "consistency"],
  ["Work ethic", "workEthic"],
  ["Handling pressure", "pressureHandling"],
  ["Ownership and accountability", "ownershipAccountability"],
  ["Helping others", "helpingOthers"],
  ["Respect and consideration", "respectConsideration"],
  ["Initiative", "initiative"],
  ["Leadership moment", "leadershipMoment"],
  ["Workplace impact", "workplaceImpact"],
  ["Why Champion", "whyChampion"],
] as const satisfies readonly [string, keyof NominationSubmission][];

function responseText(submission: NominationSubmission, key: keyof NominationSubmission): string {
  const value = submission[key];
  return typeof value === "string" ? value.trim() : "";
}

function answersIn(submission: NominationSubmission): (readonly [string, string])[] {
  const reason = responseText(submission, "nominationReason");
  if (submission.awardTrack === "community") {
    const members = responseText(submission, "friendshipCliqueMembers");
    const reasonLabel = submission.awardCategory === "Best Catchphrase of the Year" ? "Catchphrase" : "Reason";
    return [...(members ? [["Members", members] as const] : []), [reasonLabel, reason || "None given"]];
  }
  const guidingResponse = responseText(submission, "guidingQuestionResponse");
  const repeatsAnotherAnswer = reason === responseText(submission, "whyChampion") || reason === guidingResponse;
  return [
    ["LEGACY pillars", submission.selectedLegacyPillars?.join(", ") ?? ""] as const,
    ["Additional reason", repeatsAnotherAnswer ? "" : reason] as const,
    [LEGACY_GUIDING_QUESTION, guidingResponse] as const,
    ...LEGACY_RESPONSE_FIELDS.map(([label, key]) => [label, responseText(submission, key)] as const),
  ].filter(([, text]) => text);
}

/** One nomination in full. The browser's own dialog keeps focus inside and returns it on close. */
export function NominationInspectionDialog({ submission, onClose }: NominationInspectionDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  const sender = submission.isAnonymous
    ? "Anonymous"
    : [submission.nominatorName || "Colleague", submission.nominatorDepartment, submission.nominatorEmail].filter(Boolean).join(", ");

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[min(46rem,calc(100%-1.5rem))] overflow-y-auto overscroll-contain border-2 border-ink bg-paper p-0 text-ink backdrop:bg-ink/70"
    >
      <div className="p-5 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <p className="pt-2.5 font-bold">{awardOf(submission)}</p>
          <button type="button" onClick={onClose} className="btn btn-quiet btn-small shrink-0">Close</button>
        </div>
        <h2 id={titleId} className="hand mt-4 text-[clamp(2.125rem,1.4rem+3.6vw,4.25rem)] break-words">{submission.nomineeName}</h2>
        {submission.nomineeDepartment && <p className="mt-1 text-muted">{submission.nomineeDepartment}</p>}

        <dl className="mt-7 space-y-6 border-t-2 border-ink pt-6">
          {answersIn(submission).map(([label, text]) => (
            <div key={label}>
              <dt className="font-bold">{label}</dt>
              <dd className="mt-1 max-w-[65ch] break-words whitespace-pre-wrap">{text}</dd>
            </div>
          ))}
          <div className="border-t border-line pt-5 text-sm">
            <dt className="font-bold">Sent by</dt>
            <dd className="mt-1 break-words text-muted">
              {sender} ({submission.nominatorRole || "staff"}) on{" "}
              {new Date(submission.createdAt).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}
            </dd>
          </div>
        </dl>
      </div>
    </dialog>
  );
}
