"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminMenu } from "@/components/admin/AdminMenu";
import { BallotCategoryEditor, needsFinalists, type CategoryDraft } from "@/components/admin/BallotCategoryEditor";
import { ClosingDatesForm } from "@/components/admin/ClosingDatesForm";
import { NomineeNotices } from "@/components/admin/NomineeNotices";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import type { ClosingDates } from "@/lib/closingDates";
import { RequestError, requestJson, sendJson } from "@/lib/requestJson";
import { clearDraft, loadDraft, saveDraft } from "@/lib/savedDraft";
import { tallyByAward, type Standing } from "@/lib/tally";
import type { NominationSubmission } from "@/lib/types";

type Ballot = { title: string; instructions: string; categories: CategoryDraft[] };
/** `startedFrom` is the saved ballot these edits were made on, so a newer one is not replaced unnoticed. */
type UnsavedEdits = { ballot: Ballot; startedFrom: string };

const EDITS_KEY = "culture-awards:ballot-edits:v1";

function readUnsavedEdits(): UnsavedEdits | null {
  try {
    const edits = loadDraft(EDITS_KEY) as UnsavedEdits | null;
    return Array.isArray(edits?.ballot?.categories) ? edits : null;
  } catch {
    return null;
  }
}

function forgetUnsavedEdits() {
  try {
    clearDraft(EDITS_KEY);
  } catch {
    // Nothing could have been kept in this browser.
  }
}

/** An empty required field can sit inside a closed category, where the browser cannot show its own message. */
function showFirstInvalidField(form: HTMLFormElement): boolean {
  const invalid = form.querySelector<HTMLInputElement>("input:invalid, textarea:invalid");
  if (!invalid) return false;
  invalid.closest("details")?.setAttribute("open", "");
  invalid.reportValidity();
  return true;
}

/** What still stands between this ballot and opening it, or null when nothing does. */
function blockerFor(categories: CategoryDraft[], hasUnsavedEdits: boolean): string | null {
  if (!categories.some(({ isEnabled }) => isEnabled)) return "Choose at least one award for staff to vote on.";
  const short = categories.filter(needsFinalists).map(({ title }) => title || "New category");
  if (short.length === 1) return `${short[0]} needs at least two finalists, or take it off the ballot.`;
  if (short.length > 1) return `${short.length} awards need at least two finalists, or take them off the ballot: ${short.join(", ")}.`;
  return hasUnsavedEdits ? "Save or discard your changes first." : null;
}

export default function AdminBallotPage() {
  const [access, setAccess] = useState<"checking" | "signed-out" | "ready">("checking");
  const [ballot, setBallot] = useState<Ballot | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [dates, setDates] = useState<ClosingDates>({ nominationsCloseOn: null, votingClosesOn: null });
  const [notices, setNotices] = useState({ tellNominees: false, peopleTold: 0 });
  const [edited, setEdited] = useState(false);
  const [unsaved, setUnsaved] = useState<UnsavedEdits | null>(null);
  const [savedVersion, setSavedVersion] = useState("");
  const [tally, setTally] = useState<Map<string, Standing[]>>(new Map());
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadBallot = useCallback(async () => {
    const data = await requestJson("/api/admin/ballot");
    const settings = data.settings as ({ title?: string; instructions?: string; isLive?: boolean; tellNominees: boolean; peopleTold: number } & ClosingDates) | undefined;
    const saved = {
      title: settings?.title || "End-of-Year Finalists",
      instructions: settings?.instructions || "",
      categories: data.categories as CategoryDraft[],
    };
    setBallot(saved);
    setSavedVersion(JSON.stringify(saved, (key, value) => (key === "votes" ? undefined : value)));
    setIsLive(settings?.isLive === true);
    if (settings) {
      setDates({ nominationsCloseOn: settings.nominationsCloseOn, votingClosesOn: settings.votingClosesOn });
      setNotices({ tellNominees: settings.tellNominees, peopleTold: settings.peopleTold });
    }
    setEdited(false);
  }, []);

  const open = useCallback(async () => {
    setError("");
    try {
      const [nominations] = await Promise.all([requestJson("/api/nominations"), loadBallot()]);
      setTally(tallyByAward(nominations.nominations as NominationSubmission[]));
      setUnsaved(readUnsavedEdits());
      setAccess("ready");
    } catch (openError) {
      if (openError instanceof RequestError && openError.status === 401) setAccess("signed-out");
      else setError(openError instanceof Error ? openError.message : "Unable to open the ballot.");
    }
  }, [loadBallot]);

  useEffect(() => {
    const first = window.setTimeout(() => void open(), 0);
    return () => window.clearTimeout(first);
  }, [open]);

  const edit = (next: Ballot) => {
    setBallot(next);
    setEdited(true);
    setUnsaved(null);
    setNotice("");
    try {
      saveDraft(EDITS_KEY, { ballot: next, startedFrom: savedVersion } satisfies UnsavedEdits);
    } catch {
      // Private browsing: the edits still live on this page until it closes.
    }
  };

  /** Runs one change against the server and reports how it went. Resolves to true on success. */
  const run = async (action: () => Promise<string>): Promise<boolean> => {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      setNotice(await action());
      return true;
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "That did not work. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveBallot = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (showFirstInvalidField(event.currentTarget)) return;
    void run(async () => {
      await requestJson("/api/admin/ballot", sendJson("PUT", ballot));
      forgetUnsavedEdits();
      await loadBallot();
      return "Ballot saved.";
    });
  };

  const toggleLive = () => {
    const question = isLive ? "Close finalist voting? Staff will not be able to vote until you open it again." : "Open finalist voting to all staff now?";
    if (!window.confirm(question)) return;
    void run(async () => {
      const data = await requestJson("/api/admin/ballot", sendJson("PATCH", { isLive: !isLive }));
      setIsLive(data.isLive === true);
      return data.isLive === true ? "Voting is open to staff." : "Voting is closed.";
    });
  };

  const saveDates = (next: ClosingDates) => run(async () => {
    await requestJson("/api/admin/dates", sendJson("PUT", next));
    setDates(next);
    return "Dates saved.";
  });

  const toggleNotices = () => {
    const tellNominees = !notices.tellNominees;
    if (tellNominees && !window.confirm("Email nominees from today? Everyone nominated before 4 pm today gets a message this afternoon or evening.")) return;
    void run(async () => {
      await requestJson("/api/admin/notices", sendJson("PUT", { tellNominees }));
      setNotices({ ...notices, tellNominees });
      return tellNominees ? "Nominees will be told from 4 pm each day." : "Nominees will not be told.";
    });
  };

  const changeCategory = (index: number, change: Partial<CategoryDraft>) => ballot && edit({
    ...ballot,
    categories: ballot.categories.map((category, at) => (at === index ? { ...category, ...change } : category)),
  });

  const blocker = ballot && blockerFor(ballot.categories, edited || unsaved !== null);

  return (
    <>
      <Navbar />
      <main className="wrap py-10 sm:py-16">
        {access !== "signed-out" && <AdminMenu />}
        <h1 className="wide text-display">Finalist ballot</h1>

        {access === "signed-out" ? (
          <div className="mt-8">
            <p className="text-lead text-muted">Sign in first. Any changes you made here are kept on this device.</p>
            <Link href="/admin" className="btn mt-6">Go to sign-in</Link>
          </div>
        ) : access === "checking" || !ballot ? (
          <div className="mt-8">
            {error ? (
              <>
                <p role="alert" className="error">{error}</p>
                <button type="button" onClick={() => void open()} className="btn btn-small mt-4">Try again</button>
              </>
            ) : <p role="status" className="text-lead text-muted">Opening the ballot</p>}
          </div>
        ) : (
          <>
            <section aria-label="Voting status" className={`mt-8 flex flex-col gap-5 border-2 p-5 sm:p-7 md:flex-row md:items-center md:justify-between ${isLive ? "inked border-brand" : "border-ink"}`}>
              <div>
                <p className="text-lead font-bold">{isLive ? "Voting is open to staff" : "Voting is closed"}</p>
                <p className={`mt-1 max-w-[62ch] ${isLive ? "text-paper/80" : "text-muted"}`}>{isLive ? "Close it to change the ballot." : blocker ?? "Everything is ready."}</p>
              </div>
              <button type="button" onClick={toggleLive} disabled={busy || (!isLive && blocker !== null)} className="btn shrink-0">{isLive ? "Close voting" : "Open voting"}</button>
            </section>

            {unsaved && !isLive && (
              <section aria-label="Unsaved changes" className="mt-6 flex flex-col gap-4 bg-wash p-5 sm:p-7 md:flex-row md:items-center md:justify-between">
                <div className="max-w-[58ch]">
                  <p className="font-bold">You have changes on this device that were never saved.</p>
                  {unsaved.startedFrom !== savedVersion && <p className="mt-1 text-muted">The ballot has been saved again since you made them. Bringing yours back and saving replaces that newer version.</p>}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => edit(unsaved.ballot)} className="btn btn-small">Bring them back</button>
                  <button type="button" onClick={() => { forgetUnsavedEdits(); setUnsaved(null); }} className="btn btn-quiet btn-small">Discard them</button>
                </div>
              </section>
            )}

            <ClosingDatesForm dates={dates} busy={busy} onSave={saveDates} />
            <NomineeNotices isOn={notices.tellNominees} peopleTold={notices.peopleTold} busy={busy} onToggle={toggleNotices} />

            <form id="ballot-form" onSubmit={saveBallot} noValidate className="mt-12">
              <fieldset disabled={isLive || busy} className="min-w-0">
                <legend className="sr-only">Ballot</legend>
                <div className="grid gap-6 lg:grid-cols-2">
                  <div>
                    <label htmlFor="ballot-title" className="label">Ballot title</label>
                    <input id="ballot-title" value={ballot.title} onChange={(event) => edit({ ...ballot, title: event.target.value })} maxLength={160} required className="field" />
                  </div>
                  <div>
                    <label htmlFor="ballot-instructions" className="label">Instructions for voters</label>
                    <textarea id="ballot-instructions" value={ballot.instructions} onChange={(event) => edit({ ...ballot, instructions: event.target.value })} maxLength={1000} rows={2} className="field" />
                  </div>
                </div>

                <h2 className="wide mt-14 mb-6 text-title">Awards on the ballot</h2>
                <div className="border-b-2 border-ink">
                  {ballot.categories.map((category, index) => (
                    <BallotCategoryEditor
                      key={category.categoryKey}
                      category={category}
                      standings={tally.get(category.title) ?? []}
                      onChange={(change) => changeCategory(index, change)}
                      onRemove={() => edit({ ...ballot, categories: ballot.categories.filter((_, at) => at !== index) })}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => edit({ ...ballot, categories: [...ballot.categories, { categoryKey: `custom-${Date.now()}`, title: "", description: "", isEnabled: true, finalists: [] }] })}
                  className="btn btn-quiet btn-small mt-6"
                >
                  Add another award
                </button>
              </fieldset>
            </form>

            <div className={`sticky bottom-0 z-10 flex flex-col gap-3 bg-paper sm:flex-row sm:items-center sm:justify-between ${edited || notice || error ? "mt-10 border-t-2 border-ink py-4" : ""}`}>
              {error && <p role="alert" className="error">{error}</p>}
              <p role="status" className="font-bold empty:hidden">{!error && (notice || (edited && "Changes kept on this device, not saved yet."))}</p>
              {edited && <button type="submit" form="ballot-form" disabled={busy} className="btn">{busy ? "Saving" : "Save ballot"}</button>}
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
