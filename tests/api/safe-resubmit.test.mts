/** A submission whose reply was lost can be sent again: it is recorded once and reported as saved. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, describe, it } from "node:test";
import { COMMUNITY_AWARD_CATEGORIES } from "../../src/lib/types.ts";
import {
  addRosterMember, api, ballotCategory, closeBallot, communityNomination, finalist, legacyNomination,
  loginAsAdmin, proveEmail, publishBallot, readPublicBallot, saveBallot, staffEmail,
} from "./helpers.mts";

interface Reply { success?: boolean; error?: string; alreadySaved?: boolean; submittedCount?: number }
interface StoredNominations { nominations: Array<{ nominatorEmail: string }> }
interface AdminBallot { categories: Array<{ id: string; finalists: Array<{ id: string; votes: number }> }> }

let cookie = "";
const nominate = (body: Record<string, unknown>) => api<Reply>("/api/nominations", { method: "POST", body });
const storedFor = async (email: string) => {
  const { body } = await api<StoredNominations>("/api/nominations", { cookie });
  return body.nominations.filter((item) => item.nominatorEmail === email).length;
};

before(async () => { cookie = await loginAsAdmin(); });

describe("re-sending nominations", () => {
  it("records a community batch once and reports the repeat as saved (200)", async () => {
    const voterEmail = staffEmail("retry");
    const body = communityNomination({ voterEmail, submissionId: randomUUID() });
    assert.equal((await nominate(body)).status, 201);
    const again = await nominate(body);
    assert.equal(again.status, 200, JSON.stringify(again.body));
    assert.equal(again.body.alreadySaved, true);
    assert.equal(await storedFor(voterEmail), COMMUNITY_AWARD_CATEGORIES.length);
  });

  it("does not count a second set when an entry was edited after a lost reply", async () => {
    const voterEmail = staffEmail("edited");
    const submissionId = randomUUID();
    assert.equal((await nominate(communityNomination({ voterEmail, submissionId }))).status, 201);
    const edited = await nominate(communityNomination({ voterEmail, submissionId }));
    assert.equal(edited.body.alreadySaved, true, JSON.stringify(edited.body));
    assert.equal(await storedFor(voterEmail), COMMUNITY_AWARD_CATEGORIES.length);
  });

  it("records one batch when the same submission arrives twice at once", async () => {
    const voterEmail = staffEmail("race");
    const body = communityNomination({ voterEmail, submissionId: randomUUID() });
    const statuses = (await Promise.all([nominate(body), nominate(body)])).map((reply) => reply.status).sort();
    assert.deepEqual(statuses, [200, 201]);
    assert.equal(await storedFor(voterEmail), COMMUNITY_AWARD_CATEGORIES.length);
  });

  it("covers the LEGACY track", async () => {
    const voterEmail = staffEmail("retry-manager");
    await addRosterMember(cookie, { email: voterEmail, role: "manager", displayName: "Retrying Manager" });
    const body = legacyNomination({ voterEmail, submissionId: randomUUID() });
    assert.equal((await nominate(body)).status, 201);
    const again = await nominate(body);
    assert.equal(again.status, 200, JSON.stringify(again.body));
    assert.equal((await nominate({ ...body, submissionId: randomUUID() })).status, 409, "a new submission");
    assert.equal(await storedFor(voterEmail), 2);
  });

  it("does not confirm someone else's submission", async () => {
    const submissionId = randomUUID();
    assert.equal((await nominate(communityNomination({ submissionId }))).status, 201);
    const other = await nominate(communityNomination({ submissionId }));
    assert.equal(other.status, 409);
    assert.equal(other.body.alreadySaved, undefined);
  });

  it("ignores a receipt that is not a UUID", async () => {
    assert.equal((await nominate(communityNomination({ submissionId: "'; DROP TABLE nominations; --" }))).status, 201);
  });
});

describe("re-sending a finalist ballot", () => {
  let votes: Array<{ categoryId: string; finalistId: string }> = [];
  const voterCookies = new Map<string, string>();
  const vote = async (email: string, submissionId?: string) => {
    const voter = voterCookies.get(email) ?? await proveEmail(email);
    voterCookies.set(email, voter);
    return api<Reply>("/api/finalists/vote", { method: "POST", cookie: voter, body: { email, votes, submissionId } });
  };
  const totalVotes = async () => {
    const { body } = await api<AdminBallot>("/api/admin/ballot", { cookie });
    return body.categories.flatMap((category) => category.finalists).reduce((sum, item) => sum + item.votes, 0);
  };

  before(async () => {
    await closeBallot(cookie);
    const saved = await saveBallot(cookie, [
      ballotCategory("resend-a", [finalist("Ada"), finalist("Grace")]),
      ballotCategory("resend-b", [finalist("Chinua"), finalist("Wole")]),
    ]);
    assert.equal(saved.status, 200, JSON.stringify(saved.body));
    assert.equal((await publishBallot(cookie)).status, 200);
    votes = (await readPublicBallot()).map((category) => ({ categoryId: category.id, finalistId: category.finalists[0].id }));
  });
  after(() => closeBallot(cookie));

  it("counts the ballot once and reports the repeat as saved, even after voting closes", async () => {
    const email = staffEmail("resend");
    const submissionId = randomUUID();
    const before = await totalVotes();
    assert.equal((await vote(email, submissionId)).status, 200);
    assert.equal((await vote(email, submissionId)).body.alreadySaved, true);
    assert.equal(await totalVotes(), before + votes.length);

    await closeBallot(cookie);
    assert.equal((await vote(email, submissionId)).body.alreadySaved, true);
    assert.equal((await publishBallot(cookie)).status, 200);
  });

  it("still refuses a second ballot, and never reveals whether the choices match", async () => {
    const email = staffEmail("second");
    assert.equal((await vote(email, randomUUID())).status, 200);
    for (const submissionId of [randomUUID(), undefined]) {
      const second = await vote(email, submissionId);
      assert.equal(second.status, 409);
      assert.equal(second.body.alreadySaved, undefined);
    }
  });
});
