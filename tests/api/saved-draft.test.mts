/** Browser-side saving: drafts survive a closed tab, and an uncertain reply is sent again. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SMALL_GIST } from "../../src/lib/awardsContent.ts";
import { clearDraft, DRAFT_TTL_MS, loadDraft, saveDraft } from "../../src/lib/savedDraft.ts";
import { nextSubmission, sendOnce } from "../../src/lib/sendOnce.ts";
import { cheerFor, clearNominationDraft, CLIQUE, communityBody, communityProblem, departmentAfterRename, loadNominationDraft, openDraftFor, parseDraft, REVIEW_STEP, saveNominationDraft, suggestionsFor, withNameLeft, withNominee } from "../../src/lib/nominationDraft.ts";

function fakeStorage(initial: Record<string, string> = {}) {
  const items = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

describe("saved drafts", () => {
  it("returns what was saved, and nothing once cleared", () => {
    const storage = fakeStorage();
    saveDraft("k", { name: "Ọlá" }, storage, 1_000);
    assert.deepEqual(loadDraft("k", storage, 2_000), { name: "Ọlá" });
    clearDraft("k", storage);
    assert.equal(loadDraft("k", storage, 2_000), null);
  });

  it("forgets a draft after its time limit and removes it from the device", () => {
    const storage = fakeStorage();
    saveDraft("k", { name: "Ada" }, storage, 0);
    assert.equal(loadDraft("k", storage, DRAFT_TTL_MS + 1), null);
    assert.equal(storage.getItem("k"), null);
  });

  it("drops damaged data instead of failing", () => {
    const storage = fakeStorage({ k: "{not json", other: "[]" });
    assert.equal(loadDraft("k", storage), null);
    assert.equal(loadDraft("other", storage), null);
  });
});

describe("sending a submission", () => {
  const reply = (status: number, body: string, headers = {}) => async () => new Response(body, { status, headers });

  it("hands back any definite answer from the app", async () => {
    assert.deepEqual(await sendOnce("/x", {}, reply(201, '{"success":true}')), { kind: "answered", status: 201, data: { success: true } });
    assert.equal((await sendOnce("/x", {}, reply(409, '{"success":false}'))).kind, "answered");
  });

  it("keeps the submission when the app asks for a new code", async () => {
    assert.deepEqual(await sendOnce("/x", {}, reply(401, '{"success":false,"codeNeeded":true}')), { kind: "code-needed" });
  });

  it("asks to retry when the connection fails or the server's answer is uncertain", async () => {
    const offline = async () => { throw new TypeError("Failed to fetch"); };
    assert.deepEqual(await sendOnce("/x", {}, offline), { kind: "retry", afterSeconds: null });
    assert.equal((await sendOnce("/x", {}, reply(502, "<html>Bad gateway</html>"))).kind, "retry");
    assert.equal((await sendOnce("/x", {}, reply(503, '{"success":false}'))).kind, "retry");
  });

  it("does not mistake a Wi-Fi sign-in page or a proxy's error page for the app's answer", async () => {
    assert.equal((await sendOnce("/x", {}, reply(200, "<html>Sign in to this network</html>"))).kind, "retry");
    assert.equal((await sendOnce("/x", {}, reply(404, "<html>Not found</html>"))).kind, "retry");
  });

  it("waits as long as the server asks when it is busy", async () => {
    const busy = reply(429, '{"success":false}', { "Retry-After": "42" });
    assert.deepEqual(await sendOnce("/x", {}, busy), { kind: "retry", afterSeconds: 42 });
  });
});

describe("submitting again", () => {
  const first = { ...nextSubmission(null, { email: "ada@r4cglobal.org", votes: [1] }, "id-1"), firstBody: "as first sent" };

  it("keeps the same id and the first version when the same person edits and resubmits", () => {
    const edited = nextSubmission(first, { email: "ada@r4cglobal.org", votes: [2] }, "id-2");
    assert.equal(edited.submissionId, "id-1");
    assert.deepEqual(edited.body.votes, [2]);
    assert.equal(edited.firstBody, "as first sent");
  });

  it("starts afresh when someone else submits from the same device", () => {
    const other = nextSubmission(first, { email: "bob@r4cglobal.org", votes: [1] }, "id-2");
    assert.equal(other.submissionId, "id-2");
    assert.equal(other.firstBody, undefined);
    const nominator = nextSubmission(null, { voterEmail: "ada@r4cglobal.org" }, "id-3");
    assert.equal(nextSubmission(nominator, { voterEmail: "bob@r4cglobal.org" }, "id-4").submissionId, "id-4");
  });

  it("starts afresh for the other award, which is a set of its own", () => {
    const community = nextSubmission(null, { voterEmail: "ada@r4cglobal.org", awardTrack: "community" }, "id-5");
    assert.equal(nextSubmission(community, { voterEmail: "ada@r4cglobal.org", awardTrack: "legacy" }, "id-6").submissionId, "id-6");
  });
});

describe("nomination drafts", () => {
  const people = [{ name: "Ada Obi", department: "Finance" }, { name: "Tunde Ayo", department: "Music" }];
  const complete = () => {
    const draft = parseDraft(null);
    const community = Object.fromEntries(Object.keys(draft.community).map((category) => [category, {
      nomineeName: "Ada Obi", nomineeDepartment: "Finance", reason: "She shows up.", cliqueMembers: category === CLIQUE ? people : [],
    }]));
    return { ...draft, community, nominatorName: "Grace Bello", acceptedRules: true, confirmedNoSelfNominations: true };
  };

  it("survives damaged or missing data", () => {
    for (const value of [null, "x", [], { step: 99, community: { [CLIQUE]: { cliqueMembers: "no" } } }]) {
      const draft = parseDraft(value);
      assert.equal(draft.community[CLIQUE].cliqueMembers.length, 2);
      assert.ok(draft.step >= 0 && draft.step <= REVIEW_STEP);
    }
  });

  it("puts a name from the home page into the right award and keeps the rest", () => {
    const draft = withNominee(complete(), "Foodie of the Year", "Chidi Eze");
    assert.equal(draft.community["Foodie of the Year"].nomineeName, "Chidi Eze");
    assert.equal(draft.community["Office Celebrity"].nomineeName, "Ada Obi");
    assert.equal(withNominee(parseDraft(null), CLIQUE, "Chidi Eze").community[CLIQUE].cliqueMembers[0].name, "Chidi Eze");
  });

  it("keeps a name left on the home page, but never over one already chosen", () => {
    const empty = parseDraft(null);
    assert.equal(withNameLeft(empty, "Foodie of the Year", " Chidi Eze ").community["Foodie of the Year"].nomineeName, "Chidi Eze");
    assert.equal(withNameLeft(empty, "Foodie of the Year", "  "), empty);
    const chosen = withNominee(empty, "Foodie of the Year", "Ada Obi");
    assert.equal(withNameLeft(chosen, "Foodie of the Year", "Chidi Eze"), chosen);
    const clique = withNominee(empty, CLIQUE, "Ada Obi");
    assert.equal(withNameLeft(clique, CLIQUE, "Chidi Eze"), clique);
  });

  it("fills in a known person's department, and lets go of it when the name becomes someone else's", () => {
    const staff = [{ name: "Ọlá Bello", department: "Media" }];
    const rename = (from: string, department: string, to: string) => {
      const draft = complete();
      const entry = { ...draft.community["Office Celebrity"], nomineeName: from, nomineeDepartment: department };
      return departmentAfterRename({ ...draft, community: { ...draft.community, "Office Celebrity": entry } }, staff, "Office Celebrity", to);
    };
    assert.equal(rename("Ada Ob", "", "Ada Obi"), "Finance");
    assert.equal(rename("Ada Obi", "Finance", "Ada Obioma"), "");
    assert.equal(rename("Ada Obi", "Finance", "Tunde Ayo"), "Music");
    assert.equal(rename("Ngozi Ekee", "Choir", "Ngozi Eke"), "Choir", "a department typed here survives fixing the name");
    assert.equal(departmentAfterRename(complete(), [], CLIQUE, "Ada Obioma", 0), "", "clique members follow the same rule");
    assert.equal(rename("Ọlá Bell", "", "ola bello"), "Media", "someone on the staff list is known too");
    assert.equal(rename("Ọlá Bello", "Media", "Ọlá Bell"), "");
  });

  it("suggests the staff list first, then people only named in this draft", () => {
    const staff = [{ name: "ada obi", department: "Accounts" }];
    assert.deepEqual(suggestionsFor(complete(), staff, "Office Celebrity"), [...staff, people[1]]);
  });

  it("never suggests the name being typed back to the person typing it", () => {
    const typing = withNominee(parseDraft(null), "Office Celebrity", "Zainab N");
    assert.deepEqual(suggestionsFor(typing, [], "Office Celebrity"), []);
    assert.deepEqual(suggestionsFor(typing, [], "Foodie of the Year").map(({ name }) => name), ["Zainab N"]);
    const member = withNominee(parseDraft(null), CLIQUE, "Zainab N");
    assert.deepEqual(suggestionsFor(member, [], CLIQUE, 0), []);
    assert.deepEqual(suggestionsFor(member, [], CLIQUE, 1).map(({ name }) => name), ["Zainab N"]);
  });

  it("opens signed with the name on the staff list, when there is one", () => {
    const storage = fakeStorage();
    saveNominationDraft({ ...complete(), voterEmail: "grace@r4cglobal.org" }, storage);
    assert.equal(openDraftFor("grace@r4cglobal.org", null, storage).nominatorName, "Grace Bello");
    const listed = openDraftFor("grace@r4cglobal.org", { name: "Grace A. Bello", department: "Choir" }, storage);
    assert.deepEqual([listed.nominatorName, listed.nominatorDepartment], ["Grace A. Bello", "Choir"]);
    assert.equal(listed.community["Foodie of the Year"].nomineeName, "Ada Obi");
  });

  it("keeps each person's answers apart on a shared device, and loses nobody's", () => {
    const storage = fakeStorage();
    const [grace, tunde] = ["grace@r4cglobal.org", "tunde@r4cglobal.org"];
    const graces = { ...complete(), voterEmail: grace };
    saveNominationDraft(graces, storage);

    const tundes = openDraftFor(tunde, null, storage);
    assert.deepEqual(tundes, { ...parseDraft(null), voterEmail: tunde }, "Grace's answers stay closed to Tunde");
    saveNominationDraft(withNominee(tundes, "Foodie of the Year", "Chidi Eze"), storage);

    assert.deepEqual(openDraftFor(grace, null, storage), graces, "and are still there for Grace");
    assert.equal(openDraftFor(tunde, null, storage).community["Foodie of the Year"].nomineeName, "Chidi Eze");
    assert.equal(loadNominationDraft(storage).voterEmail, tunde);
  });

  it("adds a name from the home page to the answers of whoever signs in next", () => {
    const storage = fakeStorage();
    const grace = "grace@r4cglobal.org";
    saveNominationDraft({ ...complete(), voterEmail: grace }, storage);
    openDraftFor("tunde@r4cglobal.org", null, storage);
    saveNominationDraft(withNominee(parseDraft(null), "Foodie of the Year", "Chidi Eze"), storage);
    const opened = openDraftFor(grace, null, storage);
    assert.equal(opened.community["Foodie of the Year"].nomineeName, "Chidi Eze");
    assert.equal(opened.community["Office Celebrity"].nomineeName, "Ada Obi");
  });

  it("does not bring back answers that were already sent", () => {
    const storage = fakeStorage();
    const grace = "grace@r4cglobal.org";
    saveNominationDraft({ ...complete(), voterEmail: grace }, storage);
    openDraftFor("tunde@r4cglobal.org", null, storage);
    openDraftFor(grace, null, storage);
    clearNominationDraft(storage);
    assert.deepEqual(openDraftFor(grace, null, storage), { ...parseDraft(null), voterEmail: grace });
  });

  it("points at the first gap, and catches a self-nomination whatever the spacing or case", () => {
    assert.equal(communityProblem(complete()), null);
    assert.equal(communityProblem(parseDraft(null))?.step, 0);
    const self = communityProblem({ ...complete(), nominatorName: "  ada   OBI " });
    assert.equal(self?.step, 0);
    assert.match(self?.message ?? "", /yourself/);

    const namesake = { ...complete(), nominatorName: "Ada Obi", nominatorDepartment: "Music" };
    assert.equal(communityProblem(namesake), null, "a colleague with the same name in another department is someone else");
    assert.match(communityProblem({ ...namesake, nominatorDepartment: "Finance" })?.message ?? "", /yourself/);
  });

  it("sends the awards that were filled in and leaves out the ones that were skipped", () => {
    const { community, ...rest } = complete();
    const only = (...awards: string[]) => ({ ...rest, community: { ...parseDraft(null).community, ...Object.fromEntries(awards.map((award) => [award, community[award]])) } });

    const some = only("Foodie of the Year", CLIQUE);
    assert.equal(communityProblem(some), null);
    assert.deepEqual(communityBody(some).nominations.map((item) => item.awardCategory).sort(), [CLIQUE, "Foodie of the Year"]);

    assert.match(communityProblem(only())?.message ?? "", /at least one/);
  });

  it("does not quietly drop an award that was started but not finished", () => {
    const draft = complete();
    for (const half of [{ nomineeName: "Ada Obi", reason: "" }, { nomineeName: "", reason: "She shows up." }]) {
      const entry = { ...draft.community["Foodie of the Year"], ...half };
      const problem = communityProblem({ ...draft, community: { ...draft.community, "Foodie of the Year": entry } });
      assert.equal(problem?.step, Object.keys(draft.community).indexOf("Foodie of the Year"));
    }
  });
});

describe("the playful words", () => {
  it("cheers at the start, on the way, past halfway and at the end", () => {
    assert.deepEqual([0, 1, 6, 7, 13, 14].map(cheerFor), ["Oya, let's go.", "No dulling.", "No dulling.", "Keep the energy.", "Keep the energy.", "E choke! Full house."]);
  });

  it("promises to keep answers for as long as they are really kept", () => {
    assert.equal(DRAFT_TTL_MS, 2 * 7 * 24 * 60 * 60 * 1000);
    assert.match(SMALL_GIST.flat().join(" "), /within two weeks/);
  });
});
