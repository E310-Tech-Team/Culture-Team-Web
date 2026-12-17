export type SendResult =
  | { kind: "answered"; status: number; data: Record<string, unknown> }
  | { kind: "retry"; afterSeconds: number | null };

const REQUEST_TIMEOUT_MS = 20_000;

/**
 * Posts JSON and says whether the app gave a definite answer. A lost connection, a busy server or a
 * 5xx leaves it unknown whether the entry was saved, so those ask for the same request to be re-sent.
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
    return { kind: "answered", status: response.status, data: await response.json() };
  } catch {
    return { kind: "retry", afterSeconds: null };
  }
}
