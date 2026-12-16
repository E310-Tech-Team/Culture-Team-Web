"use client";

import { useEffect, useEffectEvent, useId, useRef } from "react";
import { X } from "lucide-react";
import { LEGACY_GUIDING_QUESTION, type NominationSubmission } from "@/lib/types";

interface NominationInspectionDialogProps {
  submission: NominationSubmission;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const LEGACY_RESPONSE_FIELDS = [
  ["Good Example", "goodExample"],
  ["Integrity", "integrity"],
  ["Consistency", "consistency"],
  ["Work Ethic", "workEthic"],
  ["Pressure Handling", "pressureHandling"],
  ["Ownership & Accountability", "ownershipAccountability"],
  ["Helping Others", "helpingOthers"],
  ["Respect & Consideration", "respectConsideration"],
  ["Initiative", "initiative"],
  ["Leadership Moment", "leadershipMoment"],
  ["Workplace Impact", "workplaceImpact"],
  ["Why Champion", "whyChampion"],
] as const satisfies readonly [string, keyof NominationSubmission][];

function responseText(submission: NominationSubmission, key: keyof NominationSubmission): string {
  const value = submission[key];
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Modal dialog for reading one nomination in full. Traps keyboard focus inside itself, closes on
 * Escape or a backdrop click, and returns focus to the control that opened it.
 */
export function NominationInspectionDialog({ submission, onClose }: NominationInspectionDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  // Effect Event: always calls the latest onClose without re-running the focus-trap effect.
  const requestClose = useEffectEvent(() => onClose());
  const titleId = useId();
  const descriptionId = useId();
  const legacyHeadingId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    (focusable()[0] ?? dialog).focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusable();
      if (items.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !(active instanceof Node && dialog.contains(active));
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, []);

  const isLegacy = submission.awardTrack !== "community";
  const isCatchphrase = submission.awardCategory === "Best Catchphrase of the Year";
  const reason = submission.nominationReason?.trim() ?? "";
  const guidingResponse = responseText(submission, "guidingQuestionResponse");
  const hasLegacyFieldResponses = LEGACY_RESPONSE_FIELDS.some(([, key]) => responseText(submission, key));
  const showReason = !isLegacy || (
    reason !== "" &&
    reason !== responseText(submission, "whyChampion") &&
    reason !== guidingResponse
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto focus:outline-none"
      >
        <div className="p-4 sm:p-6 bg-gradient-to-r from-[#091420] to-[#122238] text-white flex items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-white/70 font-bold">Full Nomination Citation</span>
            <h2 id={titleId} className="text-2xl font-serif font-bold text-white">
              {isCatchphrase ? "Said by:" : "Nominee:"} {submission.nomineeName}
            </h2>
            <p id={descriptionId} className="text-xs text-white/80 mt-0.5">
              Dept: {submission.nomineeDepartment || "N/A"} &middot; Submitted on {new Date(submission.createdAt).toLocaleString()}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspection"
            className="w-9 h-9 shrink-0 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F844]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 bg-[#F8FAFC]">
          <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs">
            <span className="font-bold text-slate-600 uppercase tracking-wider">Submitted by:</span>{" "}
            {submission.isAnonymous ? (
              <span className="italic text-slate-500">Anonymous Submission</span>
            ) : (
              <span className="font-medium text-[#091420]">
                {submission.nominatorName || "Colleague"}{" "}
                {submission.nominatorDepartment ? `(${submission.nominatorDepartment})` : ""}{" "}
                {submission.nominatorEmail ? `• ${submission.nominatorEmail}` : ""}
              </span>
            )}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Award track</dt>
              <dd className="mt-1 text-sm font-bold text-[#091420]">{isLegacy ? "LEGACY Culture Champion" : "Staff-Voted Community Award"}</dd>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Award category</dt>
              <dd className="mt-1 text-sm font-bold text-[#091420]">{submission.awardCategory || "LEGACY Culture Champion"}</dd>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Submitter role</dt>
              <dd className="mt-1 text-sm font-bold text-[#091420]">{submission.nominatorRole || "Staff"}</dd>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {isCatchphrase ? "Speaker's department" : "Nominee department"}
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#091420]">{submission.nomineeDepartment || "Not provided"}</dd>
            </div>
          </dl>

          {submission.friendshipCliqueMembers && (
            <div className="p-5 rounded-2xl bg-white border border-slate-200">
              <h3 className="text-sm font-bold text-[#091420]">Friendship clique group and members</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">{submission.friendshipCliqueMembers}</p>
            </div>
          )}

          {submission.selectedLegacyPillars?.length ? (
            <div className="p-5 rounded-2xl bg-white border border-slate-200">
              <h3 className="text-sm font-bold text-[#091420]">LEGACY pillars identified</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {submission.selectedLegacyPillars.map((pillar) => (
                  <li key={pillar} className="px-3 py-1.5 rounded-full bg-[#091420] text-[#D2F844] text-[11px] font-bold">
                    {pillar}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {showReason && (
            <div className="p-5 rounded-2xl bg-white border border-slate-200">
              <h3 className="text-sm font-bold text-[#091420] mb-2">
                {isLegacy ? "Additional nomination reason" : isCatchphrase ? "Catchphrase" : "Nomination reason"}
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">{reason || "No response provided"}</p>
            </div>
          )}

          {isLegacy && (guidingResponse || hasLegacyFieldResponses) && (
            <section aria-labelledby={legacyHeadingId} className="p-5 rounded-2xl bg-white border border-slate-200">
              <h3 id={legacyHeadingId} className="text-sm font-bold text-[#091420]">
                LEGACY evaluation responses
              </h3>
              {guidingResponse && (
                <div className="mt-4">
                  <h4 className="text-xs font-bold text-[#091420]">{LEGACY_GUIDING_QUESTION}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">{guidingResponse}</p>
                </div>
              )}
              {hasLegacyFieldResponses && (
                <ol className="mt-4 space-y-4">
                  {LEGACY_RESPONSE_FIELDS.map(([label, key], index) => {
                    const answer = responseText(submission, key);
                    return (
                      <li key={key} className="border-t border-slate-100 pt-4 first:border-t-0 first:pt-0">
                        <div className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#091420] text-[#D2F844] text-[10px] font-bold"
                          >
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-[#091420]">
                              <span className="sr-only">Response {index + 1}: </span>
                              {label}
                            </h4>
                            <p className={`mt-2 text-xs leading-relaxed whitespace-pre-wrap ${answer ? "text-slate-700" : "italic text-slate-400"}`}>
                              {answer || "No response provided"}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#091420] text-white text-xs font-semibold hover:bg-[#122238] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D2F844] focus-visible:ring-offset-2"
          >
            Close Inspection
          </button>
        </div>
      </div>
    </div>
  );
}
