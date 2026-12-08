import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { COMMUNITY_AWARD_CATEGORIES, LEGACY_PILLARS } from "@/lib/types";
import { isCompanyEmail } from "@/lib/security";
import { getVerifiedStaffEmail } from "@/lib/staffAuth";

function mapNomination(row: Record<string, unknown>) {
  const legacyResponses = (row.legacyResponses || {}) as Record<string, unknown>;
  return {
    ...legacyResponses,
    id: row.id,
    createdAt: row.createdAt,
    awardTrack: row.awardTrack,
    awardCategory: row.awardCategory,
    nomineeName: row.nomineeName,
    nomineeDepartment: row.nomineeDepartment,
    nominationReason: row.nominationReason,
    friendshipCliqueMembers: row.friendshipCliqueMembers,
    selectedLegacyPillars: row.selectedLegacyPillars,
    nominatorRole: row.nominatorRole,
    nominatorName: row.isAnonymous ? "" : row.nominatorName,
    nominatorEmail: row.isAnonymous ? "" : row.nominatorEmail,
    nominatorDepartment: row.isAnonymous ? "" : row.nominatorDepartment,
    isAnonymous: row.isAnonymous,
  };
}

export async function GET() {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ success: false, error: "Admin access required." }, { status: 401 });
    }

    const { rows } = await getPool().query(
      `SELECT id, created_at AS "createdAt", award_track AS "awardTrack",
              award_category AS "awardCategory", nominee_name AS "nomineeName",
              nominee_department AS "nomineeDepartment", nomination_reason AS "nominationReason",
              friendship_clique_members AS "friendshipCliqueMembers",
              selected_legacy_pillars AS "selectedLegacyPillars",
              nominator_role AS "nominatorRole", nominator_name AS "nominatorName",
              nominator_email AS "nominatorEmail", nominator_department AS "nominatorDepartment",
              is_anonymous AS "isAnonymous", legacy_responses AS "legacyResponses"
         FROM nominations ORDER BY created_at DESC`,
    );
    const nominations = rows.map(mapNomination);
    const uniqueNominees = new Set(nominations.map((item) =>
      `${item.awardTrack}:${item.awardCategory}:${String(item.nomineeName).trim().toLowerCase()}`,
    ));

    return NextResponse.json({
      success: true,
      nominations,
      stats: {
        totalSubmissions: nominations.length,
        uniqueNominees: uniqueNominees.size,
        legacySubmissions: nominations.filter((item) => item.awardTrack === "legacy").length,
        communitySubmissions: nominations.filter((item) => item.awardTrack === "community").length,
      },
    });
  } catch (error) {
    console.error("GET nominations error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch nominations." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const track = body.awardTrack;
    const category = typeof body.awardCategory === "string" ? body.awardCategory.trim() : "";
    const nomineeName = typeof body.nomineeName === "string" ? body.nomineeName.trim() : "";
    const reason = typeof body.nominationReason === "string"
      ? body.nominationReason.trim()
      : track === "legacy" && typeof body.whyChampion === "string" ? body.whyChampion.trim() : "";
    const voterEmail = typeof body.voterEmail === "string" ? body.voterEmail.trim().toLowerCase() : "";
    const anonymous = body.isAnonymous === true;

    if (!isCompanyEmail(voterEmail)) {
      return NextResponse.json({ success: false, error: "Enter a valid @r4cglobal.org email address." }, { status: 400 });
    }
    if ((await getVerifiedStaffEmail("nominations")) !== voterEmail) {
      return NextResponse.json({ success: false, error: "Verify your company email before submitting a nomination." }, { status: 401 });
    }
    if (!nomineeName || !reason) {
      return NextResponse.json({ success: false, error: "Nominee name and a nomination reason are required." }, { status: 400 });
    }
    if (nomineeName.length > 200 || reason.length > 5000) {
      return NextResponse.json({ success: false, error: "The nominee name or nomination reason exceeds the allowed length." }, { status: 400 });
    }
    if (!anonymous && (typeof body.nominatorName !== "string" || !body.nominatorName.trim() || body.nominatorName.trim().length > 160)) {
      return NextResponse.json({ success: false, error: "Enter your name or choose anonymous submission." }, { status: 400 });
    }
    if (body.selfNomination === true) {
      return NextResponse.json({ success: false, error: "Self-nominations are not allowed." }, { status: 400 });
    }
    if (body.acceptedRules !== true) {
      return NextResponse.json({ success: false, error: "Confirm the respectful nomination rules before submitting." }, { status: 400 });
    }
    if (track !== "legacy" && track !== "community") {
      return NextResponse.json({ success: false, error: "Choose a valid award track." }, { status: 400 });
    }
    if (track === "legacy" && [
      "goodExample", "integrity", "consistency", "workEthic", "pressureHandling",
      "ownershipAccountability", "helpingOthers", "respectConsideration", "initiative",
      "leadershipMoment", "workplaceImpact", "whyChampion",
    ].some((key) => typeof body[key] !== "string" || !body[key].trim())) {
      return NextResponse.json({ success: false, error: "Complete each LEGACY Champion evaluation response." }, { status: 400 });
    }
    if (track === "community" && !COMMUNITY_AWARD_CATEGORIES.includes(category as (typeof COMMUNITY_AWARD_CATEGORIES)[number])) {
      return NextResponse.json({ success: false, error: "Choose a valid community award category." }, { status: 400 });
    }
    const rosterResult = track === "legacy"
      ? await getPool().query("SELECT display_name, department, role FROM staff_roster WHERE email = $1 AND active = TRUE", [voterEmail])
      : { rows: [] };
    const rosterEntry = rosterResult.rows[0];
    if (track === "legacy" && (!rosterEntry || rosterEntry.role !== "manager" || category !== "LEGACY Culture Champion")) {
      return NextResponse.json({ success: false, error: "Only an eligible department manager can submit a LEGACY nomination." }, { status: 403 });
    }
    if (track === "community" && category === "Best Friendship Clique" && !(typeof body.friendshipCliqueMembers === "string" && body.friendshipCliqueMembers.trim())) {
      return NextResponse.json({ success: false, error: "Friendship Clique nominations require the group name and all members." }, { status: 400 });
    }

    const pillars = Array.isArray(body.selectedLegacyPillars)
      ? body.selectedLegacyPillars.filter((pillar: unknown): pillar is string =>
          typeof pillar === "string" && LEGACY_PILLARS.includes(pillar as (typeof LEGACY_PILLARS)[number]),
        )
      : [];
    if (track === "legacy" && (pillars.length === 0 || pillars.length !== body.selectedLegacyPillars.length)) {
      return NextResponse.json({ success: false, error: "Choose one or more valid LEGACY pillars." }, { status: 400 });
    }

    const legacyResponses = {
      goodExample: typeof body.goodExample === "string" ? body.goodExample : "",
      integrity: typeof body.integrity === "string" ? body.integrity : "",
      consistency: typeof body.consistency === "string" ? body.consistency : "",
      workEthic: typeof body.workEthic === "string" ? body.workEthic : "",
      pressureHandling: typeof body.pressureHandling === "string" ? body.pressureHandling : "",
      ownershipAccountability: typeof body.ownershipAccountability === "string" ? body.ownershipAccountability : "",
      helpingOthers: typeof body.helpingOthers === "string" ? body.helpingOthers : "",
      respectConsideration: typeof body.respectConsideration === "string" ? body.respectConsideration : "",
      initiative: typeof body.initiative === "string" ? body.initiative : "",
      leadershipMoment: typeof body.leadershipMoment === "string" ? body.leadershipMoment : "",
      workplaceImpact: typeof body.workplaceImpact === "string" ? body.workplaceImpact : "",
      whyChampion: typeof body.whyChampion === "string" ? body.whyChampion : "",
    };

    const submitterInfo = rosterEntry || { display_name: "", department: "" };
    const { rows } = await getPool().query(
      `INSERT INTO nominations(
         award_track, award_category, nominee_name, nominee_department,
         nomination_reason, friendship_clique_members, selected_legacy_pillars,
         nominator_role, nominator_name, nominator_email, nominator_department,
         is_anonymous, voter_email, legacy_responses
       ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, $13, $14::jsonb)
       RETURNING id, created_at AS "createdAt"`,
      [
        track,
        category,
        nomineeName,
        typeof body.nomineeDepartment === "string" ? body.nomineeDepartment.trim() : "",
        reason,
        typeof body.friendshipCliqueMembers === "string" ? body.friendshipCliqueMembers.trim() : "",
        JSON.stringify(pillars),
        rosterEntry?.role || "staff",
        anonymous ? "" : (typeof body.nominatorName === "string" ? body.nominatorName.trim() : submitterInfo.display_name),
        anonymous ? "" : voterEmail,
        anonymous ? "" : (typeof body.nominatorDepartment === "string" ? body.nominatorDepartment.trim() : submitterInfo.department),
        anonymous,
        voterEmail,
        JSON.stringify(legacyResponses),
      ],
    );

    return NextResponse.json({
      success: true,
      nomination: { id: rows[0].id, createdAt: rows[0].createdAt },
    }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      return NextResponse.json({ success: false, error: "You have already nominated this person for this category." }, { status: 409 });
    }
    console.error("POST nomination error:", error);
    return NextResponse.json({ success: false, error: "Failed to submit nomination." }, { status: 500 });
  }
}
