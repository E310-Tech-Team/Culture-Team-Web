"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminMenu } from "@/components/admin/AdminMenu";
import { AdminSignIn } from "@/components/admin/AdminSignIn";
import { needsFinalists, type CategoryDraft } from "@/components/admin/BallotCategoryEditor";
import { NextSteps } from "@/components/admin/NextSteps";
import { CountBars, DayColumns, ShareBars } from "@/components/admin/OverviewCharts";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { upcomingDay } from "@/lib/closingDates";
import { daysLeft, lagosDay, nextSteps, peopleNominated, perAward, perDay, takingPart, type Member } from "@/lib/overview";
import { RequestError, requestJson } from "@/lib/requestJson";
import { ALL_AWARDS } from "@/lib/tally";
import type { NominationSubmission } from "@/lib/types";

type Overview = {
  nominations: NominationSubmission[];
  members: Member[];
  settings: { isLive?: boolean; nominationsCloseOn: string | null };
  categories: CategoryDraft[];
};

export default function AdminOverviewPage() {
  const [signedOut, setSignedOut] = useState(false);
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [nominations, roster, ballot] = await Promise.all([
        requestJson("/api/nominations"),
        requestJson("/api/admin/roster"),
        requestJson("/api/admin/ballot"),
      ]);
      setData({
        nominations: nominations.nominations as NominationSubmission[],
        members: roster.staff as Member[],
        settings: ballot.settings as Overview["settings"],
        categories: ballot.categories as CategoryDraft[],
      });
      setSignedOut(false);
    } catch (loadError) {
      const needsSignIn = loadError instanceof RequestError && loadError.status === 401;
      setSignedOut(needsSignIn);
      if (!needsSignIn) setError(loadError instanceof Error ? loadError.message : "Unable to load the overview.");
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load]);

  return (
    <>
      <Navbar />
      <main className="wrap py-10 sm:py-16">
        {signedOut ? <AdminSignIn onSignedIn={load} /> : (
          <>
            <AdminMenu />
            <h1 className="wide text-display">Overview</h1>
            {error && (
              <div role="alert" className="mt-8">
                <p className="error">{error}</p>
                <button type="button" onClick={() => void load()} className="btn btn-small mt-4">Try again</button>
              </div>
            )}
            {!data && !error && <p role="status" className="mt-4 text-lead text-muted">Opening the overview</p>}
            {data && <Dashboard {...data} />}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}

function Dashboard({ nominations, members, settings, categories }: Overview) {
  const today = lagosDay(new Date());
  const left = daysLeft(settings.nominationsCloseOn, today);
  const isLive = Boolean(settings.isLive);
  const votes = categories.reduce((sum, { finalists }) => sum + finalists.reduce((total, { votes: count = 0 }) => total + count, 0), 0);
  const part = takingPart(nominations, members);
  const share = part.staff ? Math.round((part.onList / part.staff) * 100) : 0;
  const nominees = peopleNominated(nominations);
  // Older anonymous nominations come back without the nominator's email, so they cannot be counted as taking part.
  const unnamed = nominations.filter(({ nominatorEmail }) => !nominatorEmail?.trim()).length;
  const days = perDay(nominations, today);
  const steps = nextSteps({
    staff: part.staff,
    managers: members.filter(({ active, role }) => active && role === "manager").length,
    closeOnSet: Boolean(settings.nominationsCloseOn),
    ballotReady: categories.some(({ isEnabled }) => isEnabled) && !categories.some(needsFinalists),
    isLive,
    votes,
  });

  return (
    <>
      <p className="mt-4 text-lead text-muted">{stage(isLive, votes, left)}</p>

      <dl className="mt-10 grid grid-cols-2 border-t-2 border-ink lg:grid-cols-4">
        <Figure label="Nominations" value={nominations.length.toLocaleString("en-GB")}>
          {nominations.length ? `Sent by ${part.people} ${part.people === 1 ? "colleague" : "colleagues"}` : "None yet"}
        </Figure>
        <Figure label="Taking part" value={`${share}%`}>
          {part.staff ? (
            <>
              {part.onList} of the {part.staff} on the staff list
              <span aria-hidden="true" className="mt-2 block h-2 bg-wash"><span className="block h-full bg-brand" style={{ width: `${share}%` }} /></span>
            </>
          ) : "No staff list yet"}
          {unnamed > 0 && <span className="mt-2 block">{unnamed} without a nominator&apos;s email {unnamed === 1 ? "is" : "are"} not counted</span>}
        </Figure>
        <Figure label="People nominated" value={nominees.toLocaleString("en-GB")}>
          Across the {ALL_AWARDS.length} awards
        </Figure>
        <Figure label="Days left to nominate" value={left === null ? "Not set" : left < 0 ? "Closed" : String(left)}>
          {left === null ? <Link href="/admin/ballot" className="link">Set the last day</Link>
            : left < 0 ? "The last day has passed"
            : left === 0 ? "Today is the last day"
            : `Last day ${upcomingDay(settings.nominationsCloseOn)}`}
        </Figure>
      </dl>

      <div className="mt-14 grid gap-x-12 gap-y-14 lg:grid-cols-2">
        <NextSteps steps={steps} />
        <Chart heading="Nominations each day" note="Counted by the day in Lagos.">
          {days.length ? <DayColumns days={days} /> : <p className="text-muted">No nominations yet.</p>}
        </Chart>
        <Chart heading="Nominations for each award" note="An award near the bottom may need a push.">
          <CountBars rows={perAward(nominations)} label="Nominations for each award" />
        </Chart>
        <Chart heading="Taking part by department" note="Share of each department on the staff list who have nominated.">
          {part.departments.length ? <ShareBars rows={part.departments} /> : (
            <p className="text-muted"><Link href="/admin/staff" className="link">Upload HR&apos;s staff list</Link> to see who is taking part.</p>
          )}
        </Chart>
      </div>
    </>
  );
}

/** Where the awards stand today, in one sentence. */
function stage(isLive: boolean, votes: number, left: number | null): string {
  if (isLive) return "Voting is open.";
  if (votes > 0) return "Voting has closed.";
  if (left === null) return "Nominations are open.";
  if (left > 1) return `Nominations are open for ${left} more days.`;
  if (left === 1) return "Nominations close tomorrow.";
  return left === 0 ? "Today is the last day to nominate." : "Nominations have closed.";
}

function Figure({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col border-b-2 border-ink py-5 pr-4 even:pl-4 lg:pl-4 lg:first:pl-0">
      <dt className="text-muted">{label}</dt>
      <dd className="wide mt-1 text-title leading-none">{value}</dd>
      <dd className="mt-2 text-sm text-muted">{children}</dd>
    </div>
  );
}

function Chart({ heading, note, children }: { heading: string; note: string; children: React.ReactNode }) {
  return (
    <section aria-label={heading}>
      <h2 className="wide text-title">{heading}</h2>
      <p className="mt-1 mb-5 text-muted">{note}</p>
      {children}
    </section>
  );
}
