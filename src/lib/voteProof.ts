import { getPool } from "@/lib/db";
import { createCode, createOpaqueToken, hashCode, hashToken, sameHash } from "@/lib/security";
import { PROOF_DAYS, readToken, writeToken } from "@/lib/sessionCookie";

export const CODE_MINUTES = 10;
const TRIES_PER_CODE = 5;
const CODES_PER_HOUR = 5;
// Entering a code signs someone in for a month, so guessing at it slowly must not pay off either.
const CODES_PER_DAY = 20;
const RESEND_SECONDS = 60;

type Issued =
  | { kind: "new"; token: string; code: string }
  | { kind: "alreadySent" }
  | { kind: "tooMany"; retryAfterSeconds: number };

/**
 * Prepares a code for this browser, to send to `address`. It signs the person in as `workEmail`, or as nobody when
 * that is empty. Nothing is sent and no cookie is set here: the mail may still fail.
 */
export async function issueCode(address: string, workEmail: string): Promise<Issued> {
  const current = await readToken("vote");
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    // One at a time for each address, so requests that arrive together cannot all pass the count.
    await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`vote-code:${address}`]);
    await client.query("DELETE FROM vote_email_proofs WHERE coalesce(proven_until, created_at + interval '1 day') < now()");

    const { rowCount: alreadySent } = await client.query(
      `SELECT 1 FROM vote_email_proofs
        WHERE token_hash = $1 AND coalesce(sent_to, email) = $2 AND proven_until IS NULL AND attempts < $3
          AND created_at > now() - make_interval(secs => $4)`,
      [hashToken(current), address, TRIES_PER_CODE, RESEND_SECONDS],
    );
    if (alreadySent) {
      await client.query("COMMIT");
      return { kind: "alreadySent" };
    }

    const { rows: [recent] } = await client.query(
      `SELECT count(*)::int AS "today", ceil(extract(epoch FROM min(created_at) + interval '1 day' - now()))::int AS "dayWait",
              count(*) FILTER (WHERE is_new)::int AS "thisHour",
              ceil(extract(epoch FROM min(created_at) FILTER (WHERE is_new) + interval '1 hour' - now()))::int AS "hourWait"
         FROM (SELECT created_at, created_at > now() - interval '1 hour' AS is_new
                 FROM vote_email_proofs WHERE coalesce(sent_to, email) = $1 AND created_at > now() - interval '1 day') AS sent`,
      [address],
    );
    if (recent.today >= CODES_PER_DAY || recent.thisHour >= CODES_PER_HOUR) {
      await client.query("COMMIT");
      return { kind: "tooMany", retryAfterSeconds: Math.max(1, recent.today >= CODES_PER_DAY ? recent.dayWait : recent.hourWait) };
    }

    const token = createOpaqueToken();
    const code = createCode();
    await client.query(
      `INSERT INTO vote_email_proofs(token_hash, email, sent_to, code_hash, code_expires_at)
       VALUES ($1, $2, $3, $4, now() + make_interval(mins => $5))`,
      [hashToken(token), workEmail, address, workEmail && hashCode(token, code), CODE_MINUTES],
    );
    await client.query("COMMIT");
    return { kind: "new", token, code };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** A code that never left must not count against the address. */
export async function withdrawCode(token: string): Promise<void> {
  await getPool().query("DELETE FROM vote_email_proofs WHERE token_hash = $1", [hashToken(token)]);
}

type Proven = { kind: "proven"; email: string } | { kind: "wrong" } | { kind: "turnedOff" };

/** Checks the code against the one sent for this browser, and signs the person in when it is right. */
export async function proveWithCode(code: string): Promise<Proven> {
  const token = await readToken("vote");
  // Counted before comparing, in one statement, so guesses sent together cannot get extra tries.
  const { rows: [sent] } = await getPool().query(
    `UPDATE vote_email_proofs SET attempts = attempts + 1
      WHERE token_hash = $1 AND proven_until IS NULL AND attempts < $2 AND code_expires_at > now()
      RETURNING code_hash, EXISTS (SELECT 1 FROM staff_roster WHERE staff_roster.email = vote_email_proofs.email AND NOT active) AS "isTurnedOff",
                coalesce(sent_to, email) = email
                  OR EXISTS (SELECT 1 FROM staff_roster WHERE staff_roster.email = vote_email_proofs.email AND personal_email = sent_to) AS "isTheirs"`,
    [hashToken(token), TRIES_PER_CODE],
  );
  if (!sent || !sameHash(sent.code_hash, hashCode(token, code)) || !sent.isTheirs) return { kind: "wrong" };
  // Only the mailbox's owner gets this far, so this tells nobody else who was turned off.
  if (sent.isTurnedOff) return { kind: "turnedOff" };

  const proof = createOpaqueToken();
  const { rows: [proven] } = await getPool().query(
    `UPDATE vote_email_proofs
        SET token_hash = $2, code_hash = '', proven_until = now() + make_interval(days => $3)
      WHERE token_hash = $1 AND proven_until IS NULL
      RETURNING email`,
    [hashToken(token), hashToken(proof), PROOF_DAYS],
  );
  if (!proven) return { kind: "wrong" };
  await writeToken("vote", proof);
  return { kind: "proven", email: proven.email };
}

/** The work email of the person signed in on this browser, or null when it has not, or too long ago. */
export async function getProvenEmail(): Promise<string | null> {
  const { rows } = await getPool().query(
    "SELECT email FROM vote_email_proofs WHERE token_hash = $1 AND proven_until > now()",
    [hashToken(await readToken("vote"))],
  );
  return rows[0]?.email ?? null;
}

/** Signs the person out on this browser. */
export async function forgetProof(): Promise<void> {
  await getPool().query("DELETE FROM vote_email_proofs WHERE token_hash = $1", [hashToken(await readToken("vote"))]);
  await writeToken("vote", "");
}
