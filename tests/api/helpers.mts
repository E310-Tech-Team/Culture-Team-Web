/**
 * Shared helpers for the API integration tests.
 *
 * Every request carries a unique `x-forwarded-for` address unless a test passes `ip`, so the
 * per-address rate limits can never bleed from one test into another. Tests that exercise
 * the limiter pin a single address on purpose.
 */
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import { COMMUNITY_AWARD_CATEGORIES, LEGACY_DEPARTMENTS } from "../../src/lib/types.ts";

export const BASE_URL = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3177";
export const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL ?? "admin@r4cglobal.org";
export const ADMIN_ACCESS_PASSWORD = process.env.TEST_ADMIN_ACCESS_PASSWORD
  ?? "test-only-admin-password-that-is-long-enough-for-the-test-runner";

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
  assert.ok(ADMIN_ACCESS_PASSWORD, "TEST_ADMIN_ACCESS_PASSWORD must be set by the integration test runner");
  const result = await api("/api/auth/login", {
    method: "POST",
    body: { email: ADMIN_EMAIL, password: ADMIN_ACCESS_PASSWORD },
  });
  assert.equal(result.status, 200, `admin login failed: ${JSON.stringify(result.body)}`);
  return sessionCookie(result.headers);
}

export function communityNomination(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  const {
    awardCategory,
    nomineeName,
    nomineeDepartment,
    nominationReason,
    friendshipCliqueMembers,
    ...requestOverrides
  } = overrides;
  const batchId = randomUUID().slice(0, 8);
  const targetCategory = COMMUNITY_AWARD_CATEGORIES.includes(
    awardCategory as (typeof COMMUNITY_AWARD_CATEGORIES)[number],
  )
    ? awardCategory
    : "Foodie of the Year";
  const nominations = COMMUNITY_AWARD_CATEGORIES.map((category, index) => {
    const nomination: Record<string, unknown> = {
      awardCategory: category,
      nomineeName: `Community Nominee ${batchId}-${index}`,
      nomineeDepartment: "Engineering",
      nominationReason: `A thoughtful reason for recognizing this colleague in ${category}.`,
    };
    if (category === "Best Friendship Clique") {
      nomination.friendshipCliqueMembers = [
        { name: `Clique Member One ${batchId}`, department: "Engineering" },
        { name: `Clique Member Two ${batchId}`, department: "Operations" },
      ];
    }
    if (category === targetCategory) {
      if (awardCategory !== undefined) nomination.awardCategory = awardCategory;
      if (nomineeName !== undefined) nomination.nomineeName = nomineeName;
      if (nomineeDepartment !== undefined) nomination.nomineeDepartment = nomineeDepartment;
      if (nominationReason !== undefined) nomination.nominationReason = nominationReason;
      if (friendshipCliqueMembers !== undefined) nomination.friendshipCliqueMembers = friendshipCliqueMembers;
    }
    return nomination;
  });

  return {
    awardTrack: "community",
    voterEmail: staffEmail(),
    nominatorName: "Grace Hopper",
    nominatorDepartment: "Operations",
    acceptedRules: true,
    confirmedNoSelfNominations: true,
    nominations,
    ...requestOverrides,
  };
}

export function legacyNomination(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  const { nomineeName, nomineeDepartment, response, nominations: requestedNominations, ...requestOverrides } = overrides;
  const nominations = Array.isArray(requestedNominations)
    ? requestedNominations
    : [
        {
          nomineeName: typeof nomineeName === "string" ? nomineeName : "Chinua Achebe",
          nomineeDepartment: typeof nomineeDepartment === "string" ? nomineeDepartment : LEGACY_DEPARTMENTS[0],
          response: typeof response === "string" ? response : "A detailed account of this nominee's contribution.",
        },
        {
          nomineeName: "Wole Soyinka",
          nomineeDepartment: LEGACY_DEPARTMENTS[1],
          response: "A second detailed account of this nominee's contribution.",
        },
      ];
  return {
    awardTrack: "legacy",
    awardCategory: "LEGACY Culture Champion",
    voterEmail: staffEmail("manager"),
    acceptedRules: true,
    nominations,
    ...requestOverrides,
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

export interface CodeEnvelope extends ApiEnvelope {
  alreadySent?: boolean;
}

export function requestCode(email: string, options: Pick<ApiOptions, "cookie" | "ip"> = {}): Promise<ApiResult<CodeEnvelope>> {
  return api("/api/finalists/code", { method: "POST", body: { email }, ...options });
}

export function enterCode(code: string, cookie?: string): Promise<ApiResult<ApiEnvelope & { email?: string }>> {
  return api("/api/finalists/code/verify", { method: "POST", body: { code }, cookie });
}

/** The code in the latest message to this address. */
export async function mailedCode(email: string): Promise<string> {
  const message = await readFile(path.join(process.env.TEST_MAIL_FOLDER ?? "", email.trim().toLowerCase()), "utf8");
  const code = /^Subject: (\d{6}) /m.exec(message)?.[1];
  assert.ok(code, `expected a code in the message to ${email}`);
  return code;
}

/** Goes through the real steps: ask for a code, read it from the mailbox, enter it. Returns the cookie to vote with. */
export async function proveEmail(email: string, cookie?: string): Promise<string> {
  const asked = await requestCode(email, { cookie });
  assert.equal(asked.status, 200, `asking for a code failed: ${JSON.stringify(asked.body)}`);
  const entered = await enterCode(await mailedCode(email), sessionCookie(asked.headers));
  assert.equal(entered.status, 200, `entering the code failed: ${JSON.stringify(entered.body)}`);
  return sessionCookie(entered.headers);
}

const signedIn = new Map<string, Promise<string>>();

/** Nominates as the address in the body, which proves itself once and then stays signed in, as on a person's phone. */
export async function nominate<T = ApiEnvelope>(body: Record<string, unknown>): Promise<ApiResult<T>> {
  const email = String(body.voterEmail).trim().toLowerCase();
  if (!signedIn.has(email)) signedIn.set(email, proveEmail(email));
  return api<T>("/api/nominations", { method: "POST", body, cookie: await signedIn.get(email) });
}

/** For what only time can do otherwise, such as a code running out. */
export async function queryDatabase(sql: string, values: unknown[]): Promise<Array<Record<string, unknown>>> {
  const client = new pg.Client({ connectionString: process.env.TEST_DATABASE_URL });
  await client.connect();
  try {
    return (await client.query(sql, values)).rows;
  } finally {
    await client.end();
  }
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
  const result = await api<PublicBallotEnvelope>("/api/finalists", { cookie: await proveEmail(staffEmail("reader")) });
  assert.equal(result.status, 200, `reading the public ballot failed: ${JSON.stringify(result.body)}`);
  assert.ok(result.body.ballot, "expected a live ballot");
  return result.body.ballot.categories;
}
