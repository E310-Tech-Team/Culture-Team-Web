import { COMMUNITY_AWARD_CATEGORIES } from "./types";

/** The words on the public pages that are used in more than one place. */
export const LEGACY_PILLAR_DETAILS = [
  {
    letter: "L",
    title: "Lead by Example",
    meaning: "Models integrity, punctuality, strong work ethic, and positive standards for others.",
    inPractice: "Sets the standard through what people see every day, not only through words.",
  },
  {
    letter: "E",
    title: "Equipping Others",
    meaning: "Shares knowledge, tools, and support so teammates can succeed independently.",
    inPractice: "Takes the time to onboard someone patiently, or to unblock a teammate in another unit.",
  },
  {
    letter: "G",
    title: "Guide with Wisdom",
    meaning: "Offers sound judgment, thoughtful advice, and steady direction during challenges.",
    inPractice: "Stays calm under a tight deadline, listens first, then helps find the way out.",
  },
  {
    letter: "A",
    title: "Activating Potential",
    meaning: "Encourages colleagues to step up, take initiative, and reach their full capability.",
    inPractice: "Invites the quiet colleague into the conversation, and trusts people with real work.",
  },
  {
    letter: "C",
    title: "Coaching Intentionally",
    meaning: "Invests deliberate time in mentoring, constructive feedback, and developing others.",
    inPractice: "Gives honest feedback in private, and accepts it from anyone.",
  },
  {
    letter: "Y",
    title: "Yielding Results",
    meaning: "Delivers consistent, high-quality outcomes and drives measurable team progress.",
    inPractice: "Lets teammates run with the work, and shares the credit in public.",
  },
] as const;

export const CHAMPION_STEPS = [
  ["Departmental nominations", "Each manager submits at least two nominees from their department who meet the guiding criteria."],
  ["Management review", "Senior management reviews all departmental nominees. During this review, management also nominates eligible managers."],
  ["Final selection", "Management evaluates the full pool of departmental and managerial nominees against the LEGACY pillars and selects the Champion."],
] as const;

export const SELECTION_STAGES = [
  ["Brief and share categories", `Brief staff on the LEGACY Champion process and the ${COMMUNITY_AWARD_CATEGORIES.length} staff-voted categories.`],
  ["Open nominations", "Staff submit entries through the voting channel. List each member's name and department for Best Friendship Clique; a group name is not required."],
  ["Set clear rules", "Base nominations on genuine appreciation, never jokes or ridicule at anyone's expense."],
  ["Review submissions", "The Culture Team verifies category fit, removes duplicates, and filters inappropriate entries."],
  ["Select winners", "Management chooses one method upfront: final staff-wide voting or direct selection by highest valid nominations."],
  ["Announce winners", "Present the LEGACY Culture Champion and Staff-Voted Award winners at the end-of-year party."],
] as const;

export const GUIDELINES = [
  ["Voluntary participation", "Staff participation in community voting is optional; eligibility and deadlines should be shared clearly in advance."],
  ["Respectful conduct", "Never use nominations to mock anyone's appearance, personality, habits, or private life."],
  ["Category adherence", "Follow gender-specific categories strictly; all other community categories are open to everyone."],
  ["No self-nominations", "Staff cannot nominate themselves unless organisers explicitly permit it."],
  ["Upfront eligibility", "Communicate eligibility clearly. Managers are eligible for the LEGACY Champion through management review."],
  ["Confidentiality", "Keep nominee lists, vote counts, and winners private until the official announcement."],
  ["Separate from HR appraisals", "Awards carry zero impact on formal HR performance reviews, promotions, or salaries."],
] as const;

export const shortAwardName = (category: string) => category.replace(/ of the Year$/, "");
export const nominateHref = (category: (typeof COMMUNITY_AWARD_CATEGORIES)[number]) =>
  `/voting?award=${COMMUNITY_AWARD_CATEGORIES.indexOf(category) + 1}`;
