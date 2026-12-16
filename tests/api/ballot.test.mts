import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import {
  api,
  ballotCategory,
  closeBallot,
  finalist,
  loginAsAdmin,
  publishBallot,
  saveBallot,
} from "./helpers.mts";

interface StatusEnvelope {
  success?: boolean;
  isLive: boolean;
}

async function readLiveStatus(): Promise<boolean> {
  const result = await api<StatusEnvelope>("/api/finalists/status");
  assert.equal(result.status, 200);
  return result.body.isLive;
}

describe("admin ballot configuration", () => {
  let cookie = "";

  before(async () => {
    cookie = await loginAsAdmin();
    await closeBallot(cookie);
  });

  after(async () => {
    await closeBallot(cookie);
  });

  it("refuses to publish while an enabled category has fewer than two active finalists (400)", async () => {
    const saved = await saveBallot(cookie, [
      ballotCategory("solo-category", [finalist("Only Finalist")]),
      ballotCategory("full-category", [finalist("First"), finalist("Second")]),
    ]);
    assert.equal(saved.status, 200, JSON.stringify(saved.body));

    const published = await publishBallot(cookie);
    assert.equal(published.status, 400);
    assert.equal(published.body.success, false);
    assert.equal(await readLiveStatus(), false);
  });

  it("treats inactive finalists as absent for the readiness check (400)", async () => {
    const saved = await saveBallot(cookie, [
      ballotCategory("inactive-category", [finalist("Active"), finalist("Benched", { isActive: false })]),
    ]);
    assert.equal(saved.status, 200, JSON.stringify(saved.body));

    const published = await publishBallot(cookie);
    assert.equal(published.status, 400);
  });

  it("refuses to publish when no category is enabled (400)", async () => {
    const saved = await saveBallot(cookie, []);
    assert.equal(saved.status, 200, JSON.stringify(saved.body));

    const published = await publishBallot(cookie);
    assert.equal(published.status, 400);
  });

  it("publishes once every enabled category has two active finalists, then locks editing (409)", async () => {
    const categories = [
      ballotCategory("ready-a", [finalist("Ada"), finalist("Grace")]),
      ballotCategory("ready-b", [finalist("Chinua"), finalist("Wole")]),
    ];
    const saved = await saveBallot(cookie, categories);
    assert.equal(saved.status, 200, JSON.stringify(saved.body));

    const published = await publishBallot(cookie);
    assert.equal(published.status, 200, JSON.stringify(published.body));
    assert.equal(await readLiveStatus(), true);

    const editWhileLive = await saveBallot(cookie, categories);
    assert.equal(editWhileLive.status, 409);

    await closeBallot(cookie);
    assert.equal(await readLiveStatus(), false);

    const editAfterClose = await saveBallot(cookie, categories);
    assert.equal(editAfterClose.status, 200, JSON.stringify(editAfterClose.body));
  });

  it("rejects finalist photo URLs that are neither https nor root-relative (400)", async () => {
    const insecure = await saveBallot(cookie, [
      ballotCategory("photo-category", [finalist("Ada", { photoUrl: "http://example.com/ada.jpg" }), finalist("Grace")]),
    ]);
    assert.equal(insecure.status, 400);

    const protocolRelative = await saveBallot(cookie, [
      ballotCategory("photo-category", [finalist("Ada", { photoUrl: "//example.com/ada.jpg" }), finalist("Grace")]),
    ]);
    assert.equal(protocolRelative.status, 400);

    const allowed = await saveBallot(cookie, [
      ballotCategory("photo-category", [
        finalist("Ada", { photoUrl: "https://example.com/ada.jpg" }),
        finalist("Grace", { photoUrl: "/images/grace.jpg" }),
      ]),
    ]);
    assert.equal(allowed.status, 200, JSON.stringify(allowed.body));
  });

  it("rejects malformed category keys and oversized payloads (400)", async () => {
    const badKey = await saveBallot(cookie, [ballotCategory("not a key!", [finalist("A"), finalist("B")])]);
    assert.equal(badKey.status, 400);

    const tooMany = await saveBallot(
      cookie,
      Array.from({ length: 31 }, (_, index) => ballotCategory(`cat-${index}`, [finalist("A"), finalist("B")])),
    );
    assert.equal(tooMany.status, 400);
  });
});
