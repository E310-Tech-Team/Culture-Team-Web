import { COMMUNITY_AWARD_CATEGORIES, LEGACY_DEPARTMENTS } from "./types.ts";
import { exactPerson, type Person } from "./people.ts";
import { clearDraft, loadDraft, saveDraft, type DraftStorage } from "./savedDraft.ts";

export type AwardTrack = "community" | "legacy";
export type CliqueMember = { name: string; department: string };
export type CommunityNomination = {
  nomineeName: string;
  nomineeDepartment: string;
  reason: string;
  cliqueMembers: CliqueMember[];
};
export type LegacyNominee = { nomineeName: string; nomineeDepartment: string; response: string };
export type NominationDraft = {
  track: AwardTrack;
  /** A category index, or REVIEW_STEP. */
  step: number;
  community: Record<string, CommunityNomination>;
  legacy: LegacyNominee[];
  voterEmail: string;
  nominatorName: string;
  nominatorDepartment: string;
  acceptedRules: boolean;
  confirmedNoSelfNominations: boolean;
};

export const CLIQUE = "Best Friendship Clique";
export const CATCHPHRASE = "Best Catchphrase of the Year";
export const REVIEW_STEP = COMMUNITY_AWARD_CATEGORIES.length;
const DRAFT_KEY = "culture-awards:nomination-draft:v2";
/** Drafts of other people who used this device, by email. */
const ASIDE_KEY = "culture-awards:nomination-drafts-aside:v1";
const MINIMUM_PEOPLE = 2;

const emptyMember = (): CliqueMember => ({ name: "", department: "" });
export const emptyNomination = (category: string): CommunityNomination => ({
  nomineeName: "", nomineeDepartment: "", reason: "", cliqueMembers: category === CLIQUE ? [emptyMember(), emptyMember()] : [],
});
export const emptyLegacyNominee = (): LegacyNominee => ({ nomineeName: "", nomineeDepartment: "", response: "" });

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}
const asText = (value: unknown) => (typeof value === "string" ? value : "");
const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

/** Always at least two entries, because both the clique and LEGACY need two people. */
function readPeople<T>(value: unknown, read: (item: Record<string, unknown>) => T): T[] {
  const people = Array.isArray(value) ? value.map((item) => read(asRecord(item))) : [];
  while (people.length < MINIMUM_PEOPLE) people.push(read({}));
  return people;
}

/** Turns anything found in storage into a usable draft; whatever is missing or damaged starts blank. */
export function parseDraft(value: unknown): NominationDraft {
  const saved = asRecord(value);
  const savedCommunity = asRecord(saved.community);
  const community = Object.fromEntries(COMMUNITY_AWARD_CATEGORIES.map((category) => {
    const entry = asRecord(savedCommunity[category]);
    return [category, {
      nomineeName: asText(entry.nomineeName),
      nomineeDepartment: asText(entry.nomineeDepartment),
      reason: asText(entry.reason),
      cliqueMembers: category === CLIQUE
        ? readPeople(entry.cliqueMembers, (member) => ({ ...emptyMember(), name: asText(member.name), department: asText(member.department) }))
        : [],
    }];
  }));
  return {
    track: saved.track === "legacy" ? "legacy" : "community",
    step: Number.isInteger(saved.step) ? Math.min(Math.max(saved.step as number, 0), REVIEW_STEP) : 0,
    community,
    legacy: readPeople(saved.legacy, (nominee) => ({
      nomineeName: asText(nominee.nomineeName),
      nomineeDepartment: asText(nominee.nomineeDepartment),
      response: asText(nominee.response),
    })),
    voterEmail: asText(saved.voterEmail),
    nominatorName: asText(saved.nominatorName),
    nominatorDepartment: asText(saved.nominatorDepartment),
    acceptedRules: saved.acceptedRules === true,
    confirmedNoSelfNominations: saved.confirmedNoSelfNominations === true,
  };
}

export const loadNominationDraft = (storage?: DraftStorage) => parseDraft(loadDraft(DRAFT_KEY, storage));
export const saveNominationDraft = (draft: NominationDraft, storage?: DraftStorage) => saveDraft(DRAFT_KEY, draft, storage);
export const clearNominationDraft = (storage?: DraftStorage) => clearDraft(DRAFT_KEY, storage);

/** Puts the draft away for the person who wrote it, so the next person on a shared device starts with their own. */
export function setDraftAside(storage?: DraftStorage): void {
  const draft = loadNominationDraft(storage);
  if (!draft.voterEmail) return;
  saveDraft(ASIDE_KEY, { ...asRecord(loadDraft(ASIDE_KEY, storage)), [draft.voterEmail]: draft }, storage);
  clearNominationDraft(storage);
}

/** `signer` is the person's own line on the staff list, when they have one. */
export function signDraft(draft: NominationDraft, email: string, signer: Person | null): NominationDraft {
  return {
    ...draft,
    voterEmail: email,
    nominatorName: signer?.name ?? draft.nominatorName,
    nominatorDepartment: signer?.department ?? draft.nominatorDepartment,
  };
}

/** The draft of the person who just signed in, with a name they left on the home page before that added to it. */
export function openDraftFor(email: string, signer: Person | null, storage?: DraftStorage): NominationDraft {
  if (loadNominationDraft(storage).voterEmail !== email) setDraftAside(storage);
  const open = loadNominationDraft(storage);
  const { [email]: aside, ...others } = asRecord(loadDraft(ASIDE_KEY, storage));
  const draft = signDraft(aside && !open.voterEmail ? withStarted(parseDraft(aside), open) : open, email, signer);
  saveNominationDraft(draft, storage);
  if (aside) saveDraft(ASIDE_KEY, others, storage);
  return draft;
}

function withStarted(draft: NominationDraft, added: NominationDraft): NominationDraft {
  const awards = startedAwards(added);
  if (!awards.length) return draft;
  const community = { ...draft.community, ...Object.fromEntries(awards.map((award) => [award, added.community[award]])) };
  return { ...draft, track: added.track, step: added.step, community };
}

/** Puts a name typed elsewhere on the site into the draft, leaving everything already written alone. */
export function withNominee(draft: NominationDraft, category: string, name: string): NominationDraft {
  const entry = draft.community[category];
  const updated = category === CLIQUE
    ? { ...entry, cliqueMembers: entry.cliqueMembers.map((member, index) => (index === 0 ? { ...member, name } : member)) }
    : { ...entry, nomineeName: name };
  return {
    ...draft,
    track: "community",
    step: COMMUNITY_AWARD_CATEGORIES.findIndex((item) => item === category),
    community: { ...draft.community, [category]: updated },
  };
}

/** The name or names written against a category, for the index and the review. */
export function nomineeLabel(category: string, entry: CommunityNomination): string {
  return category === CLIQUE
    ? entry.cliqueMembers.map((member) => member.name.trim()).filter(Boolean).join(", ")
    : entry.nomineeName.trim();
}

/** Keeps a name left on the home page without pressing its button. It never replaces someone already chosen. */
export function withNameLeft(draft: NominationDraft, category: string, name: string): NominationDraft {
  if (!name.trim() || nomineeLabel(category, draft.community[category])) return draft;
  return withNominee(draft, category, name.trim());
}

/** Whether a name or a reason was written for this award. If neither was, it is skipped and not sent. */
export const isStarted = (category: string, entry: CommunityNomination) => Boolean(nomineeLabel(category, entry) || entry.reason.trim());

const startedAwards = (draft: NominationDraft) =>
  COMMUNITY_AWARD_CATEGORIES.filter((category) => isStarted(category, draft.community[category]));

/** What is still needed before this category can be sent, or "" when it is complete. */
export function missingFrom(category: string, entry: CommunityNomination): string {
  if (category === CLIQUE) {
    if (entry.cliqueMembers.some((member) => !member.name.trim() || !member.department.trim())) {
      return "Enter each clique member's full name and department.";
    }
    if (new Set(entry.cliqueMembers.map((member) => normalizeName(member.name))).size !== entry.cliqueMembers.length) {
      return "Each Friendship Clique member must be a different person.";
    }
  } else if (category === CATCHPHRASE) {
    if (!entry.reason.trim()) return "Enter the exact catchphrase.";
    if (!entry.nomineeName.trim()) return "Enter the name of the colleague who says this catchphrase.";
    if (!entry.nomineeDepartment.trim()) return "Enter the catchphrase speaker's department.";
  } else if (!entry.nomineeName.trim()) {
    return `Enter a nominee for ${category}.`;
  }
  return entry.reason.trim() ? "" : `Add a reason for nominating someone in ${category}.`;
}

/** A word of encouragement next to the count. */
export function cheerFor(done: number): string {
  if (done === 0) return "Oya, let's go.";
  if (done === COMMUNITY_AWARD_CATEGORIES.length) return "E choke! Full house.";
  return done * 2 < COMMUNITY_AWARD_CATEGORIES.length ? "No dulling." : "Keep the energy.";
}

export const countComplete = (draft: NominationDraft) =>
  COMMUNITY_AWARD_CATEGORIES.filter((category) => !missingFrom(category, draft.community[category])).length;

/** The first thing stopping the community batch from being sent, and the step that fixes it. */
export function communityProblem(draft: NominationDraft): { step: number; message: string } | null {
  const self = normalizeName(draft.nominatorName);
  const ownDepartment = normalizeName(draft.nominatorDepartment);
  // Two colleagues can share a name, so a different department means a different person.
  const isSelf = ({ name, department }: Person) =>
    normalizeName(name) === self && (!ownDepartment || !department.trim() || normalizeName(department) === ownDepartment);
  const started = startedAwards(draft);
  if (!started.length) return { step: 0, message: "Choose someone for at least one award." };
  for (const category of started) {
    const step = COMMUNITY_AWARD_CATEGORIES.indexOf(category);
    const entry = draft.community[category];
    const message = missingFrom(category, entry);
    if (message) return { step, message };
    const people = category === CLIQUE ? entry.cliqueMembers : [{ name: entry.nomineeName, department: entry.nomineeDepartment }];
    if (self && people.some(isSelf)) {
      return { step, message: `You can't nominate yourself. Choose someone else for ${category}.` };
    }
  }
  if (!self) return { step: REVIEW_STEP, message: "Enter your full name." };
  if (!draft.acceptedRules) return { step: REVIEW_STEP, message: "Confirm that you have followed the nomination rules." };
  if (!draft.confirmedNoSelfNominations) return { step: REVIEW_STEP, message: "Confirm that none of these nominations are for yourself." };
  return null;
}

export function legacyProblem(draft: NominationDraft): string {
  const incomplete = draft.legacy.findIndex((nominee) =>
    !nominee.nomineeName.trim() || !nominee.response.trim() ||
    !LEGACY_DEPARTMENTS.some((department) => department === nominee.nomineeDepartment));
  if (incomplete >= 0) return `Add a name, a department and a detailed response for nominee ${incomplete + 1}.`;
  const seen = new Set<string>();
  for (const nominee of draft.legacy) {
    const key = `${normalizeName(nominee.nomineeName)}:${nominee.nomineeDepartment}`;
    if (seen.has(key)) return `${nominee.nomineeName.trim()} is listed more than once for ${nominee.nomineeDepartment}.`;
    seen.add(key);
  }
  return draft.acceptedRules ? "" : "Confirm that you have followed the nomination rules.";
}

export function communityBody(draft: NominationDraft) {
  return {
    voterEmail: draft.voterEmail,
    nominatorName: draft.nominatorName.trim(),
    nominatorDepartment: draft.nominatorDepartment.trim(),
    acceptedRules: draft.acceptedRules,
    confirmedNoSelfNominations: draft.confirmedNoSelfNominations,
    nominations: startedAwards(draft).map((awardCategory) => {
      const entry = draft.community[awardCategory];
      const members = entry.cliqueMembers.map((member) => ({ name: member.name.trim(), department: member.department.trim() }));
      return {
        awardCategory,
        nomineeName: nomineeLabel(awardCategory, entry),
        nomineeDepartment: awardCategory === CLIQUE ? members.map((member) => member.department).join(", ") : entry.nomineeDepartment.trim(),
        nominationReason: entry.reason.trim(),
        friendshipCliqueMembers: members,
      };
    }),
  };
}

export function legacyBody(draft: NominationDraft) {
  return {
    awardTrack: "legacy",
    awardCategory: "LEGACY Culture Champion",
    voterEmail: draft.voterEmail,
    acceptedRules: draft.acceptedRules,
    nominations: draft.legacy.map((nominee) => ({
      nomineeName: nominee.nomineeName.trim(),
      nomineeDepartment: nominee.nomineeDepartment,
      response: nominee.response.trim(),
    })),
  };
}

/**
 * The department to show once a name changes to `name`. One filled in for a person on the staff list, or named
 * elsewhere, follows the name; one typed here stays. `member` picks a clique member.
 */
export function departmentAfterRename(draft: NominationDraft, staff: readonly Person[], category: string, name: string, member?: number): string {
  const entry = draft.community[category];
  const current = member === undefined ? { name: entry.nomineeName, department: entry.nomineeDepartment } : entry.cliqueMembers[member];
  const known = suggestionsFor(draft, staff, category, member);
  const wasFilledIn = !current.department || known.some((person) =>
    normalizeName(person.name) === normalizeName(current.name) && person.department === current.department);
  return wasFilledIn ? exactPerson(known, name)?.department ?? "" : current.department;
}

/**
 * Who to suggest on one line of the form: the staff list, then anyone else named on the draft's other lines, so
 * a colleague is only typed once. `member` picks a clique member's line.
 */
export function suggestionsFor(draft: NominationDraft, staff: readonly Person[], category: string, member?: number): Person[] {
  const people = new Map<string, string>();
  const remember = (name: string, department: string) => {
    if (name.trim() && (department.trim() || !people.has(name.trim()))) people.set(name.trim(), department.trim());
  };
  for (const [award, entry] of Object.entries(draft.community)) {
    if (award !== category) remember(entry.nomineeName, entry.nomineeDepartment);
    entry.cliqueMembers.forEach(({ name, department }, at) => {
      if (award !== category || at !== member) remember(name, department);
    });
  }
  const listed = new Set(staff.map(({ name }) => normalizeName(name)));
  const others = [...people].filter(([name]) => !listed.has(normalizeName(name)));
  return [...staff, ...others.map(([name, department]) => ({ name, department }))];
}
