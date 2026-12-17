import { isCompanyEmail } from "./companyEmail.ts";
import type { Person } from "./people.ts";

export type StaffRow = Person & { email: string };

/** Rows of a CSV file. A quoted value can hold commas, line breaks, and quotes written twice. */
function readCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  // Each turn reads one value and what ends it: a comma, a line break, or the end of the file.
  for (const [, quoted, plain, end] of text.replace(/^﻿/, "").matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g)) {
    row = [...row, (quoted?.replace(/""/g, '"') ?? plain).trim()];
    if (end === ",") continue;
    if (row.some(Boolean)) rows.push(row);
    row = [];
  }
  return rows;
}

/**
 * The name, work email and department of each person in the files HR exports, and what could not be used.
 * It runs in the admin's browser, so phone numbers and the rest of the file never leave it.
 */
export function readStaffFiles(files: ReadonlyArray<{ name: string; text: string }>): { people: StaffRow[]; problems: string[] } {
  const people = new Map<string, StaffRow>();
  const problems: string[] = [];
  for (const file of files) {
    const [header = [], ...rows] = readCsv(file.text);
    const column = (title: string) => header.findIndex((cell) => cell.toLowerCase() === title);
    const [name, email, department, status] = ["name", "email", "department", "status"].map(column);
    if (name < 0 || email < 0 || department < 0) {
      problems.push(`${file.name} was not used. It needs Name, Email and Department columns, saved as a CSV file.`);
      continue;
    }
    rows.forEach((row, index) => {
      const person = { name: row[name] ?? "", email: (row[email] ?? "").toLowerCase(), department: row[department] ?? "" };
      const isActive = status < 0 || row[status]?.toLowerCase() === "active";
      const problem = isActive ? problemWith(person) : `${person.name} is not active in HR.`;
      if (problem) problems.push(`${file.name}, row ${index + 2}: ${problem}`);
      else people.set(person.email, person);
    });
  }
  return { people: [...people.values()], problems };
}

function problemWith({ name, email, department }: StaffRow): string {
  if (!name) return "there is no name.";
  if (`${name}${department}`.includes("�")) return `${name} has letters that can't be read. Use HR's own file, not a copy saved from Excel.`;
  return isCompanyEmail(email) ? "" : `${name} needs an @r4cglobal.org email in HR.`;
}
