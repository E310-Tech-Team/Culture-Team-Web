import assert from "node:assert/strict";
import test from "node:test";
import { daysLeft, lagosDay, nextSteps, peopleNominated, perAward, perDay, takingPart } from "../../src/lib/overview.ts";
import { ALL_AWARDS } from "../../src/lib/tally.ts";
import type { NominationSubmission } from "../../src/lib/types.ts";

const nomination = (createdAt: string, extra: Partial<NominationSubmission> = {}): NominationSubmission =>
  ({ id: createdAt, createdAt, nomineeName: "Ada Test", awardCategory: "Office Celebrity", ...extra });
const member = (email: string, department: string, active = true) => ({ email, department, role: "staff", active });

test("counts a nomination on the day it was in Lagos", () => {
  assert.equal(lagosDay("2026-12-17T22:59:00Z"), "2026-12-17");
  assert.equal(lagosDay("2026-12-17T23:30:00Z"), "2026-12-18");
});

test("lists every day from the first nomination to today, quiet days as zero", () => {
  const days = perDay([
    nomination("2026-12-15T09:00:00Z"),
    nomination("2026-12-15T23:30:00Z"),
    nomination("2026-12-17T10:00:00Z"),
  ], "2026-12-18");

  assert.deepEqual(days, [
    { label: "2026-12-15", count: 1 },
    { label: "2026-12-16", count: 1 },
    { label: "2026-12-17", count: 1 },
    { label: "2026-12-18", count: 0 },
  ]);
  assert.deepEqual(perDay([], "2026-12-18"), []);
});

test("lists every award, the most nominated first, awards with none included", () => {
  const awards = perAward([
    nomination("a", { awardCategory: "Foodie of the Year" }),
    nomination("b", { awardCategory: "Foodie of the Year" }),
    nomination("c", { awardCategory: undefined }),
  ]);

  assert.equal(awards.length, ALL_AWARDS.length);
  assert.deepEqual(awards.slice(0, 2), [
    { label: "Foodie of the Year", count: 2 },
    { label: "LEGACY Culture Champion", count: 1 },
  ]);
  assert.deepEqual(awards[2], { label: ALL_AWARDS[0], count: 0 }, "ties keep the awards' own order");
});

test("counts each nominee once, whatever the capitals or spacing", () => {
  assert.equal(peopleNominated([
    nomination("a"),
    nomination("b", { nomineeName: " ada  TEST ", awardCategory: "Foodie of the Year" }),
    nomination("c", { nomineeName: "Bola Test" }),
  ]), 2);
});

test("counts who is taking part, overall and by department, from the active staff list", () => {
  const result = takingPart([
    nomination("a", { nominatorEmail: "ada@r4cglobal.org" }),
    nomination("b", { nominatorEmail: "ADA@r4cglobal.org" }),
    nomination("c", { nominatorEmail: "gone@r4cglobal.org" }),
    nomination("d", { nominatorEmail: "cy@r4cglobal.org" }),
  ], [
    member("ada@r4cglobal.org", "Finance"),
    member("bo@r4cglobal.org", "Finance"),
    member("cy@r4cglobal.org", ""),
    member("gone@r4cglobal.org", "Finance", false),
  ]);

  assert.equal(result.people, 3, "everyone who nominated, once each");
  assert.equal(result.onList, 2, "of them, people still on the list");
  assert.equal(result.staff, 3, "turned-off people are not counted");
  assert.deepEqual(result.departments, [
    { department: "No department", people: 1, staff: 1 },
    { department: "Finance", people: 1, staff: 2 },
  ]);
});

test("says how many days are left to nominate", () => {
  assert.equal(daysLeft("2026-12-20", "2026-12-18"), 2);
  assert.equal(daysLeft("2026-12-18", "2026-12-18"), 0);
  assert.equal(daysLeft("2026-12-17", "2026-12-18"), -1);
  assert.equal(daysLeft(null, "2026-12-18"), null);
});

test("ticks off the organisers' steps as the awards move on", () => {
  const fresh = { staff: 0, managers: 0, closeOnSet: false, ballotReady: false, isLive: false, votes: 0 };
  assert.deepEqual(nextSteps(fresh).map(({ done }) => done), [false, false, false, false, false, false]);

  const open = nextSteps({ staff: 60, managers: 16, closeOnSet: true, ballotReady: false, isLive: true, votes: 0 });
  assert.deepEqual(open.map(({ done }) => done), [true, true, true, true, true, false], "an open ballot already has its finalists");

  const closed = nextSteps({ staff: 60, managers: 16, closeOnSet: true, ballotReady: true, isLive: false, votes: 41 });
  assert.ok(closed.every(({ done }) => done));
  assert.ok(open.every(({ href }) => href.startsWith("/admin/")));
});
