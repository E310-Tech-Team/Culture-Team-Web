import { inLagos } from "./closingDates.ts";
import { ALL_AWARDS, awardOf, personKey } from "./tally.ts";
import type { NominationSubmission } from "./types.ts";

/** One bar of a chart: what it counts, and how many. */
export type Count = { label: string; count: number };
export type Member = { email: string; department: string; role: string; active: boolean };
export type DepartmentShare = { department: string; people: number; staff: number };
export type Step = { label: string; href: string; done: boolean };

/** What the checklist needs to know, read from the staff list and the ballot. */
export type Progress = {
  staff: number;
  managers: number;
  closeOnSet: boolean;
  ballotReady: boolean;
  isLive: boolean;
  votes: number;
};

const DAY_MS = 86_400_000;

/** The office's calendar day (YYYY-MM-DD) for a moment, so a nomination at 00:30 counts on the right day. */
export function lagosDay(at: string | Date): string {
  return inLagos(new Date(at));
}

const nextDay = (day: string): string => new Date(Date.parse(day) + DAY_MS).toISOString().slice(0, 10);

/** Nominations on each day from the first one to today, quiet days included as zero. */
export function perDay(nominations: readonly NominationSubmission[], today: string): Count[] {
  const counts = new Map<string, number>();
  for (const { createdAt } of nominations) {
    const day = lagosDay(createdAt);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const days = [...counts.keys()].sort();
  if (!days.length) return [];
  const last = days[days.length - 1] > today ? days[days.length - 1] : today;
  const result: Count[] = [];
  for (let day = days[0]; day <= last; day = nextDay(day)) result.push({ label: day, count: counts.get(day) ?? 0 });
  return result;
}

/** Every award, the most nominated first; an award nobody has chosen yet shows as zero. */
export function perAward(nominations: readonly NominationSubmission[]): Count[] {
  const counts = new Map(ALL_AWARDS.map((award) => [award, 0]));
  for (const nomination of nominations) {
    const award = awardOf(nomination);
    counts.set(award, (counts.get(award) ?? 0) + 1);
  }
  return [...counts].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
}

export function peopleNominated(nominations: readonly NominationSubmission[]): number {
  return new Set(nominations.map(({ nomineeName }) => personKey(nomineeName))).size;
}

/** Who has nominated: everyone once, how many of them are on the active staff list, and each department's share. */
export function takingPart(nominations: readonly NominationSubmission[], members: readonly Member[]) {
  const nominators = new Set(nominations.flatMap(({ nominatorEmail }) => nominatorEmail?.trim() ? [nominatorEmail.trim().toLowerCase()] : []));
  const active = members.filter(({ active }) => active);
  const departments = new Map<string, DepartmentShare>();
  for (const { email, department: given } of active) {
    const department = given.trim() || "No department";
    const row = departments.get(department) ?? { department, people: 0, staff: 0 };
    departments.set(department, { ...row, staff: row.staff + 1, people: row.people + (nominators.has(email.toLowerCase()) ? 1 : 0) });
  }
  return {
    people: nominators.size,
    onList: active.filter(({ email }) => nominators.has(email.toLowerCase())).length,
    staff: active.length,
    departments: [...departments.values()].sort((a, b) => b.people / b.staff - a.people / a.staff || a.department.localeCompare(b.department)),
  };
}

/** Days from today to the last day to nominate: 0 on the day itself, below 0 once it has passed. */
export function daysLeft(closeOn: string | null, today: string): number | null {
  return closeOn ? Math.round((Date.parse(closeOn) - Date.parse(today)) / DAY_MS) : null;
}

/** The organisers' steps from docs/06 Phase 7, each ticked off by what the portal can see. */
export function nextSteps({ staff, managers, closeOnSet, ballotReady, isLive, votes }: Progress): Step[] {
  const opened = isLive || votes > 0;
  return [
    { label: "Upload HR's staff list", href: "/admin/staff", done: staff > 0 },
    { label: "Mark the managers", href: "/admin/staff", done: managers > 0 },
    { label: "Set the last day to nominate", href: "/admin/ballot", done: closeOnSet },
    { label: "Pick at least two finalists for each award", href: "/admin/ballot", done: ballotReady || opened },
    { label: "Open voting", href: "/admin/ballot", done: opened },
    { label: "Close voting after the last day", href: "/admin/ballot", done: !isLive && votes > 0 },
  ];
}
