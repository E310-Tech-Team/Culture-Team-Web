import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, describe, it } from "node:test";
import {
  api,
  ballotCategory,
  closeBallot,
  finalist,
  loginAsAdmin,
  publishBallot,
  readPublicBallot,
  saveBallot,
  staffEmail,
} from "./helpers.mts";
import type { PublicCategory } from "./helpers.mts";

interface AdminBallotEnvelope {
  success?: boolean;
  categories: Array<{ id: string; finalists: Array<{ id: string; votes: number }> }>;
}

function vote(email: string, votes: Array<{ categoryId: string; finalistId: string }>) {
  return api("/api/finalists/vote", { method: "POST", body: { email, votes } });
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

  it("rejects addresses outside the company domain (400)", async () => {
    const result = await vote("voter@gmail.com", completeBallot(categories));
    assert.equal(result.status, 400);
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
    const result = await api("/api/finalists/vote", {
      method: "POST",
      body: { email: staffEmail("malformed"), votes: [{ categoryId: 1 }, "nope"] },
    });
    assert.equal(result.status, 400);
  });

  it("records a complete ballot (200) and counts it in the admin totals", async () => {
    const voterEmail = staffEmail("voter");
    const choices = completeBallot(categories);
    const result = await vote(voterEmail, choices);
    assert.equal(result.status, 200, JSON.stringify(result.body));
    assert.equal(result.body.success, true);

    const admin = await api<AdminBallotEnvelope>("/api/admin/ballot", { cookie });
    assert.equal(admin.status, 200);
    for (const choice of choices) {
      const category = admin.body.categories.find((item) => item.id === choice.categoryId);
      const chosen = category?.finalists.find((item) => item.id === choice.finalistId);
      assert.equal(chosen?.votes, 1, `finalist ${choice.finalistId} should have exactly one vote`);
    }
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
