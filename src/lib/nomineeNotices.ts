import { sinceHourToday } from "@/lib/closingDates";
import { getPool } from "@/lib/db";
import { sendNomineeNotice } from "@/lib/nomineeMail";

const DEFAULT_HOUR = 16;
const CHECK_EVERY_MS = 10 * 60 * 1000;
/** 60 messages an hour at most, because the mailbox is shared with the sign-in codes and the HR platform. */
const MOST_PER_CHECK = 10;

/**
 * Picks one person nominated before `cutoff` who has not heard of all their awards, and writes those awards down
 * as told. It is one statement, so two checks at the same moment cannot both write to the same person.
 */
async function claimNext(cutoff: Date, tried: readonly string[]): Promise<{ email: string; inbox: string; awards: string[] } | undefined> {
  const { rows } = await getPool().query(
    `WITH due AS (
       SELECT DISTINCT r.email, n.award_category
         FROM ballot_settings s, nominations n, unnest(n.nominee_emails) AS nominee(email), staff_roster r
        WHERE s.singleton AND s.tell_nominees AND n.award_track = 'community' AND n.created_at < $1
          AND r.email = nominee.email AND r.active AND r.email <> ALL($2)
          AND NOT EXISTS (SELECT 1 FROM nominee_notices told WHERE told.email = r.email AND told.award_category = n.award_category)
     ), chosen AS (
       SELECT email FROM due ORDER BY random() LIMIT 1
     ), written AS (
       INSERT INTO nominee_notices(email, award_category) SELECT email, award_category FROM due JOIN chosen USING (email)
       ON CONFLICT DO NOTHING RETURNING email, award_category
     )
     SELECT email, coalesce(personal_email, email) AS inbox, array_agg(award_category ORDER BY award_category) AS awards
       FROM written JOIN staff_roster USING (email) GROUP BY email, personal_email`,
    [cutoff, tried],
  );
  return rows[0];
}

/**
 * Tells people about awards they have not heard of yet. Nominations sent after today's hour wait for tomorrow, even
 * when this runs late: a message soon after a nomination would give away who sent it.
 */
export async function sendDueNotices(): Promise<void> {
  const cutoff = sinceHourToday(Number(process.env.NOTICE_HOUR || DEFAULT_HOUR));
  if (!cutoff) return;
  const tried: string[] = [];
  while (tried.length < MOST_PER_CHECK) {
    const next = await claimNext(cutoff, tried);
    if (!next) return;
    tried.push(next.email);
    try {
      // shortcut: a restart at this exact moment loses one email, though the award still shows on /mail. Record when it was sent if that ever matters.
      await sendNomineeNotice(next.inbox, next.awards);
    } catch (error) {
      console.error("Telling a nominee failed. It is tried again at a later check:", error);
      await getPool().query("DELETE FROM nominee_notices WHERE email = $1 AND award_category = ANY($2)", [next.email, next.awards]);
    }
  }
}

/** Checks for as long as the server runs. Outside the hours it does nothing. */
export function keepTellingNominees(): void {
  void sendDueNotices()
    .catch((error: unknown) => console.error("Checking for nominees to tell failed:", error))
    .finally(() => setTimeout(keepTellingNominees, CHECK_EVERY_MS).unref());
}
