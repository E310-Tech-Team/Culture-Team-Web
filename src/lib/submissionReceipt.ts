import type { PoolClient } from "pg";

/**
 * The browser sends the same id each time it re-sends one submission, so a lost reply can be retried
 * without counting anyone twice. Only the person who sent it is told that it was saved.
 */
export function readSubmissionId(value: unknown): string | null {
  return typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value) ? value.toLowerCase() : null;
}

/** `nominations.source_id` is unique, which is what stops a second copy of the same entry. */
export function nominationSourceId(submissionId: string | null, index: number): string | null {
  return submissionId && `web:${submissionId}:${index}`;
}

export async function nominationsAlreadySaved(db: PoolClient, submissionId: string | null, voterEmail: string): Promise<boolean> {
  if (!submissionId) return false;
  const { rowCount } = await db.query(
    "SELECT 1 FROM nominations WHERE source_id = $1 AND voter_email = $2",
    [nominationSourceId(submissionId, 0), voterEmail],
  );
  return Boolean(rowCount);
}

/**
 * One set for each address and track. Call it inside the transaction that adds the set: the lock makes
 * a second set sent at the same moment wait, and then see the first.
 */
export async function hasSentNominations(client: PoolClient, track: "community" | "legacy", voterEmail: string): Promise<boolean> {
  await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`nominations:${voterEmail}`]);
  const { rowCount } = await client.query(
    "SELECT 1 FROM nominations WHERE lower(trim(voter_email)) = $1 AND award_track = $2 LIMIT 1",
    [voterEmail, track],
  );
  return Boolean(rowCount);
}

export function isDuplicateError(error: unknown): boolean {
  return (error as { code?: string }).code === "23505";
}
