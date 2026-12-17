/** The last day of each stage: set by an admin, shown to staff until that day is over. */
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { isCalendarDay, upcomingDay } from "../../src/lib/closingDates.ts";
import { api, ballotCategory, closeBallot, finalist, loginAsAdmin, publishBallot, saveBallot } from "./helpers.mts";

interface StatusEnvelope {
  isLive: boolean;
  nominationsCloseOn: string | null;
  votingClosesOn: string | null;
}

const status = async () => (await api<StatusEnvelope>("/api/finalists/status")).body;
const saveDates = (cookie: string, nominationsCloseOn: unknown, votingClosesOn: unknown) =>
  api("/api/admin/dates", { method: "PUT", cookie, body: { nominationsCloseOn, votingClosesOn } });

describe("closing dates", () => {
  let cookie = "";
  before(async () => { cookie = await loginAsAdmin(); });
  after(async () => {
    await closeBallot(cookie);
    await saveDates(cookie, null, null);
  });

  it("gives staff the exact days an admin saved, and none once cleared", async () => {
    assert.equal((await saveDates(cookie, "2027-01-08", "2027-01-15")).status, 200);
    const shown = await status();
    assert.deepEqual([shown.nominationsCloseOn, shown.votingClosesOn], ["2027-01-08", "2027-01-15"]);

    assert.equal((await saveDates(cookie, null, null)).status, 200);
    const cleared = await status();
    assert.deepEqual([cleared.nominationsCloseOn, cleared.votingClosesOn], [null, null]);
  });

  it("refuses anything that is not a real day, and keeps what was there (400)", async () => {
    await saveDates(cookie, "2027-01-08", null);
    for (const wrong of ["2027-02-30", "08/01/2027", "tomorrow", "", 20270108]) {
      assert.equal((await saveDates(cookie, wrong, null)).status, 400, JSON.stringify(wrong));
    }
    assert.equal((await api("/api/admin/dates", { method: "PUT", cookie, body: { nominationsCloseOn: null } })).status, 400);
    assert.equal((await status()).nominationsCloseOn, "2027-01-08");
  });

  it("lets a deadline move while voting is open, without closing it", async () => {
    await closeBallot(cookie);
    await saveBallot(cookie, [ballotCategory("open-category", [finalist("First"), finalist("Second")])]);
    assert.equal((await publishBallot(cookie)).status, 200);
    assert.equal((await saveDates(cookie, null, "2027-01-20")).status, 200);
    const shown = await status();
    assert.deepEqual([shown.isLive, shown.votingClosesOn], [true, "2027-01-20"]);
  });
});

describe("showing a closing date", () => {
  it("names the day until it ends in Lagos, then shows nothing", () => {
    assert.equal(upcomingDay("2027-01-08", new Date("2027-01-05T09:00:00Z")), "Friday 8 January");
    assert.equal(upcomingDay("2027-01-08", new Date("2027-01-08T22:59:59Z")), "Friday 8 January");
    assert.equal(upcomingDay("2027-01-08", new Date("2027-01-08T23:00:00Z")), "");
    assert.equal(upcomingDay(null, new Date("2027-01-05T09:00:00Z")), "");
  });

  it("tells a real day from anything else", () => {
    assert.ok(isCalendarDay("2028-02-29"));
    for (const wrong of ["2027-02-29", "2027-1-8", "2027-13-01", null, undefined, 5]) assert.ok(!isCalendarDay(wrong), String(wrong));
  });
});
