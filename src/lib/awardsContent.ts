import { COMMUNITY_AWARD_CATEGORIES } from "./types.ts";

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

/** Written for the person taking part. What organisers do is in docs/06-Implementation-Plan.md, Phase 7. */
export const TAKE_PART_STEPS = [
  ["Nominate", "Sign in with a code sent to your work email, or to the Gmail the Culture Team linked to your name. Pick a colleague for each award and say why. Skip any where you don't know who to choose. Each email sends one set, so finish before you send: you can stop and come back on the same device."],
  ["The Culture Team reviews", "They check that each entry fits its award, and remove duplicates and anything inappropriate."],
  ["Vote for the finalists", "If management calls a final vote, choose one finalist in every category. You get one ballot, and it can't be changed once it is cast. Without a final vote, the most valid nominations win."],
  ["Hear the winners", "They are announced at the end-of-year party, together with the LEGACY Culture Champion."],
] as const;

export const GUIDELINES = [
  ["Voluntary participation", "Taking part is optional, and you can skip any award. Each one you do fill in needs a name and a reason."],
  ["Respectful conduct", "Never use nominations to mock anyone's appearance, personality, habits, or private life."],
  ["Category adherence", "Follow gender-specific categories strictly; all other community categories are open to everyone."],
  ["No self-nominations", "Staff cannot nominate themselves. Asking colleagues to remember you is fine."],
  ["Managers", "Managers are eligible for the LEGACY Champion through management review."],
  ["Confidentiality", "Keep nominee lists, vote counts, and winners private until the official announcement."],
  ["Separate from HR appraisals", "Awards carry zero impact on formal HR performance reviews, promotions, or salaries."],
] as const;

/** The joke is in the question. The answer says the fact in plain words, for anyone who does not catch it. */
export const SMALL_GIST = [
  ["Why do you need my email?", "One person, one set of nominations. No ghost nominators. Only the Culture Team sees who sent what, and the person you pick is never told it was you."],
  ["And the code?", "Anybody can type your email, but only you can open your inbox. The code stops somebody nominating as you for cruise. You enter it once, then you stay signed in on this device for 30 days."],
  ["My work email is not opening. Is it over for me?", "It's not over. Give the Culture Team your Gmail. Once they link it to your name, your code goes there, and you still count as one person."],
  ["What if NEPA takes light?", "No wahala. Every answer is saved on this device as you go, even when the network is misbehaving. Come back on the same device within two weeks and continue from where you stopped."],
  ["Can I beg people to nominate me?", "Beg with style. “Abeg, remember me for Foodie of the Year” is allowed. Nominating yourself is not, and no bribing people with jollof."],
  ["How far can the cruise go?", "Catch cruise, but with love. Never mock anybody's looks, habits or private life. And relax: nothing here touches your appraisal, promotion or salary."],
] as const;

export const shortAwardName = (category: string) => category.replace(/ of the Year$/, "");
export const nominateHref = (category: (typeof COMMUNITY_AWARD_CATEGORIES)[number]) =>
  `/voting?award=${COMMUNITY_AWARD_CATEGORIES.indexOf(category) + 1}`;
export const posterHref = (category: string) => `/poster?award=${COMMUNITY_AWARD_CATEGORIES.findIndex((award) => award === category) + 1}`;
