export interface NominationSubmission {
  id: string;
  createdAt: string;
  awardTrack?: "legacy" | "community";
  awardCategory?: string;
  nominatorRole?: "staff" | "manager";
  nominationReason?: string;
  friendshipCliqueMembers?: string;
  selfNomination?: boolean;
  selectedLegacyPillars?: string[];

  // Nominee Details
  nomineeName: string;
  nomineeDepartment?: string;

  guidingQuestionResponse?: string;
  goodExample?: string;
  integrity?: string;
  consistency?: string;
  workEthic?: string;
  pressureHandling?: string;
  ownershipAccountability?: string;
  helpingOthers?: string;
  respectConsideration?: string;
  initiative?: string;
  leadershipMoment?: string;
  workplaceImpact?: string;
  whyChampion?: string;

  // Nominator Details
  isAnonymous?: boolean;
  nominatorName?: string;
  nominatorEmail?: string;
  nominatorDepartment?: string;
}

export const COMMUNITY_AWARD_CATEGORIES = [
  "Best Dressed Male of the Year",
  "Best Dressed Female of the Year",
  "Most Fashionable Male of the Year",
  "Most Fashionable Female of the Year",
  "Most Social Person of the Year",
  "Best Friendship Clique",
  "Most Punctual Person of the Year",
  "Most Reserved Person of the Year",
  "Mr./Mrs./Miss Eloquent",
  "Rising Star of the Year",
  "Office Celebrity",
  "Ultimate Team Player",
  "Social Media Personality of the Year",
  "Best Catchphrase of the Year",
  "Foodie of the Year",
] as const;

export const COMMUNITY_AWARD_DESCRIPTIONS: Record<(typeof COMMUNITY_AWARD_CATEGORIES)[number], string> = {
  "Best Dressed Male of the Year": "Recognizes a male colleague whose outfits consistently stand out for style, presentation, and overall appearance.",
  "Best Dressed Female of the Year": "Recognizes a female colleague whose outfits consistently stand out for style, presentation, and overall appearance.",
  "Most Fashionable Male of the Year": "For a male colleague with a distinctive fashion sense and strong personal style across different looks.",
  "Most Fashionable Female of the Year": "For a female colleague with a distinctive fashion sense and strong personal style across different looks.",
  "Most Social Person of the Year": "Recognizes someone who connects easily with others, sparks conversations, and helps keep the office lively and friendly.",
  "Best Friendship Clique": "Celebrates a group of colleagues known for their close bond and shared moments. Nominate the group members together.",
  "Most Punctual Person of the Year": "Recognizes someone who consistently arrives on time for office activities, meetings, and agreed gatherings. Attendance data is used to assess punctuality.",
  "Most Reserved Person of the Year": "Celebrates someone who is naturally quiet, calm, or private in group settings, with respect for their understated presence.",
  "Mr./Mrs./Miss Eloquent": "Recognizes someone who expresses ideas clearly, chooses words thoughtfully, and communicates with ease and confidence.",
  "Rising Star of the Year": "For a newer hire who has made a noticeable, positive impression and stands out across the company.",
  "Office Celebrity": "Recognizes someone with an unmissable presence who is widely known around the office and spoken of positively.",
  "Ultimate Team Player": "Celebrates someone who makes others feel welcome and fosters belonging during group activities, focusing on interpersonal support.",
  "Social Media Personality of the Year": "For an engaging, entertaining, or memorable online presence, while respecting personal privacy and comfort.",
  "Best Catchphrase of the Year": "Recognizes a colleague whose signature saying or repeated expression is fondly known across the office. Include the exact words, who says them, and their department.",
  "Foodie of the Year": "For someone who loves food, knows the best places to eat, and is always ready to explore new food spots.",
};

export const LEGACY_PILLARS = [
  "Lead by Example",
  "Equipping Others",
  "Guide with Wisdom",
  "Activating Potential",
  "Coaching Intentionally",
  "Yielding Results",
] as const;

export const LEGACY_DEPARTMENTS = [
  "FINANCE",
  "HUMAN RESOURCE TEAM",
  "MUSIC TEAM",
  "SOCIAL MEDIA",
  "PRODUCTION & POST-PRODUCTION TEAM",
  "CREATIVE DESIGN",
  "BRAND AND COPORATE COMMS.",
  "SOCIAL IMPACT",
  "PRODUCT & TECH TEAM",
  "E-MAIL MARKETING/LIFE CYCLE TEAM",
  "R4C TEAM",
  "ADMINISTRATION",
  "LOGISTICS",
  "ADHOC",
] as const;

export const LEGACY_GUIDING_QUESTION =
  "Who are the two people in your department who are punctual, have an excellent work rate, can lead people on their own, and have grown over time?";
