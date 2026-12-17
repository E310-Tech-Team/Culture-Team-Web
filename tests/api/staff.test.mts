/** The staff list: filled from HR's file by an admin, and read only by people who have proven a company address. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import {
  addRosterMember, api, enterCode, loginAsAdmin, mailedCode, proveEmail, queryDatabase, requestCode, sessionCookie, staffEmail, type ApiEnvelope,
} from "./helpers.mts";

interface Person { name: string; department: string }
interface StaffEnvelope extends ApiEnvelope { email?: string; me?: Person | null; people?: Person[]; codeNeeded?: boolean }
interface ImportEnvelope extends ApiEnvelope { added?: number; updated?: number; turnedOff?: number }

const readStaff = (cookie?: string) => api<StaffEnvelope>("/api/staff", { cookie });
let admin = "";
const upload = (people: unknown, cookie = admin) => api<ImportEnvelope>("/api/admin/roster/import", { method: "POST", cookie, body: { people } });
const onRoster = async (email: string) => (await queryDatabase("SELECT * FROM staff_roster WHERE email = $1", [email]))[0];

before(async () => { admin = await loginAsAdmin(); });

describe("uploading the staff file", () => {
  it("is for admins only (401)", async () => {
    const person = { name: "Not Allowed", email: staffEmail("not-allowed"), department: "" };
    for (const cookie of ["", await proveEmail(staffEmail("curious"))]) assert.equal((await upload([person], cookie)).status, 401);
    assert.equal(await onRoster(person.email), undefined);
  });

  it("adds people as staff and stores only their name, email and department", async () => {
    const email = staffEmail("uploaded");
    const result = await upload([{ name: " New  Person ", email: email.toUpperCase(), department: "Media", phone: "0800 000 0000" }]);
    assert.equal(result.status, 200, JSON.stringify(result.body));
    assert.deepEqual([result.body.added, result.body.updated], [1, 0]);
    const row = await onRoster(email);
    assert.deepEqual([row.display_name, row.department, row.role, row.active], ["New Person", "Media", "staff", true]);
    assert.ok(!JSON.stringify(row).includes("0800"));
  });

  it("corrects people already listed, but leaves managers as managers and turned-off people off", async () => {
    const manager = staffEmail("uploaded-manager");
    const off = staffEmail("uploaded-off");
    await addRosterMember(admin, { email: manager, role: "manager", displayName: "Old Name" });
    await addRosterMember(admin, { email: off, role: "staff", displayName: "Gone Home" });
    assert.equal((await api("/api/admin/roster", { method: "PATCH", cookie: admin, body: { email: off, active: false } })).status, 200);
    const result = await upload([{ name: "New Name", email: manager, department: "Music" }, { name: "Gone Home", email: off, department: "Music" }]);
    assert.deepEqual([result.body.added, result.body.updated, result.body.turnedOff], [0, 2, 1]);
    const { display_name, department, role } = await onRoster(manager);
    assert.deepEqual([display_name, department, role], ["New Name", "Music", "manager"]);
    assert.equal((await onRoster(off)).active, false);
  });

  it("refuses the whole list when any of it is wrong, so nothing is half done (400)", async () => {
    const good = { name: "Good Row", email: staffEmail("good-row"), department: "" };
    for (const bad of [
      { ...good, email: "someone@gmail.com" }, { ...good, email: staffEmail("no-name"), name: " " }, { ...good, name: "x".repeat(201) },
      { ...good, department: "x".repeat(161) }, { ...good, department: 7 }, null, good,
    ]) {
      assert.equal((await upload([good, bad])).status, 400, JSON.stringify(bad));
    }
    for (const people of [[], undefined, "Good Row", Array(2001).fill(good)]) assert.equal((await upload(people)).status, 400);
    assert.equal(await onRoster(good.email), undefined);
  });
});

describe("reading the staff list", () => {
  const me = { email: staffEmail("reader-me"), role: "staff", displayName: "Reader Me", department: "Choir" } as const;
  const gone = { email: staffEmail("reader-gone"), role: "staff", displayName: "Reader Gone" } as const;

  before(async () => {
    for (const member of [me, gone]) await addRosterMember(admin, member);
    assert.equal((await api("/api/admin/roster", { method: "PATCH", cookie: admin, body: { email: gone.email, active: false } })).status, 200);
  });

  it("gives nothing away without a proven company address, not even to an admin (401)", async () => {
    for (const cookie of [undefined, "culture_session=.made-up", admin]) {
      const result = await readStaff(cookie);
      assert.equal(result.status, 401);
      assert.deepEqual(Object.keys(result.body).sort(), ["codeNeeded", "error", "success"]);
    }
  });

  it("says who is signed in, and lists everyone else who is active, without their email addresses", async () => {
    const result = await readStaff(await proveEmail(me.email));
    assert.equal(result.status, 200, JSON.stringify(result.body));
    assert.equal(result.headers.get("cache-control"), "private, no-store");
    assert.equal(result.body.email, me.email);
    assert.deepEqual(result.body.me, { name: me.displayName, department: me.department });
    const names = result.body.people!.map(({ name }) => name);
    assert.ok(names.includes("New Person"));
    assert.ok(!names.includes(me.displayName) && !names.includes(gone.displayName));
    assert.ok(!JSON.stringify(result.body.people).includes("@"));
    assert.deepEqual([...new Set(result.body.people!.flatMap(Object.keys))].sort(), ["department", "name"]);
  });

  it("still opens for someone who is not on the list", async () => {
    const result = await readStaff(await proveEmail(staffEmail("unlisted")));
    assert.equal(result.status, 200);
    assert.equal(result.body.me, null);
  });

  it("closes when the person signs out, and leaves an admin signed in", async () => {
    const both = await proveEmail(staffEmail("leaving"), admin);
    const out = await api("/api/staff/sign-out", { method: "POST", cookie: both });
    assert.equal(out.status, 200);
    const after = sessionCookie(out.headers);
    assert.equal((await readStaff(after)).status, 401);
    assert.equal((await readStaff(both)).status, 401, "a copy of the old cookie is worth nothing either");
    assert.equal((await api("/api/nominations", { cookie: after })).status, 200);
  });

  it("signs a person out everywhere when an admin turns them off, and keeps them out while their mailbox still works", async () => {
    const leaver = { email: staffEmail("leaver"), role: "staff", displayName: "Last Day" } as const;
    await addRosterMember(admin, leaver);
    const cookie = await proveEmail(leaver.email);
    assert.equal((await readStaff(cookie)).status, 200);
    assert.equal((await api("/api/admin/roster", { method: "PATCH", cookie: admin, body: { email: leaver.email, active: false } })).status, 200);
    assert.equal((await readStaff(cookie)).status, 401);

    const asked = sessionCookie((await requestCode(leaver.email)).headers);
    const entered = await enterCode(await mailedCode(leaver.email), asked);
    assert.equal(entered.status, 403, JSON.stringify(entered.body));
    assert.equal((await readStaff(asked)).status, 401);
    assert.equal((await api("/api/admin/roster", { method: "PATCH", cookie: admin, body: { email: leaver.email, active: true } })).status, 200);
    assert.equal((await readStaff(await proveEmail(leaver.email))).status, 200, "and back in once turned on again");
  });
});
