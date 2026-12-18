import type { Count, DepartmentShare } from "@/lib/overview";

const SHORT_DAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
/** "Thu 18 Dec" for a YYYY-MM-DD day. */
export const shortDay = (day: string): string => SHORT_DAY.format(new Date(day));

const ROW = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-t border-line py-2.5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_3.5rem]";
const BAR_SLOT = "order-last col-span-2 h-3 sm:order-none sm:col-span-1";
const TABLE_SUMMARY = "link inline-block list-none py-2.5 [&::-webkit-details-marker]:hidden";

/** Nominations each day as columns: the busiest day and today carry their number, the table has the rest. */
export function DayColumns({ days }: { days: readonly Count[] }) {
  const max = Math.max(...days.map(({ count }) => count), 1);
  const busiest = days.reduce((best, day) => (day.count > best.count ? day : best), days[0]);
  const last = days[days.length - 1];

  return (
    <figure>
      <div
        role="img"
        aria-label={`Nominations each day from ${shortDay(days[0].label)} to ${shortDay(last.label)}. The busiest day was ${shortDay(busiest.label)}, with ${busiest.count}.`}
        className="flex h-52 items-end gap-0.5 border-b border-ink pt-7"
      >
        {days.map((day) => (
          <div key={day.label} title={`${shortDay(day.label)}: ${day.count}`} className="group flex h-full min-w-0 flex-1 items-end justify-center">
            <div className="relative w-full max-w-6 bg-brand group-hover:bg-brand-bright" style={{ height: `${(day.count / max) * 100}%` }}>
              {(day === busiest || day === last) && (
                <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-sm font-bold tabular-nums">{day.count}</span>
              )}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex justify-between gap-4 text-sm text-muted">
        <span>{shortDay(days[0].label)}</span>
        {days.length > 1 && <span>{shortDay(last.label)}</span>}
      </figcaption>
      <details className="mt-2">
        <summary className={TABLE_SUMMARY}>Show as a table</summary>
        <table className="mt-2 w-full max-w-sm">
          <caption className="sr-only">Nominations each day</caption>
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th scope="col" className="py-2">Day</th>
              <th scope="col" className="py-2 text-right">Nominations</th>
            </tr>
          </thead>
          <tbody>
            {days.map(({ label, count }) => (
              <tr key={label} className="border-b border-line">
                <th scope="row" className="py-1.5 text-left font-normal">{shortDay(label)}</th>
                <td className="py-1.5 text-right tabular-nums">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** A ranked list of counts, each with a bar against the largest. */
export function CountBars({ rows, label }: { rows: readonly Count[]; label: string }) {
  const max = Math.max(...rows.map(({ count }) => count), 1);
  return (
    <ol aria-label={label} className="border-b border-line">
      {rows.map(({ label: name, count }) => (
        <li key={name} className={ROW}>
          <span className="min-w-0 break-words">{name}</span>
          <span aria-hidden="true" className={BAR_SLOT}>
            <span className="block h-full bg-brand" style={{ width: `${(count / max) * 100}%` }} />
          </span>
          <span className="text-right font-bold tabular-nums">{count}</span>
        </li>
      ))}
    </ol>
  );
}

/** Each department's share of people who have nominated, against a full track. */
export function ShareBars({ rows }: { rows: readonly DepartmentShare[] }) {
  return (
    <ol aria-label="Taking part by department" className="border-b border-line">
      {rows.map(({ department, people, staff }) => {
        const share = Math.round((people / staff) * 100);
        return (
          <li key={department} className={ROW}>
            <span className="min-w-0">
              <span className="block break-words">{department}</span>
              <span className="block text-sm text-muted">{people} of {staff} {staff === 1 ? "person" : "people"}</span>
            </span>
            <span aria-hidden="true" className={`${BAR_SLOT} bg-wash`}>
              <span className="block h-full bg-brand" style={{ width: `${share}%` }} />
            </span>
            <span className="text-right font-bold tabular-nums">{share}%</span>
          </li>
        );
      })}
    </ol>
  );
}
