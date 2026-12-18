/** People are told once which award they were nominated for, never who by or why, and only while an admin has this on. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { after, before, describe, it } from "node:test";
import { sinceHourToday } from "../../src/lib/closingDates.ts";
import {
  addRosterMember, api, communityNomination, legacyNomination, loginAsAdmin, nominate, proveEmail, queryDatabase, staffEmail, type ApiEnvelope,
} from "./helpers.mts";

interface Settings { tellNominees?: boolean; peopleTold?: number }
const FOODIE = "Foodie of the Year";
const CELEBRITY = "Office Celebrity";
const CLIQUE = "Best Friendship Clique";
const REASON = "Brings cake every single Friday";

let admin = "";
const setNotices = (tellNominees: unknown, cookie = admin) => api("/api/admin/notices", { method: "PUT", cookie, body: { tellNominees } });
const settings = async () => (await api<{ settings: Settings }>("/api/admin/ballot", { cookie: admin })).body.settings;
const told = async (email: string) =>
  (await queryDatabase("SELECT award_category FROM nominee_notices WHERE email = $1 ORDER BY award_category", [email])).map((row) => row.award_category);

/** The latest message to this address, as a person reads it, or "" when there is none. */
async function mailTo(email: string): Promise<string> {
  const raw = await readFile(path.join(process.env.TEST_MAIL_FOLDER ?? "", email), "utf8").catch(() => "");
  return raw.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/g, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));
}

async function eventually(check: () => Promise<boolean>, what: string): Promise<void> {
  for (let tries = 0; tries < 60; tries += 1) {
    if (await check()) return;
    await wait(100);
  }
  assert.fail(`${what} did not happen`);
}

const people = Object.fromEntries(["ada", "bola", "chidi", "left", "nobody", "full"].map((name) => [name, {
  email: staffEmail(name), role: "staff" as const, displayName: `${name} ${staffEmail("x").slice(2, 10)}`, department: "Finance",
}]));
const member = (name: string) => ({ name: people[name].displayName, department: "Finance" });
const pick = (awardCategory: string, name: string) => ({ awardCategory, nomineeName: people[name].displayName, nomineeDepartment: "Finance", nominationReason: REASON });

/** Someone new nominates, and the set is moved back by this many hours. */
async function nominated(hoursAgo: number, nominations: unknown[]): Promise<string> {
  const voterEmail = staffEmail("secret.admirer");
  const result = await nominate({ ...communityNomination({ voterEmail, nominatorName: "Secret Admirer" }), nominations });
  assert.equal(result.status, 201, JSON.stringify(result.body));
  await queryDatabase("UPDATE nominations SET created_at = now() - make_interval(hours => $2) WHERE voter_email = $1", [voterEmail, hoursAgo]);
  return voterEmail;
}

before(async () => {
  admin = await loginAsAdmin();
  for (const person of Object.values(people)) await addRosterMember(admin, person);
});
after(async () => { await setNotices(false); });

describe("the hour people are told at", () => {
  it("is in Lagos time, and is not there yet earlier in the day", () => {
    assert.equal(sinceHourToday(16, new Date("2026-12-17T14:59:00Z")), null);
    assert.equal(sinceHourToday(16, new Date("2026-12-17T15:00:00Z"))?.toISOString(), "2026-12-17T15:00:00.000Z");
    assert.equal(sinceHourToday(16, new Date("2026-12-17T22:59:00Z"))?.toISOString(), "2026-12-17T15:00:00.000Z");
    assert.equal(sinceHourToday(16, new Date("2026-12-17T23:00:00Z")), null, "past midnight in Lagos, so tomorrow's hour counts");
  });
});

describe("telling nominees", () => {
  it("is off until an admin turns it on, and only an admin can", async () => {
    assert.deepEqual(await settings().then(({ tellNominees, peopleTold }) => [tellNominees, peopleTold]), [false, 0]);
    assert.equal((await setNotices(true, "")).status, 401);
    assert.equal((await setNotices(true, await proveEmail(staffEmail("curious")))).status, 401);
    for (const value of ["yes", null, undefined]) assert.equal((await setNotices(value)).status, 400);
    assert.equal((await settings()).tellNominees, false);
  });

  it("sends one message with every award so far, and nothing that says who or why", async () => {
    const admirer = await nominated(48, [pick(FOODIE, "ada"), pick(CELEBRITY, "ada"), {
      awardCategory: CLIQUE, nomineeName: "", nomineeDepartment: "", nominationReason: REASON, friendshipCliqueMembers: [member("bola"), member("chidi")],
    }]);
    await nominated(48, [pick(FOODIE, "left"), pick(CELEBRITY, "nobody")]);
    assert.equal((await api("/api/admin/roster", { method: "PATCH", cookie: admin, body: { email: people.left.email, active: false } })).status, 200);

    assert.equal((await setNotices(true)).status, 200);
    for (const name of ["ada", "bola", "chidi"]) await eventually(async () => (await mailTo(people[name].email)) !== "", `a message to ${name}`);

    const message = await mailTo(people.ada.email);
    assert.match(message, /^Subject: You've got mail/m);
    assert.match(message, /^Auto-Submitted: auto-generated/m);
    for (const award of [FOODIE, CELEBRITY]) assert.equal(message.split(award).length - 1, 2, `${award}, in the plain and the styled version`);
    assert.ok(message.includes("https://ethree10hr.com/culture/mail"));
    for (const secret of ["Secret", "Admirer", admirer, REASON, "Friday"]) assert.ok(!message.includes(secret), `the message must not say ${secret}`);
    assert.ok((await mailTo(people.chidi.email)).includes(CLIQUE));

    assert.equal(await mailTo(people.left.email), "", "someone turned off is not written to");
    assert.deepEqual(await told(people.nobody.email), [CELEBRITY], "a mailbox that does not exist is not tried for ever");
    assert.equal((await settings()).peopleTold, 4);
  });

  it("does not write again for the same award, but does for a new one", async () => {
    await nominated(30, [pick(FOODIE, "ada"), pick(CELEBRITY, "chidi")]);
    await setNotices(true);
    await eventually(async () => (await mailTo(people.chidi.email)).includes(CELEBRITY), "the message about the new award");
    assert.ok(!(await mailTo(people.chidi.email)).includes(CLIQUE), "the award Chidi knows about is not repeated");
    assert.ok((await mailTo(people.ada.email)).includes(CELEBRITY), "Ada's first message is still the latest");
  });

  it("writes to the personal email of someone who can't open their work one, and not to both", async () => {
    const away = { email: staffEmail("away"), role: "staff" as const, displayName: `Away ${staffEmail("x").slice(2, 10)}`, department: "Finance" };
    const personal = away.email.replace("@r4cglobal.org", "@gmail.com");
    await addRosterMember(admin, away);
    assert.equal((await api("/api/admin/roster", { method: "PATCH", cookie: admin, body: { email: away.email, personalEmail: personal } })).status, 200);
    await nominated(30, [{ ...pick(FOODIE, "ada"), nomineeName: away.displayName }]);
    await setNotices(true);
    await eventually(async () => (await mailTo(personal)).includes(FOODIE), "the message to the personal email");
    assert.equal(await mailTo(away.email), "");
    assert.deepEqual(await told(away.email), [FOODIE]);
  });

  it("holds back what was sent after today's hour, so the timing gives nobody away", async () => {
    const late = { email: staffEmail("late"), role: "staff" as const, displayName: "Late Arrival", department: "Finance" };
    await addRosterMember(admin, late);
    await nominated(0, [{ ...pick(FOODIE, "ada"), nomineeName: late.displayName }]);
    await nominated(30, [pick(CELEBRITY, "bola")]);
    await setNotices(true);
    await eventually(async () => (await mailTo(people.bola.email)).includes(CELEBRITY), "the message about the earlier nomination");
    assert.deepEqual(await told(late.email), []);
  });

  it("tries again later when the mail server says not now", async () => {
    await nominated(30, [pick(FOODIE, "full")]);
    await setNotices(true);
    await wait(1_500);
    assert.deepEqual(await told(people.full.email), []);
  });

  it("leaves LEGACY nominees out, because so few people can nominate them", async () => {
    const manager = { email: staffEmail("boss"), role: "manager" as const, displayName: "The Boss", department: "Finance" };
    const champion = { email: staffEmail("champion"), role: "staff" as const, displayName: "Quiet Champion", department: "Finance" };
    for (const person of [manager, champion]) await addRosterMember(admin, person);
    assert.equal((await nominate(legacyNomination({ voterEmail: manager.email, nomineeName: champion.displayName }))).status, 201);
    await queryDatabase("UPDATE nominations SET created_at = now() - interval '30 hours' WHERE voter_email = $1", [manager.email]);
    await nominated(30, [pick("Rising Star of the Year", "bola")]);
    await setNotices(true);
    await eventually(async () => (await told(people.bola.email)).includes("Rising Star of the Year"), "the next round");
    assert.deepEqual(await told(champion.email), []);
  });

  it("sends nothing while it is off", async () => {
    await setNotices(false);
    await nominated(30, [pick("Best Dressed Male of the Year", "chidi")]);
    await wait(500);
    assert.ok(!(await told(people.chidi.email)).includes("Best Dressed Male of the Year"));
  });
});

describe("reading your mail on the site", () => {
  const readMail = (cookie?: string) => api<ApiEnvelope & { awards?: string[] }>("/api/staff/mail", { cookie });

  it("is for the person signed in, and lists only awards they were told about", async () => {
    assert.equal((await readMail()).status, 401);
    const mine = await readMail(await proveEmail(people.bola.email));
    assert.equal(mine.status, 200, JSON.stringify(mine.body));
    assert.deepEqual(mine.body, { success: true, awards: [CLIQUE, CELEBRITY, "Rising Star of the Year"] });
    assert.equal(mine.headers.get("cache-control"), "private, no-store");
    assert.deepEqual((await readMail(await proveEmail(staffEmail("unpicked")))).body.awards, []);
  });
});
