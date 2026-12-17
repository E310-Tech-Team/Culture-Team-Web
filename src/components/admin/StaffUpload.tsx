"use client";

import { useState } from "react";
import { readStaffFiles, type StaffRow } from "@/lib/staffFile";

type Props = {
  /** Work emails of people on the list now who are not turned off. */
  listed: readonly string[];
  busy: boolean;
  /** Resolves to true once saved. */
  onUpload: (people: StaffRow[]) => Promise<boolean>;
};

const count = (number: number, one: string, many: string) => `${number} ${number === 1 ? one : many}`;

export function StaffUpload({ listed, busy, onUpload }: Props) {
  const [read, setRead] = useState<ReturnType<typeof readStaffFiles> | null>(null);
  const inFile = new Set(read?.people.map(({ email }) => email));
  const notInFile = listed.filter((email) => !inFile.has(email)).length;

  const readFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = await Promise.all([...(input.files ?? [])].map(async (file) => ({ name: file.name, text: await file.text() })));
    setRead(files.length ? readStaffFiles(files) : null);
    // Lets the same file be chosen again after HR corrects it.
    input.value = "";
  };

  const upload = async () => {
    if (read && await onUpload(read.people)) setRead(null);
  };

  return (
    <div className="mt-8 bg-wash p-5 sm:p-7">
      <label htmlFor="staff-file" className="label text-lead">Add everyone from HR</label>
      <p id="staff-file-help" className="max-w-[62ch] text-muted">
        In E310HR, open the Directory, tick everyone on each page, and choose Export CSV. Then choose that file here. Only
        names, work emails and departments are kept. Phone numbers never leave your computer.
      </p>
      <input id="staff-file" type="file" accept=".csv,text/csv" multiple aria-describedby="staff-file-help" disabled={busy} onChange={(event) => void readFiles(event)} className="field mt-4 max-w-xl file:mr-4 file:border-0 file:bg-transparent file:font-bold" />

      <div role="status">
        {read && (
          <p className="mt-5 max-w-[62ch] font-bold">
            {read.people.length ? `${count(read.people.length, "person is", "people are")} ready to add or update.` : "There is nobody to add in that file."}
            {read.people.length > 0 && notInFile > 0 && (
              <span className="font-normal"> {count(notInFile, "person on your list is", "people on your list are")} not in the file. They stay on it, so turn off anyone who has left.</span>
            )}
          </p>
        )}
        {read && read.problems.length > 0 && (
          <>
            <p className="error mt-5">{count(read.problems.length, "line was", "lines were")} left out:</p>
            <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
              {read.problems.map((problem) => <li key={problem}>{problem}</li>)}
            </ul>
          </>
        )}
      </div>
      {read && read.people.length > 0 && (
        <button type="button" disabled={busy} onClick={() => void upload()} className="btn mt-5">{busy ? "Saving" : `Save ${count(read.people.length, "person", "people")}`}</button>
      )}
    </div>
  );
}
