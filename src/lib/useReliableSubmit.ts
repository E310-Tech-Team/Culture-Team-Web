"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { withBasePath } from "@/lib/basePath";
import { clearDraft, loadDraft, saveDraft } from "@/lib/savedDraft";
import { sendOnce } from "@/lib/sendOnce";

type Submission = {
  submissionId: string;
  body: Record<string, unknown>;
  /** What was sent first. If that copy was the one saved, later edits did not make it in. */
  firstBody: string;
  /** The person went back to edit, so nothing is sent until they submit again. */
  onHold?: boolean;
};
export type Answer = { status: number; data: Record<string, unknown>; editsLeftOut: boolean };

const FIRST_RETRY_SECONDS = 5;
const LONGEST_RETRY_SECONDS = 60;

/**
 * Sends a form so that it arrives exactly once, however poor the connection. The submission is kept on
 * the device under one id until the app gives a definite answer, and is re-sent on a timer, when the
 * connection returns, and when the page is next opened.
 */
export function useReliableSubmit(path: string, storageKey: string, onAnswer: (answer: Answer) => void) {
  const [phase, setPhase] = useState<"idle" | "sending" | "waiting">("idle");
  const [retryAt, setRetryAt] = useState(0);
  const submission = useRef<Submission | null>(null);
  const attempts = useRef(0);
  const inFlight = useRef(false);
  const answerHandler = useRef(onAnswer);
  useEffect(() => { answerHandler.current = onAnswer; }, [onAnswer]);

  const remember = useCallback((next: Submission | null) => {
    submission.current = next;
    try {
      if (next) saveDraft(storageKey, next);
      else clearDraft(storageKey);
    } catch {
      // Storage is blocked or full: the copy in memory still covers this visit.
    }
  }, [storageKey]);

  const deliver = useCallback(async () => {
    const current = submission.current;
    if (!current || current.onHold || inFlight.current) return;
    inFlight.current = true;
    setPhase("sending");
    const result = await sendOnce(withBasePath(path), { ...current.body, submissionId: current.submissionId });
    inFlight.current = false;
    if (result.kind === "answered") {
      attempts.current = 0;
      remember(null);
      setPhase("idle");
      answerHandler.current({
        status: result.status,
        data: result.data,
        editsLeftOut: result.data.alreadySaved === true && JSON.stringify(current.body) !== current.firstBody,
      });
      return;
    }
    const backoff = Math.min(LONGEST_RETRY_SECONDS, FIRST_RETRY_SECONDS * 2 ** attempts.current);
    attempts.current += 1;
    setRetryAt(Date.now() + (result.afterSeconds ?? backoff) * 1000);
    setPhase("waiting");
  }, [path, remember]);

  useEffect(() => {
    const resume = window.setTimeout(() => {
      try {
        const kept = loadDraft(storageKey) as Partial<Submission> | null;
        if (kept?.submissionId && kept.body) submission.current ??= kept as Submission;
      } catch {
        return;
      }
      void deliver();
    }, 0);
    return () => window.clearTimeout(resume);
  }, [deliver, storageKey]);

  useEffect(() => {
    if (phase !== "waiting") return;
    const retry = () => void deliver();
    const timer = window.setTimeout(retry, Math.max(0, retryAt - Date.now()));
    window.addEventListener("online", retry);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", retry);
    };
  }, [deliver, phase, retryAt]);

  const submit = useCallback((body: Record<string, unknown>) => {
    const held = submission.current;
    remember({
      submissionId: held?.submissionId ?? crypto.randomUUID(),
      body,
      firstBody: held?.firstBody ?? JSON.stringify(body),
    });
    attempts.current = 0;
    void deliver();
  }, [deliver, remember]);

  const backToEditing = useCallback(() => {
    if (submission.current) remember({ ...submission.current, onHold: true });
    setPhase("idle");
  }, [remember]);

  const discard = useCallback(() => remember(null), [remember]);

  return { phase, retryAt, submit, retryNow: deliver, backToEditing, discard };
}

function subscribeToConnection(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

export function useOnline(): boolean {
  return useSyncExternalStore(subscribeToConnection, () => navigator.onLine, () => true);
}
