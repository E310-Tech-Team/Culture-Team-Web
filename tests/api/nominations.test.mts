import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { COMMUNITY_AWARD_CATEGORIES } from "../../src/lib/types.ts";
import {
  addRosterMember,
  api,
  communityNomination,
  legacyNomination,
  loginAsAdmin,
  nominate,
  proveEmail,
  queryDatabase,
  staffEmail,
} from "./helpers.mts";

interface CreatedEnvelope {
  success?: boolean;
  error?: string;
  submittedCount?: number;
}

const submit = nominate<CreatedEnvelope>;

describe("POST /api/nominations", () => {
  let adminCookie = "";
  const managerEmail = staffEmail("manager");
  const staffRosterEmail = staffEmail("roster-staff");
  const retiredManagerEmail = staffEmail("retired-manager");

  before(async () => {
    adminCookie = await loginAsAdmin();
    await addRosterMember(adminCookie, { email: managerEmail, role: "manager", displayName: "Active Manager" });
    await addRosterMember(adminCookie, { email: staffRosterEmail, role: "staff", displayName: "Roster Staff" });
    await addRosterMember(adminCookie, { email: retiredManagerEmail, role: "manager", displayName: "Retired Manager" });
  });

  describe("company-email gate", () => {
    it("asks for a code first, and saves nothing for an address this browser has not proven (401)", async () => {
      const someone = staffEmail("unproven");
      const cookie = await proveEmail(staffEmail("proven"));
      for (const attempt of [
        { body: communityNomination({ voterEmail: someone }) },
        { body: communityNomination({ voterEmail: someone }), cookie },
        { body: legacyNomination({ voterEmail: managerEmail }), cookie },
        { body: communityNomination({ voterEmail: "someone@gmail.com" }), cookie },
      ]) {
        const result = await api<{ codeNeeded?: boolean }>("/api/nominations", { method: "POST", ...attempt });
        assert.equal(result.status, 401, JSON.stringify(result.body));
        assert.equal(result.body.codeNeeded, true);
      }
      assert.deepEqual(await queryDatabase("SELECT 1 FROM nominations WHERE voter_email = $1", [someone]), []);
    });

    it("matches the company domain case-insensitively (201)", async () => {
      const result = await submit(communityNomination({ voterEmail: staffEmail("Mixed.Case").toUpperCase() }));
      assert.equal(result.status, 201, JSON.stringify(result.body));
    });
  });

  describe("community track", () => {
    it("accepts a complete community batch (201) and returns its count", async () => {
      const result = await submit(communityNomination());
      assert.equal(result.status, 201, JSON.stringify(result.body));
      assert.equal(result.body.success, true);
      assert.equal(result.body.submittedCount, COMMUNITY_AWARD_CATEGORIES.length);
    });

    it("accepts a set that leaves awards out, and stores only what was sent", async () => {
      const voterEmail = staffEmail("some-awards");
      const body = communityNomination({ voterEmail });
      const chosen = (body.nominations as Array<Record<string, unknown>>).slice(3, 5);
      const result = await submit({ ...body, nominations: chosen });
      assert.equal(result.status, 201, JSON.stringify(result.body));
      assert.equal(result.body.submittedCount, 2);
      const rows = await queryDatabase("SELECT award_category FROM nominations WHERE voter_email = $1 ORDER BY award_category", [voterEmail]);
      assert.deepEqual(rows.map((row) => row.award_category), chosen.map((item) => item.awardCategory).sort());

      const theRest = await submit({ ...body, nominations: (body.nominations as unknown[]).slice(5) });
      assert.equal(theRest.status, 409, "one set per email, so the awards left out cannot follow later");
    });

    it("rejects a set with nobody in it, or with the same award twice (400)", async () => {
      const body = communityNomination();
      const [first, second] = body.nominations as Array<Record<string, unknown>>;
      assert.equal((await submit({ ...body, nominations: [] })).status, 400);
      assert.equal((await submit({ ...body, nominations: [first, { ...second, awardCategory: first.awardCategory }] })).status, 400);
    });

    it("rejects a duplicate for the same voter, category and nominee, ignoring case and whitespace (409)", async () => {
      const voterEmail = staffEmail("dup");
      const body = communityNomination({ voterEmail, nomineeName: "Ada Lovelace" });
      const first = await submit(body);
      assert.equal(first.status, 201, JSON.stringify(first.body));

      body.voterEmail = voterEmail.toUpperCase();
      const second = await submit(body);
      assert.equal(second.status, 409);
      assert.equal(second.body.success, false);
    });

    it("lets one set name the same person in two categories (201)", async () => {
      const body = communityNomination({ awardCategory: "Foodie of the Year", nomineeName: "Ada Lovelace" });
      const nominations = (body.nominations as Array<Record<string, unknown>>).map((item) =>
        item.awardCategory === "Office Celebrity" ? { ...item, nomineeName: "Ada Lovelace" } : item);
      const result = await submit({ ...body, nominations });
      assert.equal(result.status, 201, JSON.stringify(result.body));
    });

    it("takes one set from each address, even when the second names other people (409)", async () => {
      const voterEmail = staffEmail("twice");
      assert.equal((await submit(communityNomination({ voterEmail }))).status, 201);
      const second = await submit(communityNomination({ voterEmail: ` ${voterEmail.toUpperCase()} ` }));
      assert.equal(second.status, 409);
      assert.match(second.body.error ?? "", /already sent/i);
    });

    it("takes one set when two different ones arrive together", async () => {
      const voterEmail = staffEmail("together");
      const replies = await Promise.all([submit(communityNomination({ voterEmail })), submit(communityNomination({ voterEmail }))]);
      assert.deepEqual(replies.map((reply) => reply.status).sort(), [201, 409]);
    });

    it("rejects an unknown community category (400)", async () => {
      const result = await submit(communityNomination({ awardCategory: "Best Parking Spot" }));
      assert.equal(result.status, 400);
    });

    it("requires Best Friendship Clique nominations to list the members (400)", async () => {
      const missing = await submit(communityNomination({
        awardCategory: "Best Friendship Clique",
        friendshipCliqueMembers: [],
      }));
      assert.equal(missing.status, 400);

      const withSelf = await submit(communityNomination({
        awardCategory: "Best Friendship Clique",
        nominatorName: "Grace Hopper",
        friendshipCliqueMembers: [{ name: "Ada Lovelace", department: "Engineering" }, { name: "grace  hopper", department: "Operations" }],
      }));
      assert.equal(withSelf.status, 400);
      assert.match(withSelf.body.error ?? "", /yourself/);

      const listed = await submit(communityNomination({
        awardCategory: "Best Friendship Clique",
        friendshipCliqueMembers: [
          { name: "Ada Lovelace", department: "Engineering" },
          { name: "Katherine Johnson", department: "Operations" },
        ],
      }));
      assert.equal(listed.status, 201, JSON.stringify(listed.body));
    });
  });

  describe("LEGACY track", () => {
    it("accepts nominations from each seeded manager email (201)", async () => {
      const managerEmails = [
        "ojobanjo@r4cglobal.org",
        "akinwaleoluwafemi@r4cglobal.org",
        "victoryadudu@r4cglobal.org",
        "olawaleolatujoye@r4cglobal.org",
        "obafemifunmilola@r4cglobal.org",
        "dolapolope@r4cglobal.org",
        "akinrolabuvictor@r4cglobal.org",
        "mayowaemmanuel@r4cglobal.org",
        "akinyemigideon@r4cglobal.org",
        "olorungbemidennis@r4cglobal.org",
        "nwajinmankechi@r4cglobal.org",
        "easyolatunji@r4cglobal.org",
        "temidayoayeni@r4cglobal.org",
        "adudumichelle@r4cglobal.org",
        "priscillapeter@r4cglobal.org",
        "esosaodia@r4cglobal.org",
      ];

      for (const voterEmail of managerEmails) {
        const result = await submit(legacyNomination({ voterEmail }));
        assert.equal(result.status, 201, `${voterEmail}: ${JSON.stringify(result.body)}`);
      }
    });

    it("rejects a LEGACY nomination from an address that is not in the roster (403)", async () => {
      const result = await submit(legacyNomination({ voterEmail: staffEmail("stranger") }));
      assert.equal(result.status, 403);
      assert.equal(result.body.success, false);
    });

    it("rejects a LEGACY nomination from a roster member with the staff role (403)", async () => {
      const result = await submit(legacyNomination({ voterEmail: staffRosterEmail }));
      assert.equal(result.status, 403);
    });

    it("rejects a LEGACY nomination from a manager who was turned off after signing in (401)", async () => {
      const cookie = await proveEmail(retiredManagerEmail);
      assert.equal((await api("/api/admin/roster", { method: "PATCH", cookie: adminCookie, body: { email: retiredManagerEmail, active: false } })).status, 200);
      const result = await api("/api/nominations", { method: "POST", cookie, body: legacyNomination({ voterEmail: retiredManagerEmail }) });
      assert.equal(result.status, 401);
    });

    it("rejects a LEGACY nomination filed under a community category (400)", async () => {
      const result = await submit(legacyNomination({ voterEmail: managerEmail, awardCategory: "Foodie of the Year" }));
      assert.equal(result.status, 400);
    });

    it("accepts a LEGACY nomination from an active manager (201)", async () => {
      const result = await submit(legacyNomination({ voterEmail: managerEmail }));
      assert.equal(result.status, 201, JSON.stringify(result.body));
    });

    it("takes one LEGACY set from each manager, beside their community set", async () => {
      const voterEmail = staffEmail("both-tracks");
      await addRosterMember(adminCookie, { email: voterEmail, role: "manager", displayName: "Busy Manager" });
      assert.equal((await submit(communityNomination({ voterEmail }))).status, 201);
      assert.equal((await submit(legacyNomination({ voterEmail }))).status, 201);
      const second = await submit(legacyNomination({ voterEmail, nomineeName: "Buchi Emecheta" }));
      assert.equal(second.status, 409);
      assert.match(second.body.error ?? "", /already sent/i);
    });

    it("requires at least two LEGACY nominees (400)", async () => {
      const result = await submit(legacyNomination({
        voterEmail: managerEmail,
        nominations: [{ nomineeName: "Chinua Achebe", nomineeDepartment: "FINANCE", response: "A detailed account." }],
      }));
      assert.equal(result.status, 400);
    });

    it("requires a valid department and response for each LEGACY nominee (400)", async () => {
      const invalidDepartment = await submit(legacyNomination({
        voterEmail: managerEmail,
        nominations: [
          { nomineeName: "Chinua Achebe", nomineeDepartment: "Unknown", response: "A detailed account." },
          { nomineeName: "Wole Soyinka", nomineeDepartment: "FINANCE", response: "Another account." },
        ],
      }));
      assert.equal(invalidDepartment.status, 400);

      const missingResponse = await submit(legacyNomination({
        voterEmail: managerEmail,
        nominations: [
          { nomineeName: "Chinua Achebe", nomineeDepartment: "FINANCE", response: " " },
          { nomineeName: "Wole Soyinka", nomineeDepartment: "HUMAN RESOURCE TEAM", response: "Another account." },
        ],
      }));
      assert.equal(missingResponse.status, 400);
    });
  });

  describe("people on the staff list", () => {
    const stored = async (email: string, award = "Foodie of the Year") => (await queryDatabase(
      "SELECT nominee_name, nominee_department, nominee_emails, nominator_name, nominator_department FROM nominations WHERE voter_email = $1 AND award_category = $2",
      [email, award],
    ))[0];
    const ada = { email: staffEmail("ada"), role: "staff", displayName: "Adá Linked", department: "Finance" } as const;
    const twinInMusic = { email: staffEmail("twin-music"), role: "staff", displayName: "Twin Name", department: "Music" } as const;
    const twinInMedia = { email: staffEmail("twin-media"), role: "staff", displayName: "Twin Name", department: "Media" } as const;

    before(async () => {
      for (const member of [ada, twinInMusic, twinInMedia]) await addRosterMember(adminCookie, member);
    });

    it("links a nominee to their staff record, spelled the way HR spells it", async () => {
      const voterEmail = staffEmail("links");
      assert.equal((await submit(communityNomination({ voterEmail, nomineeName: " ada  LINKED ", nomineeDepartment: "" }))).status, 201);
      const row = await stored(voterEmail);
      assert.deepEqual([row.nominee_name, row.nominee_department, row.nominee_emails], [ada.displayName, ada.department, [ada.email]]);
    });

    it("links every clique member who is on the list", async () => {
      const voterEmail = staffEmail("links-clique");
      const friendshipCliqueMembers = [{ name: "Ada Linked", department: "Finance" }, { name: "Somebody Else", department: "Choir" }];
      assert.equal((await submit(communityNomination({ voterEmail, awardCategory: "Best Friendship Clique", friendshipCliqueMembers }))).status, 201);
      assert.deepEqual((await stored(voterEmail, "Best Friendship Clique")).nominee_emails, [ada.email]);
    });

    it("tells people with the same name apart by department, and guesses at nobody", async () => {
      const voterEmail = staffEmail("links-twin");
      assert.equal((await submit(communityNomination({ voterEmail, nomineeName: "Twin Name", nomineeDepartment: "Media" }))).status, 201);
      assert.deepEqual((await stored(voterEmail)).nominee_emails, [twinInMedia.email]);
      const unsure = staffEmail("links-unsure");
      assert.equal((await submit(communityNomination({ voterEmail: unsure, nomineeName: "Twin Name", nomineeDepartment: "" }))).status, 201);
      assert.deepEqual((await stored(unsure)).nominee_emails, []);
    });

    it("lets someone nominate a colleague with their own name, but not leave it unclear which of them is meant", async () => {
      const unclear = await submit(communityNomination({ voterEmail: twinInMusic.email, nomineeName: "Twin Name", nomineeDepartment: "" }));
      assert.equal(unclear.status, 400);
      assert.match(unclear.body.error ?? "", /yourself/);
      assert.equal((await submit(communityNomination({ voterEmail: twinInMusic.email, nomineeName: "Twin Name", nomineeDepartment: "Media" }))).status, 201);
      assert.deepEqual((await stored(twinInMusic.email)).nominee_emails, [twinInMedia.email]);
    });

    it("keeps a name that is not on the list as it was typed", async () => {
      const voterEmail = staffEmail("links-none");
      assert.equal((await submit(communityNomination({ voterEmail, nomineeName: "New Starter" }))).status, 201);
      const row = await stored(voterEmail);
      assert.deepEqual([row.nominee_name, row.nominee_emails], ["New Starter", []]);
    });

    it("signs with the name on the list, whatever was typed, and refuses a nomination for oneself", async () => {
      const voter = { email: staffEmail("signer"), role: "manager", displayName: "Signer Person", department: "Logistics" } as const;
      await addRosterMember(adminCookie, voter);
      const self = await submit(communityNomination({ voterEmail: voter.email, nominatorName: "Someone Else", nomineeName: "signer person" }));
      assert.equal(self.status, 400);
      assert.match(self.body.error ?? "", /yourself/);
      const asMember = [{ name: "Signer Person", department: "Logistics" }, { name: "Ada Linked", department: "Finance" }];
      assert.equal((await submit(communityNomination({ voterEmail: voter.email, awardCategory: "Best Friendship Clique", friendshipCliqueMembers: asMember }))).status, 400);

      assert.equal((await submit(communityNomination({ voterEmail: voter.email, nominatorName: "Someone Else" }))).status, 201);
      const row = await stored(voter.email);
      assert.deepEqual([row.nominator_name, row.nominator_department], [voter.displayName, voter.department]);

      assert.equal((await submit(legacyNomination({ voterEmail: voter.email, nomineeName: "Ada Linked" }))).status, 201);
      const [legacy] = await queryDatabase(
        "SELECT nominee_name, nominee_department, nominee_emails FROM nominations WHERE voter_email = $1 AND award_track = 'legacy' AND nominee_emails <> '{}'", [voter.email]);
      assert.deepEqual(legacy, { nominee_name: ada.displayName, nominee_department: "FINANCE", nominee_emails: [ada.email] });
    });
  });

  describe("shared validation", () => {
    it("rejects self-nominations (400)", async () => {
      const result = await submit(communityNomination({ selfNomination: true }));
      assert.equal(result.status, 400);
    });

    it("requires the rules acknowledgement (400)", async () => {
      const result = await submit(communityNomination({ acceptedRules: false }));
      assert.equal(result.status, 400);
    });

    it("enforces the field length caps (400)", async () => {
      const longName = await submit(communityNomination({ nomineeName: "x".repeat(201) }));
      const longReason = await submit(communityNomination({ nominationReason: "x".repeat(5001) }));
      const longNominator = await submit(communityNomination({ nominatorName: "x".repeat(161) }));
      assert.equal(longName.status, 400);
      assert.equal(longReason.status, 400);
      assert.equal(longNominator.status, 400);
    });

    it("requires a nominator name (400)", async () => {
      const result = await submit(communityNomination({ nominatorName: "" }));
      assert.equal(result.status, 400);
    });
  });

  describe("anonymous submissions", () => {
    it("rejects community nominations marked anonymous", async () => {
      const result = await submit(communityNomination({ isAnonymous: true }));
      assert.equal(result.status, 400);
      assert.equal(result.body.success, false);
    });
  });
});
