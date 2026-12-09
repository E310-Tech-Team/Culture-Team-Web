/**
 * Shared helpers for the API integration tests.
 *
 * Every request carries a unique `x-forwarded-for` address unless a test passes `ip`, so the
 * per-address rate limits can never bleed from one test into another. Tests that exercise
 * the limiter pin a single address on purpose.
 */
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";

export const BASE_URL = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3177";
export const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL ?? "admin@r4cglobal.org";
export const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD ?? "test-only-bootstrap-password";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH";

export interface ApiOptions {
  method?: HttpMethod;
  body?: unknown;
  cookie?: string;
  ip?: string;
}

export interface ApiResult<T> {
  status: number;
  headers: Headers;
  body: T;
}

export interface ApiEnvelope {
  success?: boolean;
  error?: string;
}

export interface LoginEnvelope extends ApiEnvelope {
  role?: "admin";
}

export async function api<T = ApiEnvelope>(
  path: string,
  options: ApiOptions = {},
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {
    accept: "application/json",
    "x-forwarded-for": options.ip ?? uniqueIp(),
  };
  if (options.body !== undefined) headers["content-type"] = "application/json";
  if (options.cookie) headers.cookie = options.cookie;

  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await response.text();
  let body: T;
  try {
    body = JSON.parse(text) as T;
  } catch {
    body = { raw: text } as unknown as T;
  }
  return { status: response.status, headers: response.headers, body };
}

export function uniqueIp(): string {
  const [a, b, c] = randomBytes(3);
  return `10.${a}.${b}.${c}`;
}

export function staffEmail(prefix = "staff"): string {
  return `${prefix}.${randomUUID().slice(0, 8)}@r4cglobal.org`;
}

export function sessionCookie(headers: Headers): string {
  const setCookie = headers.get("set-cookie") ?? "";
  const match = /culture_session=([^;]+)/.exec(setCookie);
  assert.ok(match, `expected a culture_session cookie, got: ${JSON.stringify(setCookie)}`);
  return `culture_session=${match[1]}`;
}

export async function loginAsAdmin(): Promise<string> {
  const result = await api("/api/auth/login", {
    method: "POST",
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  assert.equal(result.status, 200, `admin login failed: ${JSON.stringify(result.body)}`);
  return sessionCookie(result.headers);
}

export const LEGACY_RESPONSE_KEYS = [
  "goodExample",
  "integrity",
  "consistency",
  "workEthic",
  "pressureHandling",
  "ownershipAccountability",
  "helpingOthers",
  "respectConsideration",
  "initiative",
  "leadershipMoment",
  "workplaceImpact",
  "whyChampion",
] as const;

export function communityNomination(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    awardTrack: "community",
    awardCategory: "Foodie of the Year",
    nomineeName: "Ada Lovelace",
    nomineeDepartment: "Engineering",
    nominationReason: "Knows every good lunch spot within walking distance of the office.",
    nominatorName: "Grace Hopper",
    nominatorDepartment: "Operations",
    voterEmail: staffEmail(),
    isAnonymous: false,
    selfNomination: false,
    acceptedRules: true,
    ...overrides,
  };
}

export function legacyNomination(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  const responses = Object.fromEntries(LEGACY_RESPONSE_KEYS.map((key) => [key, `Evaluation response for ${key}.`]));
  return {
    awardTrack: "legacy",
    awardCategory: "LEGACY Culture Champion",
    nomineeName: "Chinua Achebe",
    nomineeDepartment: "Finance",
    selectedLegacyPillars: ["Lead by Example", "Coaching Intentionally"],
    nominatorName: "Department Manager",
    nominatorDepartment: "Finance",
    voterEmail: staffEmail("manager"),
    isAnonymous: false,
    selfNomination: false,
    acceptedRules: true,
    ...responses,
    ...overrides,
  };
}

export interface RosterMember {
  email: string;
  role: "staff" | "manager";
  displayName?: string;
  department?: string;
}

export async function addRosterMember(cookie: string, member: RosterMember): Promise<void> {
  const result = await api("/api/admin/roster", {
    method: "POST",
    cookie,
    body: {
      email: member.email,
      role: member.role,
      displayName: member.displayName ?? "Roster Member",
      department: member.department ?? "Finance",
    },
  });
  assert.equal(result.status, 200, `roster insert failed: ${JSON.stringify(result.body)}`);
}

export interface FinalistInput {
  displayName: string;
  department: string;
  details: string;
  photoUrl: string;
  isActive: boolean;
}

export interface BallotCategoryInput {
  categoryKey: string;
  title: string;
  description: string;
  isEnabled: boolean;
  finalists: FinalistInput[];
}

export function finalist(displayName: string, overrides: Partial<FinalistInput> = {}): FinalistInput {
  return { displayName, department: "", details: "", photoUrl: "", isActive: true, ...overrides };
}

export function ballotCategory(
  categoryKey: string,
  finalists: FinalistInput[],
  overrides: Partial<BallotCategoryInput> = {},
): BallotCategoryInput {
  return {
    categoryKey,
    title: `Test category ${categoryKey}`,
    description: "",
    isEnabled: true,
    finalists,
    ...overrides,
  };
}

export async function closeBallot(cookie: string): Promise<void> {
  const result = await api("/api/admin/ballot", { method: "PATCH", cookie, body: { isLive: false } });
  assert.equal(result.status, 200, `closing the ballot failed: ${JSON.stringify(result.body)}`);
}

export function saveBallot(cookie: string, categories: BallotCategoryInput[]): Promise<ApiResult<ApiEnvelope>> {
  return api("/api/admin/ballot", {
    method: "PUT",
    cookie,
    body: { title: "Test ballot", instructions: "Pick one finalist per category.", categories },
  });
}

export function publishBallot(cookie: string): Promise<ApiResult<ApiEnvelope>> {
  return api("/api/admin/ballot", { method: "PATCH", cookie, body: { isLive: true } });
}

export interface PublicFinalist {
  id: string;
  displayName: string;
}

export interface PublicCategory {
  id: string;
  title: string;
  finalists: PublicFinalist[];
}

export interface PublicBallotEnvelope extends ApiEnvelope {
  isLive: boolean;
  ballot: { title: string; categories: PublicCategory[] } | null;
}

export async function readPublicBallot(): Promise<PublicCategory[]> {
  const result = await api<PublicBallotEnvelope>(`/api/finalists?email=${encodeURIComponent(staffEmail("reader"))}`);
  assert.equal(result.status, 200, `reading the public ballot failed: ${JSON.stringify(result.body)}`);
  assert.ok(result.body.ballot, "expected a live ballot");
  return result.body.ballot.categories;
}
