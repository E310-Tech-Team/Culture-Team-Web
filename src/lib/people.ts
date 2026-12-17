export type Person = { name: string; department: string };

/** "Ọlá" and "ola" are the same to someone typing on a plain keyboard. */
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();
}

const wordsOf = (text: string) => fold(text).split(/[\s-]+/).filter(Boolean);

/** People whose name has a word starting with each word typed, then those who only match with their department. */
export function findPeople<T extends Person>(people: readonly T[], query: string): T[] {
  const typed = wordsOf(query);
  const matches = (words: string[]) => typed.every((start) => words.some((word) => word.startsWith(start)));
  const byName = people.filter(({ name }) => matches(wordsOf(name)));
  const byDepartment = people.filter((person) => !byName.includes(person) && matches(wordsOf(`${person.name} ${person.department}`)));
  return [...byName, ...byDepartment];
}

export const sameName = (one: string, other: string) => fold(one) === fold(other);

/** The one person with this full name. The department only decides between people who share it. */
export function exactPerson<T extends Person>(people: readonly T[], name: string, department = ""): T | undefined {
  const named = people.filter((person) => sameName(person.name, name));
  const found = named.length > 1 ? named.filter((person) => sameName(person.department, department)) : named;
  return found.length === 1 ? found[0] : undefined;
}
