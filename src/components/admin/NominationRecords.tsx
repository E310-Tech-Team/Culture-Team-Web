"use client";

import { useState } from "react";
import { ALL_AWARDS } from "@/components/admin/AwardStandings";
import { NominationInspectionDialog } from "@/components/NominationInspectionDialog";
import { awardOf, personKey } from "@/lib/tally";
import type { NominationSubmission } from "@/lib/types";

const PAGE_SIZE = 50;

type Props = {
  nominations: NominationSubmission[];
  award: string;
  person: string;
  onAward: (award: string) => void;
  onPerson: (person: string) => void;
};

function matches(nomination: NominationSubmission, query: string): boolean {
  return [nomination.nomineeName, nomination.nominatorName, nomination.nomineeDepartment, awardOf(nomination), nomination.friendshipCliqueMembers]
    .some((value) => value?.toLowerCase().includes(query));
}

export function NominationRecords({ nominations, award, person, onAward, onPerson }: Props) {
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [reading, setReading] = useState<NominationSubmission | null>(null);

  const query = search.trim().toLowerCase();
  const found = nominations.filter((nomination) =>
    (!award || awardOf(nomination) === award) &&
    (!person || personKey(nomination.nomineeName) === person) &&
    (!query || matches(nomination, query)));

  return (
    <section aria-labelledby="records-heading" className="mt-16">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="records-heading" className="wide text-title">Every nomination</h2>
          <p className="mt-3 text-muted">
            <span role="status">{found.length === nominations.length ? `${found.length} in total, newest first.` : `${found.length} of ${nominations.length} match.`}</span>{" "}
            {person && <button type="button" onClick={() => onPerson("")} className="link text-ink">Show everyone</button>}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:w-[36rem]">
          <div>
            <label htmlFor="record-search" className="mb-1 block text-sm font-bold">Search</label>
            <input id="record-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or department" className="field field-small" />
          </div>
          <div>
            <label htmlFor="record-award" className="mb-1 block text-sm font-bold">Award</label>
            <select id="record-award" value={award} onChange={(event) => onAward(event.target.value)} className="field field-small">
              <option value="">All awards</option>
              {ALL_AWARDS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
      </div>

      {found.length === 0 ? (
        <p className="mt-8 border-y-2 border-ink py-10 text-lead text-muted">
          {nominations.length === 0 ? "Nominations will appear here as staff send them." : "Nothing matches. Try a shorter search or another award."}
        </p>
      ) : (
        <table className="mt-8 w-full table-fixed border-b-2 border-ink text-left text-sm">
          <caption className="sr-only">Nominations, newest first</caption>
          <thead>
            <tr className="border-b-2 border-ink align-bottom">
              <th scope="col" className="py-2 pr-4">Nominee</th>
              <th scope="col" className="hidden py-2 pr-4 md:table-cell">Award</th>
              <th scope="col" className="hidden w-[30%] py-2 pr-4 lg:table-cell">Reason</th>
              <th scope="col" className="hidden py-2 pr-4 md:table-cell">From</th>
              <th scope="col" className="hidden w-20 py-2 pr-4 sm:table-cell">Date</th>
              <th scope="col" className="w-20 py-2"><span className="sr-only">Read</span></th>
            </tr>
          </thead>
          <tbody>
            {found.slice(0, limit).map((nomination) => (
              <tr key={nomination.id} className="border-t border-line hover:bg-wash">
                <th scope="row" className="py-3 pr-4 font-normal break-words">
                  <span className="block text-base font-bold">{nomination.nomineeName}</span>
                  <span className="text-muted">{nomination.nomineeDepartment}</span>
                  <span className="block text-muted md:hidden">{awardOf(nomination)}</span>
                </th>
                <td className="hidden py-3 pr-4 md:table-cell">{awardOf(nomination)}</td>
                <td className="hidden truncate py-3 pr-4 text-muted lg:table-cell">{nomination.nominationReason || nomination.whyChampion || nomination.goodExample || "None given"}</td>
                <td className="hidden py-3 pr-4 break-words md:table-cell">{nomination.isAnonymous ? "Anonymous" : nomination.nominatorName || "Colleague"}</td>
                <td className="hidden py-3 pr-4 sm:table-cell">{new Date(nomination.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
                <td className="py-3 text-right">
                  <button type="button" onClick={() => setReading(nomination)} className="btn btn-quiet btn-small">
                    Read<span className="sr-only"> the nomination for {nomination.nomineeName}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {found.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)} className="btn btn-quiet mt-6">Show {Math.min(PAGE_SIZE, found.length - limit)} more</button>
      )}

      {reading && <NominationInspectionDialog submission={reading} onClose={() => setReading(null)} />}
    </section>
  );
}
