"use client";

import { COMMUNITY_AWARD_CATEGORIES } from "@/lib/types";
import { leadersOf, LEGACY_AWARD, type Standing } from "@/lib/tally";

export const ALL_AWARDS: readonly string[] = [...COMMUNITY_AWARD_CATEGORIES, LEGACY_AWARD];

type Props = {
  tally: Map<string, Standing[]>;
  award: string;
  person: string;
  onAward: (award: string) => void;
  onPerson: (person: string) => void;
};

/** Who leads every award, or the full ranking once one award is chosen. */
export function AwardStandings({ tally, award, person, onAward, onPerson }: Props) {
  return (
    <section aria-labelledby="standings-heading">
      {award
        ? <OneAward award={award} standings={tally.get(award) ?? []} person={person} onAward={onAward} onPerson={onPerson} />
        : <EveryAward tally={tally} onAward={onAward} />}
    </section>
  );
}

function OneAward({ award, standings, person, onAward, onPerson }: Omit<Props, "tally"> & { standings: Standing[] }) {
  return (
    <>
      <button type="button" onClick={() => onAward("")} className="link py-2">All awards</button>
      <h2 id="standings-heading" className="wide mt-3 text-title">{award}</h2>
      <p className="mt-3 text-muted">
        {standings.length ? "Choose a person to read only their nominations." : "Nobody has been nominated yet."}
      </p>
      {standings.length > 0 && (
        <ol className="mt-6 gap-x-12 border-b-2 border-ink md:columns-2">
          {standings.map(({ key, name, department, count }) => (
            <li key={key} className="break-inside-avoid border-t-2 border-ink">
              <button
                type="button"
                aria-pressed={person === key}
                onClick={() => onPerson(person === key ? "" : key)}
                className="group flex w-full items-center justify-between gap-4 px-2 py-2.5 text-left hover:bg-wash aria-pressed:bg-ink aria-pressed:text-paper"
              >
                <span className="min-w-0">
                  <span className="hand block truncate text-3xl">{name}</span>
                  {department && <span className="block text-sm text-muted group-aria-pressed:text-smoke">{department}</span>}
                </span>
                <span className="wide text-2xl tabular-nums">{count}<span className="sr-only"> {count === 1 ? "nomination" : "nominations"}</span></span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

function EveryAward({ tally, onAward }: Pick<Props, "tally" | "onAward">) {
  return (
    <>
      <h2 id="standings-heading" className="wide text-title">Who is leading</h2>
      <p className="mt-3 text-muted">Choose an award to see everyone nominated for it.</p>
      <ul className="mt-6 border-b-2 border-ink">
        {ALL_AWARDS.map((award) => {
          const standings = tally.get(award) ?? [];
          const leaders = standings.length ? leadersOf(standings) : [];
          const count = leaders[0]?.count ?? 0;
          return (
            <li key={award} className="border-t-2 border-ink">
              <button
                type="button"
                onClick={() => onAward(award)}
                className="group grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 px-2 py-2 text-left hover:bg-ink hover:text-paper md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_8rem]"
              >
                <span className="font-bold">{award}</span>
                <span className="hand row-start-2 truncate text-3xl empty:hidden md:row-auto md:empty:block">
                  {leaders.length > 2 ? `${leaders[0].name} and ${leaders.length - 1} others` : leaders.map(({ name }) => name).join(" and ")}
                </span>
                <span className="text-sm text-muted tabular-nums group-hover:text-smoke md:text-right">
                  {count === 0 ? "Nobody yet" : `${count} ${count === 1 ? "nomination" : "nominations"}${leaders.length > 1 ? " each" : ""}`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
