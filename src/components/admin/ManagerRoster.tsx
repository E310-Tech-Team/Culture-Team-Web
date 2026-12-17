"use client";

import { useRef, useState } from "react";
import { StaffUpload } from "@/components/admin/StaffUpload";
import type { StaffRow } from "@/lib/staffFile";

export type RosterMember = {
  email: string;
  displayName: string;
  department: string;
  role: "staff" | "manager";
  active: boolean;
  /** Where else a code for this person can go, when an admin has linked one. */
  personalEmail: string | null;
};
/** What an admin types to add or correct someone. */
export type RosterEntry = Omit<RosterMember, "active" | "personalEmail">;

type Props = {
  roster: RosterMember[];
  busy: boolean;
  /** Resolves to true once saved, so a failed save keeps what was typed. */
  onSave: (member: RosterEntry) => Promise<boolean>;
  onUpload: (people: StaffRow[]) => Promise<boolean>;
  onToggle: (member: RosterMember) => void;
  /** Links a personal email, or takes it off again when it is "". */
  onLink: (member: RosterMember, personalEmail: string) => Promise<boolean>;
};

const EMPTY = { email: "", displayName: "", department: "", role: "manager" } as const satisfies RosterEntry;

export function ManagerRoster({ roster, busy, onSave, onUpload, onToggle, onLink }: Props) {
  const [member, setMember] = useState<RosterEntry>(EMPTY);
  const change = (part: Partial<typeof member>) => setMember({ ...member, ...part });

  const managers = roster.filter(({ role }) => role === "manager");
  const others = roster.filter(({ role }) => role !== "manager");
  const rows = { busy, onToggle, onSave, onLink };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (await onSave(member)) setMember(EMPTY);
  };

  return (
    <>
      <p className="mt-4 max-w-[62ch] text-muted">
        These names are suggested when people nominate, and only to someone signed in with a company email. Managers on the
        list can also send LEGACY Champion nominations. Turning someone off takes their name away and signs them out. If someone
        can&apos;t open their work email, link their Gmail to their name below and their codes go there.
      </p>

      <StaffUpload listed={roster.filter(({ active }) => active).map(({ email }) => email)} busy={busy} onUpload={onUpload} />

      <h2 className="mt-12 text-lead font-bold">Add or correct one person</h2>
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
          <h2 className="mt-12 mb-4 text-lead font-bold">{managers.length} {managers.length === 1 ? "manager" : "managers"}</h2>
          {managers.length > 0 ? <Members members={managers} {...rows} /> : <p className="max-w-[62ch] text-muted">Nobody can nominate a LEGACY Champion yet. Open the list below and make someone a manager.</p>}
          {others.length > 0 && (
            <details className="mt-8">
              <summary className="link inline-block list-none py-3 text-lead [&::-webkit-details-marker]:hidden">See the other {others.length} on the list</summary>
              <div className="mt-2"><Members members={others} {...rows} /></div>
            </details>
          )}
        </>
      )}
    </>
  );
}

type MemberActions = Pick<Props, "busy" | "onSave" | "onToggle" | "onLink">;

function Members({ members, ...actions }: { members: RosterMember[] } & MemberActions) {
  return (
    <ul className="border-b-2 border-ink">
      {members.map((member) => <Member key={member.email} member={member} {...actions} />)}
    </ul>
  );
}

function Member({ member, busy, onSave, onToggle, onLink }: { member: RosterMember } & MemberActions) {
  const { email, displayName, department, role, active, personalEmail } = member;
  const otherRole = role === "manager" ? "staff" : "manager";
  /** The personal email being typed, or null while that form is closed. */
  const [draft, setDraft] = useState<string | null>(null);
  const field = `personal-${email}`;
  const opener = useRef<HTMLButtonElement>(null);

  const link = async (next: string) => {
    if (!await onLink(member, next)) return;
    // The form goes away with the focus in it.
    opener.current?.focus();
    setDraft(null);
  };

  return (
    <li className="border-t border-ink px-2 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 wrap-anywhere">
          <p className="font-bold">{displayName}{!active && <span className="font-normal text-muted"> (turned off)</span>}</p>
          <p className="text-sm text-muted">{[department, email].filter(Boolean).join(", ")}</p>
          {personalEmail && <p className="text-sm">Codes can also go to {personalEmail}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {/* Saving someone also turns them on, so this waits until they are. */}
          {active && (
            <>
              <button ref={opener} type="button" aria-expanded={draft !== null} onClick={() => setDraft(draft === null ? personalEmail ?? "" : null)} className="btn btn-quiet btn-small">
                {personalEmail ? "Change" : "Link"} Gmail<span className="sr-only"> of {displayName}</span>
              </button>
              <button type="button" disabled={busy} onClick={() => void onSave({ email, displayName, department, role: otherRole })} className="btn btn-quiet btn-small">
                <span>Make <span className="sr-only">{displayName} </span>{otherRole}</span>
              </button>
            </>
          )}
          <button type="button" disabled={busy} onClick={() => onToggle(member)} className="btn btn-quiet btn-small">
            Turn {active ? "off" : "on"}<span className="sr-only"> {displayName}</span>
          </button>
        </div>
      </div>
      {draft !== null && (
        <form onSubmit={(event) => { event.preventDefault(); void link(draft); }} className="my-4 max-w-2xl">
          <label htmlFor={field} className="label">Personal email of {displayName}</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input id={field} type="email" required autoFocus autoComplete="off" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="name@gmail.com" aria-describedby={`${field}-why`} className="field" />
            <button type="submit" disabled={busy} className="btn">Link</button>
            {personalEmail && <button type="button" disabled={busy} onClick={() => void link("")} className="btn btn-quiet">Remove</button>}
          </div>
          <p id={`${field}-why`} className="mt-3 text-sm text-muted">
            Any personal email works. Ask {displayName} for it yourself, face to face or on a call. Whoever opens this inbox nominates and votes as them.
          </p>
        </form>
      )}
    </li>
  );
}
