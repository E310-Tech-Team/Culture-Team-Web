import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { isCompanyEmail } from "@/lib/security";
import { getVerifiedStaffEmail } from "@/lib/staffAuth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const voterEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const votes = body.votes;
    if (!isCompanyEmail(voterEmail)) {
      return NextResponse.json({ success: false, error: "Enter a valid @r4cglobal.org email address." }, { status: 400 });
    }
    if ((await getVerifiedStaffEmail("finalists")) !== voterEmail) {
      return NextResponse.json({ success: false, error: "Verify your company email before voting." }, { status: 401 });
    }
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
          "INSERT INTO finalist_votes(voter_email, category_id, finalist_id) VALUES ($1, $2, $3)",
          [voterEmail, vote.categoryId, vote.finalistId],
        );
      }
      await client.query("COMMIT");
      return NextResponse.json({ success: true });
    } catch (error) {
      await client.query("ROLLBACK");
      if ((error as { code?: string }).code === "23505") {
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
