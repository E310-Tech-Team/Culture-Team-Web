import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPool } from "@/lib/db";

export async function GET() {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const pool = getPool();
    const [settings, categories] = await Promise.all([
      pool.query(
        `SELECT title, instructions, is_live AS "isLive", to_char(nominations_close_on, 'YYYY-MM-DD') AS "nominationsCloseOn",
                to_char(voting_closes_on, 'YYYY-MM-DD') AS "votingClosesOn", tell_nominees AS "tellNominees",
                (SELECT count(DISTINCT email)::int FROM nominee_notices) AS "peopleTold"
           FROM ballot_settings WHERE singleton = TRUE`,
      ),
      pool.query(
        `SELECT c.id, c.category_key AS "categoryKey", c.title, c.description,
                c.is_enabled AS "isEnabled", c.sort_order AS "sortOrder",
                COALESCE(json_agg(json_build_object(
                  'id', f.id, 'displayName', f.display_name, 'department', f.department,
                  'details', f.details, 'photoUrl', f.photo_url, 'isActive', f.is_active,
                  'sortOrder', f.sort_order, 'votes', COALESCE(v.vote_count, 0)
                ) ORDER BY f.sort_order, f.display_name) FILTER (WHERE f.id IS NOT NULL), '[]') AS finalists
           FROM ballot_categories c
           LEFT JOIN finalists f ON f.category_id = c.id
           LEFT JOIN (
             SELECT finalist_id, count(*)::int AS vote_count
               FROM finalist_votes GROUP BY finalist_id
           ) v ON v.finalist_id = f.id
          GROUP BY c.id ORDER BY c.sort_order, c.title`,
      ),
    ]);
    return NextResponse.json({ success: true, settings: settings.rows[0], categories: categories.rows });
  } catch (error) {
    console.error("Admin ballot read failed:", error);
    return NextResponse.json({ success: false, error: "Unable to load ballot configuration." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const client = await getPool().connect();
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const body = await request.json();
    if (!Array.isArray(body.categories) || body.categories.length > 30) {
      return NextResponse.json({ success: false, error: "Provide at most 30 ballot categories." }, { status: 400 });
    }
    const categoryKeys = body.categories.map((category: { categoryKey?: unknown }) => category?.categoryKey);
    if (
      categoryKeys.some((key: unknown) => typeof key !== "string" || !/^[a-z0-9-]{1,80}$/i.test(key)) ||
      new Set(categoryKeys).size !== categoryKeys.length
    ) {
      return NextResponse.json({ success: false, error: "Category keys must be unique and use letters, numbers, and hyphens." }, { status: 400 });
    }

    await client.query("BEGIN");
    const { rows: settings } = await client.query("SELECT is_live FROM ballot_settings WHERE singleton = TRUE FOR UPDATE");
    if (settings[0]?.is_live) {
      await client.query("ROLLBACK");
      return NextResponse.json({ success: false, error: "Close finalist voting before editing its categories or finalists." }, { status: 409 });
    }
    const { rows: categoryRows } = await client.query("SELECT id, category_key FROM ballot_categories");
    const categoryIds = new Map(categoryRows.map((row) => [row.category_key, row.id]));

    for (const [index, category] of body.categories.entries()) {
      if (typeof category.categoryKey !== "string" || typeof category.title !== "string" ||
          !category.title.trim() || category.title.length > 120 ||
          typeof category.description !== "string" || category.description.length > 500 ||
          !Array.isArray(category.finalists) || category.finalists.length > 100) {
        await client.query("ROLLBACK");
        return NextResponse.json({ success: false, error: "Each category needs a title, description, and no more than 100 finalists." }, { status: 400 });
      }
      let categoryId = categoryIds.get(category.categoryKey);
      if (!categoryId) {
        const inserted = await client.query(
          "INSERT INTO ballot_categories(category_key, title, description, is_enabled, sort_order) VALUES ($1, $2, $3, $4, $5) RETURNING id",
          [category.categoryKey, category.title.trim(), String(category.description || ""), category.isEnabled !== false, index],
        );
        categoryId = inserted.rows[0].id;
      } else {
        await client.query(
          "UPDATE ballot_categories SET title = $2, description = $3, is_enabled = $4, sort_order = $5, updated_at = now() WHERE id = $1",
          [categoryId, category.title.trim(), String(category.description || ""), category.isEnabled !== false, index],
        );
      }

      const seen = new Set<string>();
      for (const [finalistIndex, finalist] of category.finalists.entries()) {
        if (!finalist || typeof finalist !== "object") {
          await client.query("ROLLBACK");
          return NextResponse.json({ success: false, error: "Each finalist must be a valid record." }, { status: 400 });
        }
        const displayName = typeof finalist.displayName === "string" ? finalist.displayName.trim() : "";
        if (!displayName || displayName.length > 160 || seen.has(displayName.toLowerCase()) ||
            [finalist.department, finalist.details, finalist.photoUrl].some((value) => typeof value !== "string") ||
            finalist.department.length > 160 || finalist.details.length > 1000 || finalist.photoUrl.length > 1000 ||
            (finalist.photoUrl !== "" && !/^https:\/\//i.test(finalist.photoUrl) && !/^\/(?!\/)/.test(finalist.photoUrl))) {
          await client.query("ROLLBACK");
          return NextResponse.json({ success: false, error: "Finalist details must be valid, and names must be provided and unique within each category." }, { status: 400 });
        }
        seen.add(displayName.toLowerCase());
        await client.query(
          `INSERT INTO finalists(category_id, display_name, department, details, photo_url, is_active, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT(category_id, display_name) DO UPDATE SET department = EXCLUDED.department,
             details = EXCLUDED.details, photo_url = EXCLUDED.photo_url, is_active = EXCLUDED.is_active,
             sort_order = EXCLUDED.sort_order, updated_at = now()`,
          [
            categoryId,
            displayName,
            finalist.department || "",
            finalist.details || "",
            finalist.photoUrl || "",
            finalist.isActive !== false,
            finalistIndex,
          ],
        );
      }
      const activeNames = category.finalists
        .filter((finalist: { isActive?: boolean }) => finalist.isActive !== false)
        .map((finalist: { displayName: string }) => finalist.displayName.trim());
      await client.query(
        `UPDATE finalists SET is_active = FALSE
          WHERE category_id = $1 AND NOT (display_name = ANY($2::text[]))`,
        [categoryId, activeNames],
      );
    }

    const requestedKeys = body.categories.map((category: { categoryKey: string }) => category.categoryKey);
    await client.query(
      "UPDATE ballot_categories SET is_enabled = FALSE WHERE NOT (category_key = ANY($1::text[]))",
      [requestedKeys],
    );
    await client.query(
      `UPDATE ballot_settings SET title = $1, instructions = $2, updated_at = now() WHERE singleton = TRUE`,
      [
        typeof body.title === "string" ? body.title.trim().slice(0, 160) : "End-of-Year Finalists",
        typeof body.instructions === "string" ? body.instructions.trim().slice(0, 1000) : "",
      ],
    );
    await client.query("COMMIT");
    return NextResponse.json({ success: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Admin ballot save failed:", error);
    return NextResponse.json({ success: false, error: "Unable to save finalist details." }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ success: false }, { status: 401 });
    const body = await request.json();
    if (typeof body.isLive !== "boolean") {
      return NextResponse.json({ success: false, error: "A live state is required." }, { status: 400 });
    }
    if (body.isLive) {
      const check = await getPool().query(
        `SELECT count(*) FILTER (WHERE finalist_count < 2)::int AS invalid_count,
                count(*)::int AS category_count
           FROM ballot_categories c
           CROSS JOIN LATERAL (
             SELECT count(*)::int AS finalist_count
               FROM finalists f
              WHERE f.category_id = c.id AND f.is_active = TRUE
           ) counts
          WHERE c.is_enabled = TRUE`,
      );
      if (check.rows[0].category_count === 0 || check.rows[0].invalid_count > 0) {
        return NextResponse.json({ success: false, error: "Every enabled category needs at least two active finalists before the ballot can go live." }, { status: 400 });
      }
    }
    await getPool().query("UPDATE ballot_settings SET is_live = $1, updated_at = now() WHERE singleton = TRUE", [body.isLive]);
    return NextResponse.json({ success: true, isLive: body.isLive });
  } catch (error) {
    console.error("Ballot publish toggle failed:", error);
    return NextResponse.json({ success: false, error: "Unable to update ballot status." }, { status: 500 });
  }
}
