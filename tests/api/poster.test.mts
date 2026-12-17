/** Campaign posters: what they can say, the message that goes with them, and how the words are made to fit. */
import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import { describe, it } from "node:test";
import { BASE_PATH } from "../../src/lib/basePath.ts";
import { campaignLines, campaignMessage, inviteMessage, whatsAppLink } from "../../src/lib/campaign.ts";
import { fitWords, wrapWords } from "../../src/lib/fitWords.ts";
import { COMMUNITY_AWARD_CATEGORIES } from "../../src/lib/types.ts";
import { BASE_URL } from "./helpers.mts";

const LINK = "https://example.com/voting?award=14";

describe("what a poster can say", () => {
  it("has at least four different short lines for every award", () => {
    for (const award of COMMUNITY_AWARD_CATEGORIES) {
      const lines = campaignLines(award);
      assert.ok(new Set(lines).size >= 4 && new Set(lines).size === lines.length, award);
      for (const line of lines) assert.ok(line.length <= 60, `"${line}" is too long to read on a phone`);
    }
  });

  it("works for nominating and for the final vote, so no line says which", () => {
    for (const award of COMMUNITY_AWARD_CATEGORIES) assert.doesNotMatch(campaignLines(award).join(" "), /nominat|vote/i);
  });

  it("asks for the right thing in the message, and speaks as a group for the clique", () => {
    assert.match(campaignMessage("Foodie of the Year", false, LINK), /^Abeg, nominate me for Foodie of the Year\..*\nhttps:\/\/example\.com\/voting\?award=14$/);
    assert.match(campaignMessage("Foodie of the Year", true, LINK), /^Abeg, vote for me\. I'm up for Foodie of the Year\./);
    assert.match(campaignMessage("Best Friendship Clique", false, LINK), /nominate us for Best Friendship Clique/);
    assert.match(campaignMessage("Best Friendship Clique", true, LINK), /vote for us\. We're up for/);
  });

  it("opens WhatsApp with the whole message, line breaks and all", () => {
    const opened = new URL(whatsAppLink(inviteMessage(LINK)));
    assert.equal(opened.host, "wa.me");
    assert.equal(opened.searchParams.get("text"), inviteMessage(LINK));
    assert.ok(inviteMessage(LINK).endsWith(`\n${LINK}`), "the link is on its own, so WhatsApp shows the preview");
  });
});

describe("making the words fit", () => {
  // Every letter is half as wide as the type is tall.
  const measure = (text: string, size: number) => text.length * size * 0.5;

  it("breaks between words, and leaves a word that is too wide on its own line", () => {
    assert.deepEqual(wrapWords("one two three", 7, (text) => text.length), ["one two", "three"]);
    assert.deepEqual(wrapWords("a extraordinarily b", 5, (text) => text.length), ["a", "extraordinarily", "b"]);
  });

  it("uses the biggest type that stays inside the box", () => {
    const box = { width: 400, height: 300, most: 200, lineHeight: 1 };
    const { size, lines } = fitWords("Foodie of the Year", box, measure);
    assert.ok(lines.every((line) => measure(line, size) <= box.width) && lines.length * size <= box.height);
    const bigger = wrapWords("Foodie of the Year", box.width, (text) => measure(text, size + 2));
    assert.ok(bigger.length * (size + 2) > box.height || bigger.some((line) => measure(line, size + 2) > box.width), "two sizes up no longer fits");
    assert.equal(fitWords("Hi", { ...box, most: 60 }, measure).size, 60, "never bigger than asked");
  });

  it("shares the words out evenly, so no line is left with one small word", () => {
    assert.deepEqual(fitWords("for Foodie of the Year", { width: 800, height: 180, most: 84, lineHeight: 1 }, measure).lines, ["for Foodie", "of the Year"]);
  });

  it("still fits the longest name somebody can type", () => {
    const { size, lines } = fitWords("W".repeat(40), { width: 936, height: 250, most: 230, lineHeight: 1 }, measure);
    assert.ok(measure(lines[0], size) <= 936);
  });
});

describe("a link shared on WhatsApp", () => {
  it("shows a title, a line and a picture that really is there and is small enough", async () => {
    const page = await (await fetch(`${BASE_URL}/voting?award=14`)).text();
    const tag = (name: string) => new RegExp(`<meta property="og:${name}" content="([^"]+)"`).exec(page)?.[1] ?? "";
    assert.match(tag("title"), /Awards/);
    assert.ok(tag("description"));
    const picture = new URL(tag("image"));
    assert.equal(picture.origin, "https://ethree10hr.com", "WhatsApp needs the full address");
    assert.ok(picture.pathname.startsWith(`${BASE_PATH}/`));
    const file = await stat(new URL(`../../public${picture.pathname.slice(BASE_PATH.length)}`, import.meta.url));
    assert.ok(file.size < 300_000, "WhatsApp leaves out heavy pictures");
  });
});
