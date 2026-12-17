"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { withBasePath } from "@/lib/basePath";
import { clearDraft, loadDraft, saveDraft } from "@/lib/savedDraft";
import { nextSubmission, sendOnce, type Submission } from "@/lib/sendOnce";

export type Answer = { status: number; data: Record<string, unknown>; editsLeftOut: boolean };

const FIRST_RETRY_SECONDS = 5;
const LONGEST_RETRY_SECONDS = 60;

/**
 * Sends a form so that it arrives exactly once, however poor the connection. The submission is kept on
 * the device under one id until the app gives a definite answer, and is re-sent on a timer, when the
 * connection returns, and when the page is next opened. When the app first wants the address proven with
 * a code, the phase is "code" and `codeFor` is that address; call `retryNow` once it is proven.
 */
export function useReliableSubmit(path: string, storageKey: string, onAnswer: (answer: Answer) => void) {
  const [phase, setPhase] = useState<"idle" | "sending" | "waiting" | "code">("idle");
  const [codeFor, setCodeFor] = useState("");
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
    const held = submission.current;
    if (!held || held.onHold || inFlight.current) return;
    inFlight.current = true;
    // Noted before sending: the page may be closed before an answer comes.
    const current = { ...held, firstBody: held.firstBody ?? JSON.stringify(held.body) };
    remember(current);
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
    if (result.kind === "code-needed") {
      attempts.current = 0;
      remember(held);
      setCodeFor(String(current.body.email ?? current.body.voterEmail ?? ""));
      setPhase("code");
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
    remember(nextSubmission(submission.current, body, crypto.randomUUID()));
    attempts.current = 0;
    void deliver();
  }, [deliver, remember]);

  const backToEditing = useCallback(() => {
    if (submission.current) remember({ ...submission.current, onHold: true });
    setPhase("idle");
  }, [remember]);

  const discard = useCallback(() => remember(null), [remember]);

  return { phase, codeFor, retryAt, submit, retryNow: deliver, backToEditing, discard };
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
