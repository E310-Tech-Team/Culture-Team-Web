import type { COMMUNITY_AWARD_CATEGORIES } from "./types.ts";

export type CommunityAward = (typeof COMMUNITY_AWARD_CATEGORIES)[number];

/**
 * What a campaign poster can say. People pick a line instead of writing one, because the poster carries the company's
 * logo. Each is about the person whose poster it is, never about anybody else.
 */
const LINES: Record<CommunityAward, readonly string[]> = {
  "Best Dressed Male of the Year": ["My iron has suffered. Let it not be in vain.", "Even my Monday outfit had a plan."],
  "Best Dressed Female of the Year": ["I came to work. The outfit came to win.", "My wardrobe has been doing overtime."],
  "Most Fashionable Male of the Year": ["The corridor has been my runway all year.", "I don't follow trends. We greet each other."],
  "Most Fashionable Female of the Year": ["Sapa came. My style stood firm.", "The corridor has been my runway all year."],
  "Most Social Person of the Year": ["I have greeted everybody. Twice.", "We have gisted. You know what to do."],
  "Best Friendship Clique": ["We move together. We even take lunch together.", "One of us is funny. The rest are laughing."],
  "Most Punctual Person of the Year": ["Traffic tried its best. I'm still early.", "The security man sets his watch by me."],
  "Most Reserved Person of the Year": ["This poster is the loudest thing I've done all year.", "I won't say much. Just do the needful."],
  "Mr./Mrs./Miss Eloquent": ["I have a short speech. Pick me before I start.", "Let me land. Then pick me."],
  "Rising Star of the Year": ["I just got here, and I'm already begging.", "New face. Big plans."],
  "Office Celebrity": ["No autographs before lunch, please.", "You already know my name. Now write it."],
  "Social Media Personality of the Year": ["You've watched my status. Now do the needful.", "You liked the post. Now pick the person."],
  "Best Catchphrase of the Year": ["You're already saying it in your head.", "I said what I said."],
  "Foodie of the Year": ["I know where the good jollof is. Choose wisely.", "I did the research with my own stomach."],
};
const LINES_FOR_ANY_AWARD = ["No manifesto. Just vibes.", "Do it for the culture.", "This is not a drill. Oya, do the needful."];

export const campaignLines = (award: CommunityAward): readonly string[] => [...LINES[award], ...LINES_FOR_ANY_AWARD];

/** The message that goes with a poster. The link is last and on its own line. */
export function campaignMessage(award: CommunityAward, isVoting: boolean, link: string): string {
  const [me, I] = award === "Best Friendship Clique" ? ["us", "We're"] : ["me", "I'm"];
  const ask = isVoting ? `vote for ${me}. ${I} up for ${award}.` : `nominate ${me} for ${award}.`;
  return `Abeg, ${ask} It takes a few minutes, and nobody will tell ${me} it was you.\n${link}`;
}

export const inviteMessage = (link: string): string =>
  `I've nominated my people for the Reach All Hub awards. Who deserves their flowers in your own corner? Oya, your turn.\n${link}`;

export const whatsAppLink = (message: string): string => `https://wa.me/?text=${encodeURIComponent(message)}`;
