import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { COMMUNITY_AWARD_CATEGORIES } from "../../src/lib/types.ts";
import {
  addRosterMember,
  api,
  communityNomination,
  legacyNomination,
  loginAsAdmin,
  staffEmail,
} from "./helpers.mts";

interface CreatedEnvelope {
  success?: boolean;
  error?: string;
  submittedCount?: number;
}

function submit(body: Record<string, unknown>) {
  return api<CreatedEnvelope>("/api/nominations", { method: "POST", body });
}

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
    const deactivate = await api("/api/admin/roster", {
      method: "PATCH",
      cookie: adminCookie,
      body: { email: retiredManagerEmail, active: false },
    });
    assert.equal(deactivate.status, 200);
  });

  describe("company-email gate", () => {
    it("rejects addresses outside @r4cglobal.org (400)", async () => {
      for (const voterEmail of ["someone@gmail.com", "someone@r4cglobal.org.evil.com", "someone@r4cglobal.com", ""]) {
        const result = await submit(communityNomination({ voterEmail }));
        assert.equal(result.status, 400, `expected ${JSON.stringify(voterEmail)} to be rejected`);
        assert.equal(result.body.success, false);
      }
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

    it("lets the same voter nominate the same person in a different category (201)", async () => {
      const voterEmail = staffEmail("multi");
      const first = await submit(communityNomination({
        voterEmail,
        awardCategory: "Foodie of the Year",
        nomineeName: "Ada Lovelace",
      }));
      const second = await submit(communityNomination({
        voterEmail,
        awardCategory: "Office Celebrity",
        nomineeName: "Ada Lovelace",
      }));
      assert.equal(first.status, 201);
      assert.equal(second.status, 201);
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

      const listed = await submit(communityNomination({
        awardCategory: "Best Friendship Clique",
        friendshipCliqueMembers: [
          { name: "Ada Lovelace", department: "Engineering" },
          { name: "Grace Hopper", department: "Operations" },
        ],
      }));
      assert.equal(listed.status, 201, JSON.stringify(listed.body));
    });
  });

  describe("LEGACY track", () => {
    it("rejects a LEGACY nomination from an address that is not in the roster (403)", async () => {
      const result = await submit(legacyNomination({ voterEmail: staffEmail("stranger") }));
      assert.equal(result.status, 403);
      assert.equal(result.body.success, false);
    });

    it("rejects a LEGACY nomination from a roster member with the staff role (403)", async () => {
      const result = await submit(legacyNomination({ voterEmail: staffRosterEmail }));
      assert.equal(result.status, 403);
    });

    it("rejects a LEGACY nomination from a deactivated manager (403)", async () => {
      const result = await submit(legacyNomination({ voterEmail: retiredManagerEmail }));
      assert.equal(result.status, 403);
    });

    it("rejects a LEGACY nomination filed under a community category (400)", async () => {
      const result = await submit(legacyNomination({ voterEmail: managerEmail, awardCategory: "Foodie of the Year" }));
      assert.equal(result.status, 400);
    });

    it("accepts a LEGACY nomination from an active manager (201)", async () => {
      const result = await submit(legacyNomination({ voterEmail: managerEmail }));
      assert.equal(result.status, 201, JSON.stringify(result.body));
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
