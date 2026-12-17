"use client";

import Link from "next/link";
import { bringIntoView } from "@/components/Delivery";
import { NameLine } from "@/components/nominate/NameLine";
import { emptyLegacyNominee, legacyProblem, type LegacyNominee, type NominationDraft } from "@/lib/nominationDraft";
import type { Person } from "@/lib/people";
import { LEGACY_DEPARTMENTS, LEGACY_GUIDING_QUESTION } from "@/lib/types";

type Props = {
  draft: NominationDraft;
  staff: readonly Person[];
  onChange: (change: Partial<NominationDraft>) => void;
  onSubmit: () => void;
  error: string;
  onError: (message: string) => void;
};

export function LegacyForm({ draft, staff, onChange, onSubmit, error, onError }: Props) {
  const setNominee = (index: number, change: Partial<LegacyNominee>) =>
    onChange({ legacy: draft.legacy.map((nominee, at) => (at === index ? { ...nominee, ...change } : nominee)) });

  const pickNominee = (index: number, { name, department }: Person) => {
    const listed = LEGACY_DEPARTMENTS.find((item) => item.toLowerCase() === department.toLowerCase());
    setNominee(index, { nomineeName: name, nomineeDepartment: listed ?? draft.legacy[index].nomineeDepartment });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const problem = legacyProblem(draft);
    onError(problem);
    if (!problem) onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-4xl">
      <p className="max-w-[62ch] text-lead">
        For active managers and management members with manager access on the roster. If that isn&apos;t you, choose
        Community awards instead.
      </p>
      <blockquote className="inked my-8 p-6 sm:p-10">
        <p className="wide text-[clamp(1.25rem,1rem+1.1vw,1.875rem)] !leading-[1.15]">“{LEGACY_GUIDING_QUESTION}”</p>
      </blockquote>
      <p className="max-w-[62ch] text-muted">
        Submit at least two nominees and the department each one represents. Add more to nominate across departments; the
        same person can be listed again for a different one. Management weighs everyone against the complete LEGACY
        framework, so there is no pillar to choose.
      </p>

      {draft.legacy.map((nominee, index) => (
        <fieldset key={index} className="mt-10 space-y-6 border-t-2 border-ink pt-6">
          <legend className="sr-only">Nominee {index + 1}</legend>
          <div className="grid items-end gap-x-6 gap-y-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <NameLine
              id={`legacy-name-${index}`}
              label={`Nominee ${index + 1}`}
              value={nominee.nomineeName}
              onChange={(nomineeName) => setNominee(index, { nomineeName })}
              people={staff}
              hasStaffList={staff.length > 0}
              department={nominee.nomineeDepartment}
              onPick={(person) => pickNominee(index, person)}
            />
            <div>
              <label htmlFor={`legacy-department-${index}`} className="label">Department</label>
              <select id={`legacy-department-${index}`} value={nominee.nomineeDepartment} onChange={(event) => setNominee(index, { nomineeDepartment: event.target.value })} className="field">
                <option value="">Select a department</option>
                {LEGACY_DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor={`legacy-response-${index}`} className="label">What have you seen them do?</label>
            <textarea
              id={`legacy-response-${index}`}
              aria-describedby={`legacy-hint-${index}`}
              maxLength={5000}
              rows={5}
              value={nominee.response}
              onChange={(event) => setNominee(index, { response: event.target.value })}
              className="field"
            />
            <p id={`legacy-hint-${index}`} className="mt-2 text-sm text-muted">Specific examples of punctuality, work rate, independent leadership, and growth over time.</p>
          </div>
          {draft.legacy.length > 2 && (
            <button type="button" onClick={() => onChange({ legacy: draft.legacy.filter((_, at) => at !== index) })} className="link text-sm">Remove nominee {index + 1}</button>
          )}
        </fieldset>
      ))}
      <button type="button" onClick={() => onChange({ legacy: [...draft.legacy, emptyLegacyNominee()] })} className="btn btn-quiet btn-small mt-8">Add another nominee</button>

      <label className="mt-10 flex gap-3">
        <input type="checkbox" checked={draft.acceptedRules} onChange={(event) => onChange({ acceptedRules: event.target.checked })} className="check" />
        <span>I have based these nominations on genuine appreciation and not mockery, and followed the nomination rules.</span>
      </label>
      {error && <p ref={bringIntoView} role="alert" className="error mt-8">{error}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button type="submit" className="btn">Send {draft.legacy.length} LEGACY nominees</button>
        <Link href="/about#guidelines" className="link py-2.5">Review award rules</Link>
      </div>
    </form>
  );
}
