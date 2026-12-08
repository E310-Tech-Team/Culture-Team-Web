import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { isCompanyEmail } from "@/lib/security";
import { getVerifiedStaffEmail } from "@/lib/staffAuth";

export async function GET(request: Request) {
  try {
    const email = new URL(request.url).searchParams.get("email")?.trim().toLowerCase() || "";
    if (!isCompanyEmail(email)) {
      return NextResponse.json({ success: false, error: "Enter a valid @r4cglobal.org email address." }, { status: 400 });
    }
    if ((await getVerifiedStaffEmail("finalists")) !== email) {
      return NextResponse.json({ success: false, error: "Verify your company email before viewing the finalist ballot." }, { status: 401 });
    }

    const { rows } = await getPool().query(
      `SELECT s.title AS "ballotTitle", s.instructions, s.is_live AS "isLive",
              c.id AS "categoryId", c.title AS "categoryTitle", c.description,
              f.id AS "finalistId", f.display_name AS "displayName", f.department,
              f.details, f.photo_url AS "photoUrl"
         FROM ballot_settings s
         LEFT JOIN ballot_categories c ON c.is_enabled = TRUE
         LEFT JOIN finalists f ON f.category_id = c.id AND f.is_active = TRUE
        WHERE s.singleton = TRUE
        ORDER BY c.sort_order, f.sort_order, f.display_name`,
    );
    if (!rows[0]?.isLive) {
      return NextResponse.json({ success: true, isLive: false, ballot: null });
    }

    const categories = new Map<string, {
      id: string;
      title: string;
      description: string;
      finalists: Array<{ id: string; displayName: string; department: string; details: string; photoUrl: string }>;
    }>();
    for (const row of rows) {
      if (!row.categoryId) continue;
      if (!categories.has(row.categoryId)) {
        categories.set(row.categoryId, {
          id: row.categoryId,
          title: row.categoryTitle,
          description: row.description,
          finalists: [],
        });
      }
      if (row.finalistId) {
        categories.get(row.categoryId)?.finalists.push({
          id: row.finalistId,
          displayName: row.displayName,
          department: row.department,
          details: row.details,
          photoUrl: row.photoUrl,
        });
      }
    }

    return NextResponse.json({
      success: true,
      isLive: true,
      ballot: {
        title: rows[0].ballotTitle,
        instructions: rows[0].instructions,
        categories: [...categories.values()],
      },
    });
  } catch (error) {
    console.error("Public finalist ballot read failed:", error);
    return NextResponse.json({ success: false, error: "Unable to load finalist ballot." }, { status: 500 });
  }
}
