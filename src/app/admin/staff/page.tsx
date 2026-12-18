"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminMenu } from "@/components/admin/AdminMenu";
import { ManagerRoster, type RosterEntry, type RosterMember } from "@/components/admin/ManagerRoster";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { RequestError, requestJson, sendJson } from "@/lib/requestJson";
import type { StaffRow } from "@/lib/staffFile";

export default function AdminStaffPage() {
  const [signedOut, setSignedOut] = useState(false);
  const [roster, setRoster] = useState<RosterMember[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setRoster((await requestJson("/api/admin/roster")).staff as RosterMember[]);
  }, []);

  const open = useCallback(async () => {
    setError("");
    try {
      await load();
    } catch (openError) {
      if (openError instanceof RequestError && openError.status === 401) setSignedOut(true);
      else setError(openError instanceof Error ? openError.message : "Unable to open the staff list.");
    }
  }, [load]);

  useEffect(() => {
    const first = window.setTimeout(() => void open(), 0);
    return () => window.clearTimeout(first);
  }, [open]);

  /** Runs one change against the server and reports how it went. Resolves to true on success. */
  const run = async (action: () => Promise<string>): Promise<boolean> => {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const done = await action();
      await load();
      setNotice(done);
      return true;
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "That did not work. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveMember = (member: RosterEntry) => run(async () => {
    await requestJson("/api/admin/roster", sendJson("POST", member));
    return `${member.displayName} is on the list${member.role === "manager" ? " as a manager" : ""}.`;
  });

  const uploadStaff = (people: StaffRow[]) => run(async () => {
    const { added, updated, turnedOff } = await requestJson("/api/admin/roster/import", sendJson("POST", { people }));
    return `Staff list saved: ${added} added, ${updated} updated.${turnedOff ? ` ${turnedOff} of them stay turned off.` : ""}`;
  });

  const toggleMember = (member: RosterMember) => void run(async () => {
    await requestJson("/api/admin/roster", sendJson("PATCH", { email: member.email, active: !member.active }));
    return `${member.displayName} is turned ${member.active ? "off" : "on"}.`;
  });

  const linkEmail = (member: RosterMember, personalEmail: string) => run(async () => {
    await requestJson("/api/admin/roster", sendJson("PATCH", { email: member.email, personalEmail }));
    return personalEmail ? `${member.displayName} can now get codes at ${personalEmail.trim()}.` : `${member.displayName} gets codes at work only now.`;
  });

  return (
    <>
      <Navbar />
      <main className="wrap py-10 sm:py-16">
        {!signedOut && <AdminMenu />}
        <h1 className="wide text-display">Staff list</h1>

        {signedOut ? (
          <div className="mt-8">
            <p className="text-lead text-muted">Sign in first. Any of the admins can change this list.</p>
            <Link href="/admin" className="btn mt-6">Go to sign-in</Link>
          </div>
        ) : !roster ? (
          <div className="mt-8">
            {error ? (
              <>
                <p role="alert" className="error">{error}</p>
                <button type="button" onClick={() => void open()} className="btn btn-small mt-4">Try again</button>
              </>
            ) : <p role="status" className="text-lead text-muted">Opening the staff list</p>}
          </div>
        ) : (
          <>
            <ManagerRoster roster={roster} busy={busy} onSave={saveMember} onUpload={uploadStaff} onToggle={toggleMember} onLink={linkEmail} />
            <div className={`sticky bottom-0 z-10 bg-paper ${notice || error ? "mt-10 border-t-2 border-ink py-4" : ""}`}>
              {error && <p role="alert" className="error">{error}</p>}
              <p role="status" className="font-bold empty:hidden">{!error && notice}</p>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
