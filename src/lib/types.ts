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

export const LEGACY_PILLARS = [
  "Lead by Example",
  "Equipping Others",
  "Guide with Wisdom",
  "Activating Potential",
  "Coaching Intentionally",
  "Yielding Results",
] as const;

export const LEGACY_GUIDING_QUESTION =
  "Who are the two people in your department who are punctual, have an excellent work rate, can lead people on their own, and have grown over time?";
