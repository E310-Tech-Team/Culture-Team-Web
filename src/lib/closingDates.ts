/** The last day of each stage as YYYY-MM-DD, or null when it has not been set. */
export type ClosingDates = { nominationsCloseOn: string | null; votingClosesOn: string | null };

/** Lagos is one hour ahead of UTC all year. */
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

export function isCalendarDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** "Friday 8 January" until that day is over in Lagos, then "". */
export function upcomingDay(day: string | null, now = new Date()): string {
  const today = new Date(now.getTime() + LAGOS_OFFSET_MS).toISOString().slice(0, 10);
  if (!day || day < today) return "";
  const date = new Date(`${day}T00:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) => date.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
  return `${part({ weekday: "long" })} ${date.getUTCDate()} ${part({ month: "long" })}`;
}
