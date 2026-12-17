"use client";

import { useState } from "react";
import type { ClosingDates } from "@/lib/closingDates";

type Props = {
  dates: ClosingDates;
  busy: boolean;
  onSave: (dates: ClosingDates) => Promise<boolean>;
};

const FIELDS = [["nominationsCloseOn", "Last day to nominate"], ["votingClosesOn", "Last day to vote"]] as const;

export function ClosingDatesForm({ dates, busy, onSave }: Props) {
  const [draft, setDraft] = useState(dates);
  const changed = FIELDS.some(([key]) => draft[key] !== dates[key]);

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    void onSave(draft);
  };

  return (
    <section aria-labelledby="dates-heading" className="mt-12">
      <h2 id="dates-heading" className="text-lead font-bold">Dates staff see</h2>
      <p id="dates-note" className="mt-1 max-w-[62ch] text-muted">
        Shown on the site until the day is over. Nothing closes by itself: you close voting with the button above, and nominations stay open.
      </p>
      <form onSubmit={save} className="mt-5 grid items-end gap-4 sm:grid-cols-[14rem_14rem_auto] sm:justify-start">
        {FIELDS.map(([key, label]) => (
          <div key={key}>
            <label htmlFor={key} className="label">{label}</label>
            <input id={key} type="date" aria-describedby="dates-note" value={draft[key] ?? ""} onChange={(event) => setDraft({ ...draft, [key]: event.target.value || null })} className="field" />
          </div>
        ))}
        <button type="submit" disabled={busy || !changed} className="btn">Save dates</button>
      </form>
    </section>
  );
}
