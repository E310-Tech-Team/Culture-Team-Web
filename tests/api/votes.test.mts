import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, describe, it } from "node:test";
import {
  api,
  ballotCategory,
  closeBallot,
  finalist,
  loginAsAdmin,
  proveEmail,
  publishBallot,
  queryDatabase,
  readPublicBallot,
  saveBallot,
  staffEmail,
} from "./helpers.mts";
import type { PublicCategory } from "./helpers.mts";

interface AdminBallotEnvelope {
  success?: boolean;
  categories: Array<{ id: string; finalists: Array<{ id: string; votes: number }> }>;
}

type Votes = Array<{ categoryId: string; finalistId: string }>;
interface VoteReply { success?: boolean; error?: string; alreadySaved?: boolean; codeNeeded?: boolean }

function send(cookie: string | undefined, body: Record<string, unknown>) {
  return api<VoteReply>("/api/finalists/vote", { method: "POST", cookie, body });
}

/** As the page does it: the address is proven with a code first. */
async function vote(email: string, votes: Votes) {
  return send(await proveEmail(email), { email, votes });
}

async function votesStoredFor(email: string): Promise<number> {
  const rows = await queryDatabase("SELECT 1 FROM finalist_votes WHERE voter_email = $1", [email]);
  return rows.length;
}

function completeBallot(categories: PublicCategory[]) {
  return categories.map((category) => ({ categoryId: category.id, finalistId: category.finalists[0].id }));
}

describe("POST /api/finalists/vote", () => {
  let cookie = "";
  let categories: PublicCategory[] = [];

  before(async () => {
    cookie = await loginAsAdmin();
    await closeBallot(cookie);
    const saved = await saveBallot(cookie, [
      ballotCategory("vote-a", [finalist("Ada"), finalist("Grace")]),
      ballotCategory("vote-b", [finalist("Chinua"), finalist("Wole")]),
      ballotCategory("vote-disabled", [finalist("Hidden"), finalist("Also Hidden")], { isEnabled: false }),
    ]);
    assert.equal(saved.status, 200, JSON.stringify(saved.body));
    const published = await publishBallot(cookie);
    assert.equal(published.status, 200, JSON.stringify(published.body));
    categories = await readPublicBallot();
    assert.equal(categories.length, 2, "only enabled categories are on the public ballot");
  });

  after(async () => {
    await closeBallot(cookie);
  });

  it("refuses the ballot and a vote until the address is proven (401)", async () => {
    const email = staffEmail("typed");
    for (const cookie of [undefined, "culture_session=made-up", "culture_session=.made-up", `culture_session=${email}`]) {
      const read = await api<VoteReply>(`/api/finalists?email=${email}`, { cookie });
      const sent = await send(cookie, { email, votes: completeBallot(categories) });
      assert.deepEqual([read.status, sent.status], [401, 401]);
      assert.equal(sent.body.codeNeeded, true);
    }
    assert.equal(await votesStoredFor(email), 0);
  });

  it("votes as the proven address, whatever the request says", async () => {
    const email = staffEmail("prover");
    const cookie = await proveEmail(email);
    assert.equal((await send(cookie, { votes: completeBallot(categories) })).status, 200);
    assert.equal(await votesStoredFor(email), categories.length);
  });

  it("never counts a ballot filled in by one person as another's (401)", async () => {
    const [ada, bob] = [staffEmail("ada"), staffEmail("bob")];
    const result = await send(await proveEmail(bob), { email: ada, votes: completeBallot(categories) });
    assert.equal(result.status, 401);
    assert.equal(result.body.codeNeeded, true);
    assert.deepEqual([await votesStoredFor(ada), await votesStoredFor(bob)], [0, 0]);
  });

  it("takes the same submission again once a lapsed proof is renewed, and counts it once", async () => {
    const email = staffEmail("lapsed-voter");
    const body = { email, votes: completeBallot(categories), submissionId: randomUUID() };
    const lapse = () => queryDatabase("UPDATE vote_email_proofs SET proven_until = now() WHERE email = $1", [email]);

    const first = await proveEmail(email);
    await lapse();
    assert.equal((await send(first, body)).status, 401);
    assert.equal((await send(await proveEmail(email), body)).status, 200);
    await lapse();
    const confirmed = await send(await proveEmail(email), body);
    assert.equal(confirmed.body.alreadySaved, true, "a reply lost just before the proof lapsed is still confirmed");
    assert.equal(await votesStoredFor(email), categories.length);
  });

  it("rejects a ballot that skips an enabled category (400)", async () => {
    const result = await vote(staffEmail("partial"), completeBallot(categories).slice(0, 1));
    assert.equal(result.status, 400);
    assert.equal(result.body.success, false);
  });

  it("rejects two choices in the same category (400)", async () => {
    const [first] = categories;
    const result = await vote(staffEmail("double"), [
      { categoryId: first.id, finalistId: first.finalists[0].id },
      { categoryId: first.id, finalistId: first.finalists[1].id },
    ]);
    assert.equal(result.status, 400);
  });

  it("rejects a finalist that is not on the active ballot (400)", async () => {
    const [first, second] = categories;
    const result = await vote(staffEmail("ghost"), [
      { categoryId: first.id, finalistId: first.finalists[0].id },
      { categoryId: second.id, finalistId: randomUUID() },
    ]);
    assert.equal(result.status, 400);
  });

  it("rejects a finalist filed under the wrong category (400)", async () => {
    const [first, second] = categories;
    const result = await vote(staffEmail("swapped"), [
      { categoryId: first.id, finalistId: second.finalists[0].id },
      { categoryId: second.id, finalistId: first.finalists[0].id },
    ]);
    assert.equal(result.status, 400);
  });

  it("rejects malformed vote entries (400)", async () => {
    const result = await send(await proveEmail(staffEmail("malformed")), { votes: [{ categoryId: 1 }, "nope"] });
    assert.equal(result.status, 400);
  });

  it("records a complete ballot (200) and counts it in the admin totals", async () => {
    const choices = completeBallot(categories);
    const totals = async () => {
      const admin = await api<AdminBallotEnvelope>("/api/admin/ballot", { cookie });
      assert.equal(admin.status, 200);
      return choices.map((choice) => admin.body.categories
        .find((item) => item.id === choice.categoryId)?.finalists
        .find((item) => item.id === choice.finalistId)?.votes ?? NaN);
    };
    const before = await totals();
    const result = await vote(staffEmail("voter"), choices);
    assert.equal(result.status, 200, JSON.stringify(result.body));
    assert.equal(result.body.success, true);
    assert.deepEqual(await totals(), before.map((votes) => votes + 1), "each chosen finalist gains exactly one vote");
  });

  it("rejects a second ballot from the same address, ignoring case and whitespace (409)", async () => {
    const voterEmail = staffEmail("repeat");
    const first = await vote(voterEmail, completeBallot(categories));
    assert.equal(first.status, 200, JSON.stringify(first.body));

    const second = await vote(`  ${voterEmail.toUpperCase()} `, completeBallot(categories));
    assert.equal(second.status, 409);
    assert.equal(second.body.success, false);
  });

  it("refuses votes while the ballot is closed (403)", async () => {
    await closeBallot(cookie);
    const result = await vote(staffEmail("late"), completeBallot(categories));
    assert.equal(result.status, 403);

    const published = await publishBallot(cookie);
    assert.equal(published.status, 200, JSON.stringify(published.body));
  });
});
