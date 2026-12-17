import { withBasePath } from "@/lib/basePath";

export class RequestError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Calls one of our own routes. Throws a RequestError whose message is ready to show; status 0 means no connection. */
export async function requestJson(path: string, init?: RequestInit): Promise<Record<string, unknown>> {
  let response: Response;
  let data: Record<string, unknown>;
  try {
    response = await fetch(withBasePath(path), { cache: "no-store", ...init });
    data = await response.json();
  } catch {
    throw new RequestError("We can't reach the server. Check your connection and try again.", 0);
  }
  if (response.ok && data.success === true) return data;
  const fallback = response.status === 401 ? "Your sign-in has ended. Sign in again to continue." : "The request could not be completed.";
  throw new RequestError(typeof data.error === "string" ? data.error : fallback, response.status);
}

export function sendJson(method: "POST" | "PUT" | "PATCH", body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}
