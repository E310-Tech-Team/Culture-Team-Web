import { NextResponse } from "next/server";
import type { PoolClient } from "pg";
import { getPool } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rateLimit";
import { readJsonBody } from "@/lib/readJsonBody";
import { readCompanyEmail } from "@/lib/security";
import { isDuplicateError, readSubmissionId } from "@/lib/submissionReceipt";
import { codeNeeded } from "@/lib/codeNeeded";
import { getProvenEmail } from "@/lib/voteProof";

/** A vote's id is derived from the submission, so the same ballot re-sent is recognised without comparing choices. */
async function ballotAlreadySaved(client: PoolClient, submissionId: string | null, voterEmail: string, categoryId: string) {
  if (!submissionId) return false;
  const { rowCount } = await client.query(
    "SELECT 1 FROM finalist_votes WHERE id = md5($1::text || $2::text)::uuid AND voter_email = $3",
    [submissionId, categoryId, voterEmail],
  );
  return Boolean(rowCount);
}

export async function POST(request: Request) {
  const limited = enforceRateLimit("vote", request);
  if (limited) return limited;

  try {
    const body = await readJsonBody(request);
    const votes = body.votes;
    const submissionId = readSubmissionId(body.submissionId);
    // The vote belongs to the proven address. The one in the request only says who filled the ballot in:
    // on a shared computer, one person's waiting ballot must not be sent as the next person's vote.
    const voterEmail = await getProvenEmail();
    if (!voterEmail || (body.email !== undefined && readCompanyEmail(body.email) !== voterEmail)) return codeNeeded();
    if (!Array.isArray(votes) || votes.length === 0 || votes.length > 30) {
      return NextResponse.json({ success: false, error: "Submit one finalist choice for each category." }, { status: 400 });
    }
    if (votes.some((vote: unknown) =>
      !vote || typeof vote !== "object" ||
      typeof (vote as { categoryId?: unknown }).categoryId !== "string" ||
      typeof (vote as { finalistId?: unknown }).finalistId !== "string",
    )) {
      return NextResponse.json({ success: false, error: "Each choice must include a category and finalist." }, { status: 400 });
    }
    const categoryIds = votes.map((vote: { categoryId: string }) => vote.categoryId);
    if (new Set(categoryIds).size !== categoryIds.length) {
      return NextResponse.json({ success: false, error: "Only one vote per category is allowed." }, { status: 400 });
    }

    const client = await getPool().connect();
    try {
      // Checked before the ballot's state: a vote saved just before closing must still be confirmed.
      if (await ballotAlreadySaved(client, submissionId, voterEmail, categoryIds[0])) {
        return NextResponse.json({ success: true, alreadySaved: true });
      }
      await client.query("BEGIN");
      const live = await client.query("SELECT is_live FROM ballot_settings WHERE singleton = TRUE FOR SHARE");
      if (!live.rows[0]?.is_live) {
        await client.query("ROLLBACK");
        return NextResponse.json({ success: false, error: "Finalist voting is not currently open." }, { status: 403 });
      }

      const { rows: enabledCategories } = await client.query(
        "SELECT id FROM ballot_categories WHERE is_enabled = TRUE ORDER BY id",
      );
      const submittedCategories = new Set(categoryIds);
      if (enabledCategories.length !== votes.length || enabledCategories.some((category) => !submittedCategories.has(category.id))) {
        await client.query("ROLLBACK");
        return NextResponse.json({ success: false, error: "Submit one finalist choice for every active category." }, { status: 400 });
      }

      for (const vote of votes as Array<{ categoryId: string; finalistId: string }>) {
        const valid = await client.query(
          `SELECT 1 FROM ballot_categories c JOIN finalists f ON f.category_id = c.id
            WHERE c.id = $1 AND f.id = $2 AND c.is_enabled = TRUE AND f.is_active = TRUE`,
          [vote.categoryId, vote.finalistId],
        );
        if (!valid.rowCount) {
          await client.query("ROLLBACK");
          return NextResponse.json({ success: false, error: "A selected finalist is not on the active ballot." }, { status: 400 });
        }
      }

      for (const vote of votes as Array<{ categoryId: string; finalistId: string }>) {
        await client.query(
          `INSERT INTO finalist_votes(id, voter_email, category_id, finalist_id)
           VALUES (COALESCE(md5($4::text || $2::text)::uuid, gen_random_uuid()), $1, $2::uuid, $3)`,
          [voterEmail, vote.categoryId, vote.finalistId, submissionId],
        );
      }
      await client.query("COMMIT");
      return NextResponse.json({ success: true });
    } catch (error) {
      await client.query("ROLLBACK");
      if (isDuplicateError(error)) {
        if (await ballotAlreadySaved(client, submissionId, voterEmail, categoryIds[0])) {
          return NextResponse.json({ success: true, alreadySaved: true });
        }
        return NextResponse.json({ success: false, error: "You have already voted in one or more categories." }, { status: 409 });
      }
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Finalist vote failed:", error);
    return NextResponse.json({ success: false, error: "Unable to record finalist vote." }, { status: 500 });
  }
}
