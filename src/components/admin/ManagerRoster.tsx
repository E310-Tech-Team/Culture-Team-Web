"use client";

import { useState } from "react";
import { StaffUpload } from "@/components/admin/StaffUpload";
import type { StaffRow } from "@/lib/staffFile";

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
  onUpload: (people: StaffRow[]) => Promise<boolean>;
  onToggle: (member: RosterMember) => void;
};

const EMPTY = { email: "", displayName: "", department: "", role: "manager" } as const satisfies Omit<RosterMember, "active">;

export function ManagerRoster({ roster, busy, onSave, onUpload, onToggle }: Props) {
  const [member, setMember] = useState<Omit<RosterMember, "active">>(EMPTY);
  const change = (part: Partial<typeof member>) => setMember({ ...member, ...part });

  const managers = roster.filter(({ role }) => role === "manager");
  const others = roster.filter(({ role }) => role !== "manager");
  const rows = { busy, onToggle, onSave };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await onSave(member)) setMember(EMPTY);
  };

  return (
    <section aria-labelledby="roster-heading" className="mt-20">
      <h2 id="roster-heading" className="wide text-title">Staff list</h2>
      <p className="mt-4 max-w-[62ch] text-muted">
        These names are suggested when people nominate, and only to someone signed in with a company email. Managers on the
        list can also send LEGACY Champion nominations. Turning someone off takes their name away and signs them out.
      </p>

      <StaffUpload listed={roster.filter(({ active }) => active).map(({ email }) => email)} busy={busy} onUpload={onUpload} />

      <h3 className="mt-12 text-lead font-bold">Add or correct one person</h3>
      <form onSubmit={save} className="mt-4 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto]">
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
        <>
          <h3 className="mt-12 mb-4 text-lead font-bold">{managers.length} {managers.length === 1 ? "manager" : "managers"}</h3>
          {managers.length > 0 ? <Members members={managers} {...rows} /> : <p className="max-w-[62ch] text-muted">Nobody can nominate a LEGACY Champion yet. Open the list below and make someone a manager.</p>}
          {others.length > 0 && (
            <details className="mt-8">
              <summary className="link inline-block list-none py-3 text-lead [&::-webkit-details-marker]:hidden">See the other {others.length} on the list</summary>
              <div className="mt-2"><Members members={others} {...rows} /></div>
            </details>
          )}
        </>
      )}
    </section>
  );
}

function Members({ members, busy, onSave, onToggle }: { members: RosterMember[] } & Pick<Props, "busy" | "onSave" | "onToggle">) {
  return (
    <ul className="border-b-2 border-ink">
      {members.map(({ active, ...member }) => {
        const otherRole = member.role === "manager" ? "staff" : "manager";
        return (
          <li key={member.email} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-ink px-2 py-3">
            <div className="min-w-0 break-words">
              <p className="font-bold">{member.displayName}{!active && <span className="font-normal text-muted"> (turned off)</span>}</p>
              <p className="text-sm text-muted">{[member.department, member.email].filter(Boolean).join(", ")}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {/* Saving someone also turns them on, so this waits until they are. */}
              {active && (
                <button type="button" disabled={busy} onClick={() => void onSave({ ...member, role: otherRole })} className="btn btn-quiet btn-small">
                  <span>Make <span className="sr-only">{member.displayName} </span>{otherRole}</span>
                </button>
              )}
              <button type="button" disabled={busy} onClick={() => onToggle({ ...member, active })} className="btn btn-quiet btn-small">
                Turn {active ? "off" : "on"}<span className="sr-only"> {member.displayName}</span>
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
