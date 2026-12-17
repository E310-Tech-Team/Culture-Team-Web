export type SendResult =
  | { kind: "answered"; status: number; data: Record<string, unknown> }
  | { kind: "code-needed" }
  | { kind: "retry"; afterSeconds: number | null };

export type Submission = {
  submissionId: string;
  body: Record<string, unknown>;
  /** What was sent first, once anything may have arrived. If that copy was the one saved, later edits did not make it in. */
  firstBody?: string;
  /** The person went back to edit, so nothing is sent until they submit again. */
  onHold?: boolean;
};

const REQUEST_TIMEOUT_MS = 20_000;

const SAME_SUBMISSION = ["email", "voterEmail", "awardTrack"];

/** Keeps the id of a submission that is still waiting, unless it was someone else's on the same device, or for the other award. */
export function nextSubmission(held: Submission | null, body: Record<string, unknown>, newId: string): Submission {
  const kept = held && SAME_SUBMISSION.every((field) => held.body[field] === body[field]) ? held : null;
  return { submissionId: kept?.submissionId ?? newId, body, firstBody: kept?.firstBody };
}

/**
 * Posts JSON and says whether the app gave a definite answer. A lost connection, a busy server or a
 * 5xx leaves it unknown whether the entry was saved, so those ask for the same request to be re-sent.
 * A 401 means it was not looked at: the address has to be proven with a code first.
 */
export async function sendOnce(url: string, body: unknown, send: typeof fetch = fetch): Promise<SendResult> {
  try {
    const response = await send(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.status === 429 || response.status >= 500) {
      const seconds = Number.parseInt(response.headers.get("Retry-After") ?? "", 10);
      return { kind: "retry", afterSeconds: Number.isInteger(seconds) ? seconds : null };
    }
    const data = await response.json();
    return response.status === 401 && data.codeNeeded === true ? { kind: "code-needed" } : { kind: "answered", status: response.status, data };
  } catch {
    return { kind: "retry", afterSeconds: null };
  }
}
