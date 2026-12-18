import { COMMUNITY_AWARD_CATEGORIES, type NominationSubmission } from "./types.ts";

export const LEGACY_AWARD = "LEGACY Culture Champion";

export const ALL_AWARDS: readonly string[] = [...COMMUNITY_AWARD_CATEGORIES, LEGACY_AWARD];

export type Standing = { key: string; name: string; department: string; count: number };

/** Two spellings of a name that differ only in case or spacing are the same person. */
export function personKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

export function awardOf(nomination: NominationSubmission): string {
  return nomination.awardCategory || LEGACY_AWARD;
}

/** Each award's nominees, most nominated first. */
export function tallyByAward(nominations: readonly NominationSubmission[]): Map<string, Standing[]> {
  const awards = new Map<string, Map<string, Standing>>();
  for (const nomination of nominations) {
    const award = awardOf(nomination);
    const people = awards.get(award) ?? new Map<string, Standing>();
    const key = personKey(nomination.nomineeName);
    const known = people.get(key);
    people.set(key, {
      key,
      name: known?.name ?? nomination.nomineeName.trim(),
      department: known?.department || nomination.nomineeDepartment || "",
      count: (known?.count ?? 0) + 1,
    });
    awards.set(award, people);
  }
  return new Map([...awards].map(([award, people]) => [
    award,
    [...people.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  ]));
}

/** Everyone sharing first place. */
export function leadersOf(standings: readonly Standing[]): Standing[] {
  return standings.filter((standing) => standing.count === standings[0].count);
}
