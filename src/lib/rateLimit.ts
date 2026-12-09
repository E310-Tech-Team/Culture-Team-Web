import { NextResponse } from "next/server";

/**
 * In-memory, fixed-window rate limiting for the public POST endpoints.
 *
 * Limitations, by design for the single-container deployment:
 * - Counters live in this process. They reset on restart and are not shared between replicas,
 *   so a multi-instance deployment needs a shared store (Redis or Postgres) behind the same API.
 * - Route handlers never see the socket address, so the client is identified from the headers a
 *   reverse proxy sets. With RATE_LIMIT_TRUSTED_PROXIES hops in front (default 1), the client is
 *   that many addresses from the right of X-Forwarded-For; X-Real-IP is used when X-Forwarded-For
 *   is absent. Without either header every client shares one bucket.
 * - Limits are per address, so an office NAT counts as one client; the windows are sized for that.
 */

export interface RateLimitRule {
  /** Requests allowed per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

const MINUTE_MS = 60 * 1000;

export const RATE_LIMITS = {
  /** Admin sign-in: brute-force protection. */
  login: { limit: 10, windowMs: 15 * MINUTE_MS },
  /** Nomination submissions: a whole office behind one address can still nominate freely. */
  nomination: { limit: 30, windowMs: MINUTE_MS },
  /** Finalist ballots: one request covers every category, so a person needs one. */
  vote: { limit: 20, windowMs: MINUTE_MS },
} as const satisfies Record<string, RateLimitRule>;

export type RateLimitName = keyof typeof RATE_LIMITS;

export interface RateLimitDecision {
  allowed: boolean;
  /** Seconds until the window resets; 0 when the request is allowed. */
  retryAfterSeconds: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

/** Above this many tracked clients, expired buckets are swept before a new one is added. */
const MAX_TRACKED_CLIENTS = 10_000;
const UNKNOWN_CLIENT = "unknown";
const DEFAULT_TRUSTED_PROXIES = 1;

// One store per server process, kept on globalThis so dev-server reloads do not reset it.
const globalForRateLimit = globalThis as typeof globalThis & { cultureRateLimitBuckets?: Map<string, Bucket> };
const buckets = globalForRateLimit.cultureRateLimitBuckets ?? new Map<string, Bucket>();
globalForRateLimit.cultureRateLimitBuckets = buckets;

function trustedProxyHops(): number {
  const parsed = Number.parseInt(process.env.RATE_LIMIT_TRUSTED_PROXIES ?? "", 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_TRUSTED_PROXIES;
}

export function clientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const addresses = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
    const client = addresses[addresses.length - trustedProxyHops()] ?? addresses[0];
    if (client) return client;
  }
  return request.headers.get("x-real-ip")?.trim() || UNKNOWN_CLIENT;
}

function sweepExpired(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function checkRateLimit(name: RateLimitName, identifier: string, now = Date.now()): RateLimitDecision {
  const rule = RATE_LIMITS[name];
  const key = `${name}:${identifier}`;
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    if (buckets.size >= MAX_TRACKED_CLIENTS) sweepExpired(now);
    buckets.set(key, { count: 1, resetAt: now + rule.windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= rule.limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }

  buckets.set(key, { count: current.count + 1, resetAt: current.resetAt });
  return { allowed: true, retryAfterSeconds: 0 };
}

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
      error: `Too many requests from your network. Try again in ${decision.retryAfterSeconds} seconds.`,
    },
    {
      status: 429,
      headers: { "Retry-After": String(decision.retryAfterSeconds), "Cache-Control": "no-store" },
    },
  );
}
