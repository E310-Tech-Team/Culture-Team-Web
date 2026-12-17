/** Someone who cannot open their work inbox gets the code at a personal address an admin linked, and still counts as one person. */
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { access } from "node:fs/promises";
import path from "node:path";
import { before, describe, it } from "node:test";
import {
  addRosterMember, api, communityNomination, enterCode, loginAsAdmin, mailedCode, proveEmail, queryDatabase, requestCode, sessionCookie, staffEmail,
  type ApiEnvelope,
} from "./helpers.mts";

let admin = "";
const personalEmail = (prefix: string) => `${prefix}.${randomUUID().slice(0, 8)}@gmail.com`;
const link = (email: string, personal: unknown, cookie = admin) =>
  api("/api/admin/roster", { method: "PATCH", cookie, body: { email, personalEmail: personal } });
const whoAmI = async (cookie: string) => (await api<{ email?: string }>("/api/staff", { cookie })).body.email;
const gotMail = (email: string) => access(path.join(process.env.TEST_MAIL_FOLDER ?? "", email)).then(() => true, () => false);

async function listed(prefix: string): Promise<string> {
  const email = staffEmail(prefix);
  await addRosterMember(admin, { email, role: "staff", displayName: `${prefix} Person` });
  return email;
}

before(async () => { admin = await loginAsAdmin(); });

describe("linking a personal email", () => {
  it("is for admins only (401), and needs a real address outside the company's (400)", async () => {
    const work = await listed("linkable");
    for (const cookie of ["", await proveEmail(work)]) assert.equal((await link(work, personalEmail("me"), cookie)).status, 401);
    for (const bad of ["not an email", "me@gmail", staffEmail("colleague"), "me@r4cglobal.com", "a@gmail.com\nBcc: b@gmail.com", 7, null]) {
      assert.equal((await link(work, bad)).status, 400, JSON.stringify(bad));
    }
    assert.equal((await link(staffEmail("not-listed"), personalEmail("me"))).status, 404);
  });

  it("gives one address to one person only (409)", async () => {
    const shared = personalEmail("shared");
    assert.equal((await link(await listed("first"), shared)).status, 200);
    assert.equal((await link(await listed("second"), shared.toUpperCase())).status, 409);
  });

  it("shows it to admins, and keeps it when HR's file is uploaded again", async () => {
    const work = await listed("kept");
    const personal = personalEmail("kept");
    assert.equal((await link(work, ` ${personal.toUpperCase()} `)).status, 200);
    const person = { name: "Kept Person", email: work, department: "Media" };
    assert.equal((await api("/api/admin/roster/import", { method: "POST", cookie: admin, body: { people: [person] } })).status, 200);
    const { staff } = (await api<{ staff: Array<{ email: string; personalEmail: string | null }> }>("/api/admin/roster", { cookie: admin })).body;
    assert.equal(staff.find(({ email }) => email === work)?.personalEmail, personal);
  });
});

describe("signing in with a personal email", () => {
  it("sends the code there and signs them in as their work email", async () => {
    const work = await listed("ada");
    const personal = personalEmail("ada");
    await link(work, personal);
    const cookie = await proveEmail(personal.toUpperCase());
    assert.equal(await whoAmI(cookie), work);
    assert.equal(await gotMail(work), false, "nothing goes to the inbox they can't open");
  });

  it("still gives each person one set of nominations, whichever inbox they used (409)", async () => {
    const work = await listed("twice");
    const personal = personalEmail("twice");
    await link(work, personal);
    const send = async (cookie: string) =>
      (await api<ApiEnvelope>("/api/nominations", { method: "POST", cookie, body: communityNomination({ voterEmail: work }) })).status;
    assert.equal(await send(await proveEmail(personal)), 201);
    assert.equal(await send(await proveEmail(work)), 409);
  });

  it("sends at once when they asked for a code at work first", async () => {
    const work = await listed("switcher");
    const personal = personalEmail("switcher");
    await link(work, personal);
    const atWork = sessionCookie((await requestCode(work)).headers);
    const asked = await requestCode(personal, { cookie: atWork });
    assert.equal(asked.body.alreadySent, undefined);
    assert.equal((await enterCode(await mailedCode(personal), sessionCookie(asked.headers))).status, 200);
  });

  it("answers the same for an address nobody linked, but sends nothing", async () => {
    const work = await listed("known");
    const personal = personalEmail("known");
    await link(work, personal);
    const stranger = personalEmail("stranger");
    const started = Date.now();
    const known = await requestCode(personal);
    const between = Date.now();
    const unknown = await requestCode(stranger);
    const ended = Date.now();
    assert.deepEqual([unknown.status, unknown.body], [known.status, known.body]);
    assert.ok(unknown.headers.get("set-cookie"));
    assert.ok(Math.abs((between - started) - (ended - between)) < 400, "the time taken does not tell them apart either");
    assert.equal(await gotMail(stranger), false);
    const [unsent] = await queryDatabase("SELECT code_hash FROM vote_email_proofs WHERE sent_to = $1", [stranger]);
    assert.equal(unsent.code_hash, "", "no code fits it, so there is nothing to guess");
  });

  it("does not show who is linked when the mail server is down", async () => {
    const work = await listed("down");
    const personal = personalEmail("outage");
    await link(work, personal);
    const linked = await requestCode(personal);
    const unknown = await requestCode(personalEmail("outage"));
    assert.deepEqual([linked.status, linked.body], [unknown.status, unknown.body]);
    const again = await requestCode(personal, { cookie: sessionCookie(linked.headers) });
    const unknownAgain = await requestCode(personalEmail("outage"), { cookie: sessionCookie(unknown.headers) });
    assert.equal(again.body.alreadySent, true);
    assert.equal(unknownAgain.status, 200);
  });

  it("signs nobody in with an address that is nobody's, even for someone who guesses the code (400)", async () => {
    const work = await listed("lucky");
    const personal = personalEmail("lucky");
    await link(work, personal);
    const guessed = "123456";
    // Makes the guess right. The hash holds the browser's own token too.
    const guess = async (address: string) => {
      const cookie = sessionCookie((await requestCode(address)).headers);
      const hash = createHash("sha256").update(`${cookie.split(".")[1]}:${guessed}`).digest("hex");
      await queryDatabase("UPDATE vote_email_proofs SET code_hash = $2 WHERE sent_to = $1", [address, hash]);
      return (await enterCode(guessed, cookie)).status;
    };
    assert.equal(await guess(personal), 200, "a linked address shows that the guess is right");
    assert.equal(await guess(personalEmail("stranger")), 400);
  });

  it("counts codes for each inbox, so a full count at work does not lock them out, or show who is linked", async () => {
    const work = await listed("counted");
    const personal = personalEmail("counted");
    await link(work, personal);
    const replies = await Promise.all(Array.from({ length: 6 }, () => requestCode(work)));
    assert.ok(replies.some(({ status }) => status === 429));
    assert.equal((await requestCode(personal)).status, 200);
  });

  it("signs out, and stops, whoever used an address that is unlinked or replaced, and nobody else", async () => {
    const work = await listed("mistake");
    const wrong = personalEmail("wrong");
    await link(work, wrong);
    const atWork = await proveEmail(work);
    const intruder = await proveEmail(wrong);
    const pending = sessionCookie((await requestCode(wrong)).headers);
    const code = await mailedCode(wrong);

    const right = personalEmail("right");
    assert.equal((await link(work, right)).status, 200);
    assert.equal(await whoAmI(intruder), undefined);
    assert.equal((await enterCode(code, pending)).status, 400);
    assert.equal(await whoAmI(atWork), work, "a sign-in at work is untouched");

    const proper = await proveEmail(right);
    assert.equal((await link(work, "")).status, 200, "an empty address unlinks it");
    assert.equal(await whoAmI(proper), undefined);
  });

  it("tells someone who was turned off so, wherever the code went (403)", async () => {
    const work = await listed("off");
    const personal = personalEmail("off");
    await link(work, personal);
    await api("/api/admin/roster", { method: "PATCH", cookie: admin, body: { email: work, active: false } });
    const asked = sessionCookie((await requestCode(personal)).headers);
    assert.equal((await enterCode(await mailedCode(personal), asked)).status, 403);
  });
});
