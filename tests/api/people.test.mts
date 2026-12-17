/** Finding a colleague by name, and reading the staff file HR exports. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { exactPerson, findPeople } from "../../src/lib/people.ts";
import { AWARD_REASONS, toggleReason } from "../../src/lib/reasons.ts";
import { readStaffFiles } from "../../src/lib/staffFile.ts";
import { COMMUNITY_AWARD_CATEGORIES } from "../../src/lib/types.ts";

const person = (name: string, department: string) => ({ name, department });
const PEOPLE = [person("Ada Obi", "Finance"), person("Ada Obioma", "Media"), person("Ọlá Ṣadé Bello", "Music"), person("Tunde Ayo-Adams", "Media")];
const found = (query: string) => findPeople(PEOPLE, query).map(({ name }) => name);

describe("finding a colleague", () => {
  it("matches the start of any part of the name, in any order", () => {
    assert.deepEqual(found("ob"), ["Ada Obi", "Ada Obioma"]);
    assert.deepEqual(found("bello ola"), ["Ọlá Ṣadé Bello"]);
    assert.deepEqual(found("adams"), ["Tunde Ayo-Adams"]);
    assert.deepEqual(found("da"), [], "the middle of a word is not a match");
  });

  it("finds dotted and accented names typed on a plain keyboard, and the other way round", () => {
    assert.deepEqual(found("sade"), ["Ọlá Ṣadé Bello"]);
    assert.deepEqual(found("ṣá"), ["Ọlá Ṣadé Bello"]);
  });

  it("also finds a department, after any names that match", () => {
    assert.deepEqual(found("media"), ["Ada Obioma", "Tunde Ayo-Adams"]);
    assert.deepEqual(findPeople([person("Zed Ali", "Adventures"), ...PEOPLE], "ad").map(({ name }) => name), ["Ada Obi", "Ada Obioma", "Tunde Ayo-Adams", "Zed Ali"]);
  });

  it("gives everyone when nothing is typed, and nobody for a name that is not there", () => {
    assert.equal(found(" ").length, PEOPLE.length);
    assert.deepEqual(found("Ada Nwosu"), []);
  });

  it("takes a name typed in full as chosen, and tells two people who share it apart by department", () => {
    assert.equal(exactPerson(PEOPLE, "  ada   OBI ")?.department, "Finance");
    assert.equal(exactPerson(PEOPLE, "ola sade bello")?.department, "Music");
    assert.equal(exactPerson(PEOPLE, "Ada"), undefined);
    const namesakes = [...PEOPLE, person("Ada Obi", "Music")];
    assert.equal(exactPerson(namesakes, "Ada Obi"), undefined);
    assert.equal(exactPerson(namesakes, "Ada Obi", "music"), namesakes.at(-1));
  });
});

describe("the staff file from HR", () => {
  const DIRECTORY = "Employee ID,Name,Email,Phone,Department,Position,Stage,Joined";

  it("keeps the name, email and department, and nothing else", () => {
    const { people, problems } = readStaffFiles([{ name: "a.csv", text: `﻿${DIRECTORY}\r\nE1,"Obi, Ada ",Ada@R4CGlobal.org,0800,"Brand ""A"" Team",Lead,leader,2024-01-01\r\n\r\n` }]);
    assert.deepEqual(people, [{ name: "Obi, Ada", email: "ada@r4cglobal.org", department: 'Brand "A" Team' }]);
    assert.deepEqual(problems, []);
  });

  it("joins several files, and lists a person found twice once", () => {
    const { people } = readStaffFiles([
      { name: "1.csv", text: `${DIRECTORY}\nE1,Ada Obi,ada@r4cglobal.org,,Finance,,,` },
      { name: "2.csv", text: `${DIRECTORY}\nE1,Ada Obi,ADA@r4cglobal.org,,Finance,,,\nE2,Tunde Ayo,tunde@r4cglobal.org,,Media,,,` },
    ]);
    assert.deepEqual(people.map(({ email }) => email), ["ada@r4cglobal.org", "tunde@r4cglobal.org"]);
  });

  it("reads HR's other export too, leaving out people who are not active", () => {
    const { people } = readStaffFiles([{ name: "staff.csv", text: "employeeId,name,email,department,position,role,employeeStage,status\nE1,Ada Obi,ada@r4cglobal.org,Finance,,employee,leader,Active\nE2,Tunde Ayo,tunde@r4cglobal.org,Media,,employee,joiner,inactive" }]);
    assert.deepEqual(people.map(({ name }) => name), ["Ada Obi"]);
  });

  it("says which rows it could not use, and why", () => {
    const { people, problems } = readStaffFiles([{ name: "a.csv", text: `${DIRECTORY}\nE1,,ada@r4cglobal.org,,Finance,,,\nE2,Tunde Ayo,tunde@gmail.com,,Media,,,\nE3,�la Bello,ola@r4cglobal.org,,Music,,,` }]);
    assert.deepEqual(people, []);
    assert.equal(problems.length, 3);
    assert.match(problems[0], /a\.csv, row 2/);
    assert.match(problems[1], /row 3.*Tunde Ayo.*@r4cglobal\.org/);
    assert.match(problems[2], /HR's own file/);
  });

  it("refuses a file without the right columns", () => {
    for (const text of ["", "PK\u0003\u0004 a workbook", "Name,Phone\nAda,0800"]) {
      const { people, problems } = readStaffFiles([{ name: "wrong.xlsx", text }]);
      assert.deepEqual(people, []);
      assert.match(problems[0], /wrong\.xlsx.*Name, Email and Department/);
    }
  });
});

describe("ready-made reasons", () => {
  it("offers some for every award except the catchphrase, which needs the exact words", () => {
    for (const award of COMMUNITY_AWARD_CATEGORIES) {
      const reasons = AWARD_REASONS[award] ?? [];
      assert.equal(reasons.length > 0, award !== "Best Catchphrase of the Year", award);
      assert.ok(reasons.every((reason) => reasons.filter((other) => other.includes(reason)).length === 1), `${award}: one reason contains another`);
    }
  });

  it("adds a reason beside the person's own words, and takes only that one out again", () => {
    const [first, second] = AWARD_REASONS["Foodie of the Year"]!;
    const both = toggleReason(toggleReason("She cooks for us.", first), second);
    assert.equal(both, `She cooks for us. ${first} ${second}`);
    assert.equal(toggleReason(both, first), `She cooks for us. ${second}`);
    assert.equal(toggleReason(first, first), "");
  });
});
