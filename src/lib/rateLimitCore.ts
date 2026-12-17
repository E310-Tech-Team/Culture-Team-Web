/**
 * In-memory fixed-window rate-limit state and client identification.
 *
 * Counters are process-local. A multi-instance deployment needs a shared store behind the API.
 * Client identification trusts the configured reverse-proxy chain and should not be used when the
 * app is directly exposed to untrusted clients.
 */
export interface RateLimitRule {
  limit: number;
  windowMs: number;
}

const MINUTE_MS = 60 * 1000;

export const RATE_LIMITS = {
  login: { limit: 10, windowMs: 15 * MINUTE_MS },
  nomination: { limit: 30, windowMs: MINUTE_MS },
  vote: { limit: 20, windowMs: MINUTE_MS },
  // A whole office can share one internet address. Each mailbox has its own, tighter limit in voteProof.ts.
  code: { limit: 100, windowMs: 10 * MINUTE_MS },
  codeCheck: { limit: 100, windowMs: 10 * MINUTE_MS },
} as const satisfies Record<string, RateLimitRule>;

export type RateLimitName = keyof typeof RATE_LIMITS;

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_TRACKED_CLIENTS = 10_000;
const UNKNOWN_CLIENT = "unknown";
const DEFAULT_TRUSTED_PROXIES = 1;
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

function retryAfterAtCapacity(now: number): number {
  let nextResetAt = Number.POSITIVE_INFINITY;
  for (const bucket of buckets.values()) {
    nextResetAt = Math.min(nextResetAt, bucket.resetAt);
  }
  return Math.max(1, Math.ceil((nextResetAt - now) / 1000));
}

export function checkRateLimit(name: RateLimitName, identifier: string, now = Date.now()): RateLimitDecision {
  const rule = RATE_LIMITS[name];
  const key = `${name}:${identifier}`;
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    if (buckets.size >= MAX_TRACKED_CLIENTS) sweepExpired(now);
    if (buckets.size >= MAX_TRACKED_CLIENTS) {
      return { allowed: false, retryAfterSeconds: retryAfterAtCapacity(now) };
    }
    buckets.set(key, { count: 1, resetAt: now + rule.windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= rule.limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
  }

  buckets.set(key, { count: current.count + 1, resetAt: current.resetAt });
  return { allowed: true, retryAfterSeconds: 0 };
}
