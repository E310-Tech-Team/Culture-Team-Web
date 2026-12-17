"use client";

import { personKey, type Standing } from "@/lib/tally";

export type FinalistDraft = {
  /** Present once saved. A saved finalist can be taken off the ballot but not deleted. */
  id?: string;
  displayName: string;
  department: string;
  details: string;
  photoUrl: string;
  isActive: boolean;
  votes?: number;
};

export type CategoryDraft = {
  id?: string;
  categoryKey: string;
  title: string;
  description: string;
  isEnabled: boolean;
  finalists: FinalistDraft[];
};

const MIN_FINALISTS = 2;
const MAX_SUGGESTIONS = 5;

export const activeFinalists = (category: CategoryDraft) => category.finalists.filter(({ isActive }) => isActive).length;
export const needsFinalists = (category: CategoryDraft) => category.isEnabled && activeFinalists(category) < MIN_FINALISTS;

function statusOf(category: CategoryDraft): string {
  if (!category.isEnabled) return "Not on the ballot";
  const count = activeFinalists(category);
  return needsFinalists(category) ? `${count} of at least ${MIN_FINALISTS} finalists` : `${count} finalists`;
}

type Props = {
  category: CategoryDraft;
  standings: readonly Standing[];
  onChange: (change: Partial<CategoryDraft>) => void;
  onRemove: () => void;
};

export function BallotCategoryEditor({ category, standings, onChange, onRemove }: Props) {
  const { categoryKey: key, finalists } = category;
  const listed = new Set(finalists.map(({ displayName }) => personKey(displayName)));
  const suggestions = standings.filter((standing) => !listed.has(standing.key)).slice(0, MAX_SUGGESTIONS);

  const addFinalist = (displayName = "", department = "") =>
    onChange({ finalists: [...finalists, { displayName, department, details: "", photoUrl: "", isActive: true }] });
  const changeFinalist = (index: number, change: Partial<FinalistDraft>) =>
    onChange({ finalists: finalists.map((finalist, at) => (at === index ? { ...finalist, ...change } : finalist)) });

  return (
    <details open={!category.id || undefined} className="group border-t-2 border-ink">
      <summary className="flex min-h-16 list-none items-center justify-between gap-4 px-2 py-3 hover:bg-wash group-open:bg-ink group-open:text-paper [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 text-lead font-bold">{category.title || "New category"}</span>
        <span className={`shrink-0 text-sm ${needsFinalists(category) ? "font-bold" : "text-muted group-open:text-smoke"}`}>{statusOf(category)}</span>
      </summary>

      <div className="space-y-6 px-2 pt-6 pb-12">
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={category.isEnabled} onChange={(event) => onChange({ isEnabled: event.target.checked })} className="check" />
          <span className="font-bold">Staff vote on this award</span>
        </label>
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <label htmlFor={`${key}-title`} className="label">Award name</label>
            <input id={`${key}-title`} value={category.title} onChange={(event) => onChange({ title: event.target.value })} maxLength={120} required className="field" />
          </div>
          <div>
            <label htmlFor={`${key}-description`} className="label">Description shown to voters</label>
            <textarea id={`${key}-description`} value={category.description} onChange={(event) => onChange({ description: event.target.value })} maxLength={500} rows={2} className="field" />
          </div>
        </div>

        <div>
          <h3 className="text-lead font-bold">Finalists</h3>
          {suggestions.length > 0 && (
            <div className="mt-3">
              <p className="text-sm text-muted">Most nominated by staff. Choose a name to add it.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {suggestions.map(({ key: person, name, department, count }) => (
                  <button key={person} type="button" onClick={() => addFinalist(name, department)} className="btn btn-quiet btn-small">
                    <span className="sr-only">Add </span>{name} <span className="font-normal">({count})</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {finalists.map((finalist, index) => {
            const field = `${key}-finalist-${index}`;
            return (
              <fieldset key={finalist.id ?? `new-${index}`} className="mt-6 grid gap-4 border-t border-ink pt-5 sm:grid-cols-2">
                <legend className="sr-only">Finalist {index + 1}</legend>
                <div>
                  <label htmlFor={`${field}-name`} className="label">Full name</label>
                  <input id={`${field}-name`} value={finalist.displayName} onChange={(event) => changeFinalist(index, { displayName: event.target.value })} maxLength={160} required className="field" />
                </div>
                <div>
                  <label htmlFor={`${field}-department`} className="label">Department</label>
                  <input id={`${field}-department`} value={finalist.department} onChange={(event) => changeFinalist(index, { department: event.target.value })} maxLength={160} className="field" />
                </div>
                <div>
                  <label htmlFor={`${field}-details`} className="label">A line about them <span className="font-normal text-muted">(optional)</span></label>
                  <textarea id={`${field}-details`} value={finalist.details} onChange={(event) => changeFinalist(index, { details: event.target.value })} maxLength={1000} rows={2} className="field" />
                </div>
                <div>
                  <label htmlFor={`${field}-photo`} className="label">Photo link <span className="font-normal text-muted">(optional)</span></label>
                  <input id={`${field}-photo`} value={finalist.photoUrl} onChange={(event) => changeFinalist(index, { photoUrl: event.target.value })} placeholder="https://" maxLength={1000} className="field" />
                </div>
                <div className="flex flex-wrap items-center gap-x-8 gap-y-3 sm:col-span-2">
                  <label className="flex min-h-11 items-center gap-3">
                    <input type="checkbox" checked={finalist.isActive} onChange={(event) => changeFinalist(index, { isActive: event.target.checked })} className="check" />
                    <span>On the ballot</span>
                  </label>
                  {typeof finalist.votes === "number" && <span className="text-muted tabular-nums">{finalist.votes} {finalist.votes === 1 ? "vote" : "votes"}</span>}
                  {!finalist.id && (
                    <button type="button" onClick={() => onChange({ finalists: finalists.filter((_, at) => at !== index) })} className="link py-2.5">
                      Remove<span className="sr-only"> {finalist.displayName || `finalist ${index + 1}`}</span>
                    </button>
                  )}
                </div>
              </fieldset>
            );
          })}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => addFinalist()} className="btn btn-quiet btn-small">Add someone else</button>
            {!category.id && <button type="button" onClick={onRemove} className="link px-2 py-2">Remove this category</button>}
          </div>
        </div>
      </div>
    </details>
  );
}
