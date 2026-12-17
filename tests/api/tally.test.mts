import assert from "node:assert/strict";
import test from "node:test";
import { leadersOf, tallyByAward } from "../../src/lib/tally.ts";
import type { NominationSubmission } from "../../src/lib/types.ts";

const nomination = (nomineeName: string, awardCategory?: string, nomineeDepartment = ""): NominationSubmission =>
  ({ id: nomineeName, createdAt: "", nomineeName, awardCategory, nomineeDepartment });

test("counts one person once per award, whatever the capitals or spacing", () => {
  const tally = tallyByAward([
    nomination("Ada Test", "Foodie"),
    nomination(" ada  TEST ", "Foodie", "FINANCE"),
    nomination("Bola Test", "Foodie"),
    nomination("Ada Test", "Office Celebrity"),
    nomination("Ada Test"),
  ]);

  assert.deepEqual(tally.get("Foodie"), [
    { key: "ada test", name: "Ada Test", department: "FINANCE", count: 2 },
    { key: "bola test", name: "Bola Test", department: "", count: 1 },
  ]);
  assert.equal(tally.get("Office Celebrity")?.[0].count, 1);
  assert.equal(tally.get("LEGACY Culture Champion")?.[0].count, 1);
});

test("reports everyone who shares first place", () => {
  const tally = tallyByAward([nomination("Bola", "Foodie"), nomination("Ada", "Foodie")]);

  assert.deepEqual(leadersOf(tally.get("Foodie") ?? []).map((leader) => leader.name), ["Ada", "Bola"]);
});
