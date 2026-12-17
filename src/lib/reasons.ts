import type { COMMUNITY_AWARD_CATEGORIES } from "./types.ts";

/** Sentences to tap instead of writing one. A catchphrase has none: it needs the person's exact words. */
export const AWARD_REASONS: Partial<Record<(typeof COMMUNITY_AWARD_CATEGORIES)[number], readonly string[]>> = {
  "Best Dressed Male of the Year": ["Always neatly put together.", "His outfit suits every occasion.", "He makes work clothes look good.", "People notice when he walks in."],
  "Best Dressed Female of the Year": ["Always neatly put together.", "Her outfit suits every occasion.", "She makes work clothes look good.", "People notice when she walks in."],
  "Most Fashionable Male of the Year": ["He has a style of his own.", "He tries looks nobody else would.", "I have borrowed ideas from his outfits.", "Every detail matches."],
  "Most Fashionable Female of the Year": ["She has a style of her own.", "She tries looks nobody else would.", "I have borrowed ideas from her outfits.", "Every detail matches."],
  "Most Social Person of the Year": ["Talks to everyone, in every team.", "Makes new people feel welcome.", "Gets the conversation going.", "The office is livelier when they are in."],
  "Best Friendship Clique": ["You rarely see one without the others.", "They look out for each other.", "They make room for everyone else too.", "Their laughter carries across the office."],
  "Most Punctual Person of the Year": ["In before most of us, every day.", "Never late for a meeting.", "You can set your watch by them.", "On time even when traffic is bad."],
  "Most Reserved Person of the Year": ["Calm, whatever is going on.", "Says little, and it always counts.", "Gets on with the work quietly.", "Listens before speaking."],
  "Mr./Mrs./Miss Eloquent": ["Explains hard things simply.", "Always finds the right words.", "Speaks with confidence in front of any group.", "People stop and listen."],
  "Rising Star of the Year": ["Settled in fast and made a difference.", "Learns quickly and helps others do the same.", "Already someone the team relies on.", "Takes on more than they were asked to."],
  "Office Celebrity": ["Everyone knows their name.", "You can tell when they are in the building.", "People are always happy to see them.", "Every team has a good story about them."],
  "Social Media Personality of the Year": ["Their posts make my day.", "Funny online without hurting anyone.", "Shows our work at its best.", "I always stop scrolling for their posts."],
  "Foodie of the Year": ["Knows the best places to eat.", "Always ready to try something new.", "Makes sure everyone has eaten.", "Ask them what to have for lunch."],
};

/** Adds the sentence after what is written, or takes out that sentence and nothing else. */
export function toggleReason(text: string, reason: string): string {
  const at = text.indexOf(reason);
  const parts = at < 0 ? [text, reason] : [text.slice(0, at), text.slice(at + reason.length)];
  return parts.map((part) => part.trim()).filter(Boolean).join(" ");
}
