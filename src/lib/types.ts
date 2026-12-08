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

  // The 13 Core Culture Questions
  goodExample: string;
  integrity: string;
  consistency: string;
  workEthic: string;
  pressureHandling: string;
  ownershipAccountability: string;
  helpingOthers: string;
  respectConsideration: string;
  initiative: string;
  leadershipMoment: string;
  workplaceImpact: string;
  whyChampion: string;

  // Nominator Details
  isAnonymous?: boolean;
  nominatorName?: string;
  nominatorEmail?: string;
  nominatorDepartment?: string;
}

export interface QuestionConfig {
  id: keyof Omit<NominationSubmission, "id" | "createdAt" | "isAnonymous" | "nominatorName" | "nominatorEmail" | "nominatorDepartment" | "nomineeDepartment">;
  number: number;
  section: string;
  title: string;
  placeholder: string;
  hint?: string;
  pillar: string;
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

export const CULTURE_QUESTIONS: QuestionConfig[] = [
  {
    id: "nomineeName",
    number: 1,
    section: "The Nominee",
    title: "Who are you nominating?",
    placeholder: "Enter the full name of the colleague you are putting forward...",
    hint: "Provide their full name so their nominations can be properly collated.",
    pillar: "Candidate Identification",
  },
  {
    id: "goodExample",
    number: 2,
    section: "The Nominee",
    title: "What makes this person a good example to others in the office?",
    placeholder: "Describe the everyday qualities, attitude, or habits that make them a standout role model...",
    hint: "Think about day-to-day behavior and how their attitude influences the room.",
    pillar: "Role Model",
  },
  {
    id: "integrity",
    number: 3,
    section: "Values in Action",
    title: "How has this person demonstrated integrity in the workplace?",
    placeholder: "Share examples of honesty, transparency, doing the right thing even when no one was watching...",
    hint: "Integrity is shown when principles are upheld, even during tough choices.",
    pillar: "Integrity & Ethics",
  },
  {
    id: "consistency",
    number: 4,
    section: "Values in Action",
    title: "How has this person demonstrated consistency?",
    placeholder: "How do they show up reliably and maintain high standards week after week?",
    hint: "Consistency builds trust across the entire team.",
    pillar: "Reliability & Dedication",
  },
  {
    id: "workEthic",
    number: 5,
    section: "Values in Action",
    title: "How has this person demonstrated a strong work ethic?",
    placeholder: "Mention their diligence, focus on quality, follow-through, and commitment to excellence...",
    hint: "Consider how they tackle demanding responsibilities and deliver thorough work.",
    pillar: "Excellence & Diligence",
  },
  {
    id: "pressureHandling",
    number: 6,
    section: "Resilience & Composure",
    title: "How has this person handled pressure or difficult situations?",
    placeholder: "Recall a stressful deadline, unexpected obstacle, or crisis and how they responded with calm and poise...",
    hint: "Notice whether they bring calm, solution-oriented thinking to tight spots.",
    pillar: "Grace Under Pressure",
  },
  {
    id: "ownershipAccountability",
    number: 7,
    section: "Resilience & Composure",
    title: "How has this person demonstrated ownership and accountability?",
    placeholder: "Give an instance where they took full responsibility for outcomes, proactively solved a gap, or owned up to challenges...",
    hint: "Ownership means treating the organization's goals as their personal mission.",
    pillar: "Ownership Mindset",
  },
  {
    id: "helpingOthers",
    number: 8,
    section: "Elevation of Others",
    title: "How has this person helped others grow or do better?",
    placeholder: "Have they mentored a peer, patiently shared knowledge, or stepped in to help someone succeed?",
    hint: "A true Culture Champion elevates the collective standard of the team.",
    pillar: "Mentorship & Support",
  },
  {
    id: "respectConsideration",
    number: 9,
    section: "Elevation of Others",
    title: "How has this person shown respect and consideration for others?",
    placeholder: "Describe how they treat colleagues, listen actively, and foster a healthy, supportive office environment...",
    hint: "Consider their empathy, inclusivity, and respectful communication style.",
    pillar: "Respect & Inclusivity",
  },
  {
    id: "initiative",
    number: 10,
    section: "Leadership & Vision",
    title: "How has this person demonstrated initiative?",
    placeholder: "What problems have they solved without being asked? What positive changes or ideas did they spark?",
    hint: "Initiative shows proactive foresight rather than passive waiting.",
    pillar: "Proactive Initiative",
  },
  {
    id: "leadershipMoment",
    number: 11,
    section: "Leadership & Vision",
    title: "What specific action or moment from this year stands out to you as evidence of their leadership?",
    placeholder: "Share a memorable incident, conversation, or achievement from this year that truly impressed you...",
    hint: "Specific stories make a nomination memorable and impactful.",
    pillar: "Standout Moment",
  },
  {
    id: "workplaceImpact",
    number: 12,
    section: "The Culture Champion Verdict",
    title: "If everyone in the office behaved like this person, what positive impact would it have on the workplace?",
    placeholder: "Paint a picture of our workplace culture if everyone shared their character and work standards...",
    hint: "This captures the ripple effect of their positive example.",
    pillar: "Cultural Multiplier",
  },
  {
    id: "whyChampion",
    number: 13,
    section: "The Culture Champion Verdict",
    title: "Why do you believe this person deserves to be considered for Culture Champion: Lead by Example?",
    placeholder: "Summarize your heartfelt endorsement for why they should be chosen as our Culture Champion...",
    hint: "Your closing recommendation will be reviewed closely by the Culture Team.",
    pillar: "Final Endorsement",
  },
];
