"use client";

import { useState } from "react";

export type RosterMember = {
  email: string;
  displayName: string;
  department: string;
  role: "staff" | "manager";
  active: boolean;
};

type Props = {
  roster: RosterMember[];
  busy: boolean;
  /** Resolves to true once saved, so a failed save keeps what was typed. */
  onSave: (member: Omit<RosterMember, "active">) => Promise<boolean>;
  onToggle: (member: RosterMember) => void;
};

const EMPTY = { email: "", displayName: "", department: "", role: "manager" } as const satisfies Omit<RosterMember, "active">;

export function ManagerRoster({ roster, busy, onSave, onToggle }: Props) {
  const [member, setMember] = useState<Omit<RosterMember, "active">>(EMPTY);
  const change = (part: Partial<typeof member>) => setMember({ ...member, ...part });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await onSave(member)) setMember(EMPTY);
  };

  return (
    <section aria-labelledby="roster-heading" className="mt-20">
      <h2 id="roster-heading" className="wide text-title">Who can nominate a Champion</h2>
      <p className="mt-4 max-w-[62ch] text-muted">
        Only active managers on this list can send LEGACY Champion nominations. Community awards are open to every company email.
      </p>

      <form onSubmit={save} className="mt-8 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto]">
        <div>
          <label htmlFor="roster-name" className="label">Full name</label>
          <input id="roster-name" value={member.displayName} onChange={(event) => change({ displayName: event.target.value })} required className="field" />
        </div>
        <div>
          <label htmlFor="roster-email" className="label">Work email</label>
          <input id="roster-email" type="email" value={member.email} onChange={(event) => change({ email: event.target.value })} placeholder="name@r4cglobal.org" required className="field" />
        </div>
        <div>
          <label htmlFor="roster-department" className="label">Department</label>
          <input id="roster-department" value={member.department} onChange={(event) => change({ department: event.target.value })} className="field" />
        </div>
        <div>
          <label htmlFor="roster-role" className="label">Role</label>
          <select id="roster-role" value={member.role} onChange={(event) => change({ role: event.target.value === "staff" ? "staff" : "manager" })} className="field">
            <option value="manager">Manager</option>
            <option value="staff">Staff</option>
          </select>
        </div>
        <button type="submit" disabled={busy} className="btn">Add or update</button>
      </form>

      {roster.length === 0 ? <p className="mt-8 border-t-2 border-ink pt-5 text-muted">Nobody is on the list yet.</p> : (
        <ul className="mt-8 border-b-2 border-ink">
          {roster.map((entry) => (
            <li key={entry.email} className="flex items-center justify-between gap-4 border-t border-ink px-2 py-3">
              <div className="min-w-0 break-words">
                <p className="font-bold">{entry.displayName}{!entry.active && <span className="font-normal text-muted"> (turned off)</span>}</p>
                <p className="text-sm text-muted">{[entry.role === "manager" ? "Manager" : "Staff", entry.department, entry.email].filter(Boolean).join(", ")}</p>
              </div>
              <button type="button" disabled={busy} onClick={() => onToggle(entry)} className="btn btn-quiet btn-small shrink-0">
                {entry.active ? "Turn off" : "Turn on"}<span className="sr-only"> {entry.displayName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
