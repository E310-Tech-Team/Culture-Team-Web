import { NextResponse } from "next/server";
import { getAllNominations } from "@/lib/dataStore";

export async function GET() {
  try {
    const nominations = getAllNominations();

    const headers = [
      "Submission ID",
      "Date Submitted",
      "Nominee Name",
      "Nominee Department",
      "Q1. Who are you nominating?",
      "Q2. Good Example to Others",
      "Q3. Workplace Integrity",
      "Q4. Consistency",
      "Q5. Strong Work Ethic",
      "Q6. Pressure & Difficult Situations",
      "Q7. Ownership & Accountability",
      "Q8. Helping Others Grow",
      "Q9. Respect & Consideration",
      "Q10. Initiative",
      "Q11. Leadership Moment This Month",
      "Q12. Workplace Impact if All Behaved Like Them",
      "Q13. Why Deserves Culture Champion",
      "Nominator Status",
      "Nominator Name",
      "Nominator Email",
      "Nominator Department",
    ];

    const escapeCsv = (val: string | undefined | null) => {
      if (!val) return '""';
      const clean = String(val).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const rows = nominations.map((item) => [
      escapeCsv(item.id),
      escapeCsv(new Date(item.createdAt).toLocaleString()),
      escapeCsv(item.nomineeName),
      escapeCsv(item.nomineeDepartment || "N/A"),
      escapeCsv(item.nomineeName),
      escapeCsv(item.goodExample),
      escapeCsv(item.integrity),
      escapeCsv(item.consistency),
      escapeCsv(item.workEthic),
      escapeCsv(item.pressureHandling),
      escapeCsv(item.ownershipAccountability),
      escapeCsv(item.helpingOthers),
      escapeCsv(item.respectConsideration),
      escapeCsv(item.initiative),
      escapeCsv(item.leadershipMoment),
      escapeCsv(item.workplaceImpact),
      escapeCsv(item.whyChampion),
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
