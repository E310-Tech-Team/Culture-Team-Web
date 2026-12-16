import { NextResponse } from "next/server";
import { checkRateLimit, clientIdentifier, type RateLimitName } from "./rateLimitCore";

export { checkRateLimit, clientIdentifier, RATE_LIMITS } from "./rateLimitCore";
export type { RateLimitDecision, RateLimitName, RateLimitRule } from "./rateLimitCore";

/**
 * Returns a 429 response when the client has exhausted the named limit, or null when the request
 * may proceed. Call it before reading the body so malformed requests count too.
 */
export function enforceRateLimit(name: RateLimitName, request: Request): NextResponse | null {
  const decision = checkRateLimit(name, clientIdentifier(request));
  if (decision.allowed) return null;

  return NextResponse.json(
    {
      success: false,
      error: `Too many requests right now. Try again in ${decision.retryAfterSeconds} seconds.`,
    },
    {
      status: 429,
      headers: { "Retry-After": String(decision.retryAfterSeconds), "Cache-Control": "no-store" },
    },
  );
}
