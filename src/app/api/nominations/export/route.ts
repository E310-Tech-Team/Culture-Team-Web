import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPool } from "@/lib/db";

export async function GET() {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: "Admin access required." }, { status: 401 });
    }
    const { rows: nominations } = await getPool().query(
      `SELECT id, created_at AS "createdAt", award_track AS "awardTrack",
              award_category AS "awardCategory", nominee_name AS "nomineeName",
              nominee_department AS "nomineeDepartment", nomination_reason AS "nominationReason",
              friendship_clique_members AS "friendshipCliqueMembers",
              selected_legacy_pillars AS "selectedLegacyPillars",
              legacy_responses AS "legacyResponses",
              nominator_role AS "nominatorRole", nominator_name AS "nominatorName",
              nominator_email AS "nominatorEmail", nominator_department AS "nominatorDepartment",
              is_anonymous AS "isAnonymous"
         FROM nominations ORDER BY created_at DESC`,
    );

    const headers = [
      "Submission ID",
      "Date Submitted",
      "Award Track",
      "Award Category",
      "Nominee Name / Catchphrase Speaker",
      "Nominee Department",
      "Nomination Reason / Catchphrase / LEGACY Guiding Question Response",
      "Friendship Clique Members and Departments",
      "LEGACY Pillars",
      "Good Example",
      "Integrity",
      "Consistency",
      "Work Ethic",
      "Pressure Handling",
      "Ownership and Accountability",
      "Helping Others",
      "Respect and Consideration",
      "Initiative",
      "Leadership Moment",
      "Workplace Impact",
      "Why Culture Champion",
      "Submitter Role",
      "Nominator Status",
      "Nominator Name",
      "Nominator Email",
      "Nominator Department",
    ];

    const escapeCsv = (val: string | undefined | null) => {
      if (!val) return '""';
      const value = String(val);
      const spreadsheetSafe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      const clean = spreadsheetSafe.replace(/"/g, '""');
      return `"${clean}"`;
    };

    const rows = nominations.map((item) => [
      escapeCsv(item.id),
      escapeCsv(new Date(item.createdAt).toLocaleString()),
      escapeCsv(item.awardTrack || "legacy"),
      escapeCsv(item.awardCategory || "LEGACY Culture Champion"),
      escapeCsv(item.nomineeName),
      escapeCsv(item.nomineeDepartment || "N/A"),
      escapeCsv(item.nominationReason || ""),
      escapeCsv(item.friendshipCliqueMembers || ""),
      escapeCsv(item.selectedLegacyPillars?.join("; ") || ""),
      ...[
        "goodExample", "integrity", "consistency", "workEthic", "pressureHandling",
        "ownershipAccountability", "helpingOthers", "respectConsideration", "initiative",
        "leadershipMoment", "workplaceImpact", "whyChampion",
      ].map((key) => escapeCsv(item.legacyResponses?.[key])),
      escapeCsv(item.nominatorRole || "staff"),
      escapeCsv(item.isAnonymous ? "Anonymous" : "Disclosed"),
      escapeCsv(item.isAnonymous ? "Anonymous" : item.nominatorName || "N/A"),
      escapeCsv(item.isAnonymous ? "N/A" : item.nominatorEmail || "N/A"),
      escapeCsv(item.isAnonymous ? "N/A" : item.nominatorDepartment || "N/A"),
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

    const dateStr = new Date().toISOString().split("T")[0];
    const filename = `Reach_All_Hub_Culture_Champion_Nominations_${dateStr}.csv`;

    return new Response(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Export CSV error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to export nominations" },
      { status: 500 }
    );
  }
}
