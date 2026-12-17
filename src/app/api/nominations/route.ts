import { NextResponse } from "next/server";
import type { PoolClient } from "pg";
import { requireAdmin } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rateLimit";
import { COMMUNITY_AWARD_CATEGORIES, LEGACY_DEPARTMENTS } from "@/lib/types";
import { isCompanyEmail, readCompanyEmail } from "@/lib/security";
import { hasSentNominations, isDuplicateError, nominationsAlreadySaved, nominationSourceId, readSubmissionId } from "@/lib/submissionReceipt";

type CommunityNominationInput = {
  awardCategory: (typeof COMMUNITY_AWARD_CATEGORIES)[number];
  nomineeName: string;
  nomineeDepartment: string;
  nominationReason: string;
  friendshipCliqueMembers: string;
};
type FriendshipCliqueMemberInput = {
  name: string;
  department: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The answer for an address that already has a set on this track, or null when this is its first. */
async function answerIfAlreadySent(
  client: PoolClient, track: "community" | "legacy", voterEmail: string, submissionId: string | null, submittedCount: number,
): Promise<NextResponse | null> {
  if (!(await hasSentNominations(client, track, voterEmail))) return null;
  if (await nominationsAlreadySaved(client, submissionId, voterEmail)) {
    return NextResponse.json({ success: true, alreadySaved: true, submittedCount });
  }
  const set = track === "community" ? "community nominations" : "LEGACY nominations";
  return NextResponse.json(
    { success: false, error: `${voterEmail} has already sent its ${set}. Each email can send one set. If that wasn't you, or something needs correcting, tell the Culture Team.` },
    { status: 409 },
  );
}

async function postCommunityNominations(body: Record<string, unknown>) {
  const voterEmail = readCompanyEmail(body.voterEmail);
  const nominatorName = typeof body.nominatorName === "string" ? body.nominatorName.trim() : "";
  const nominatorDepartment = typeof body.nominatorDepartment === "string" ? body.nominatorDepartment.trim() : "";
  const rawNominations = body.nominations;
  const submissionId = readSubmissionId(body.submissionId);

  if (!voterEmail) {
    return NextResponse.json({ success: false, error: "Enter a valid @r4cglobal.org email address." }, { status: 400 });
  }
  if (!nominatorName || nominatorName.length > 160 || nominatorDepartment.length > 160) {
    return NextResponse.json({ success: false, error: "Enter your full name and a valid department." }, { status: 400 });
  }
  if (body.acceptedRules !== true || body.confirmedNoSelfNominations !== true) {
    return NextResponse.json({ success: false, error: "Confirm the nomination rules and that none of these are self-nominations." }, { status: 400 });
  }
  if (body.isAnonymous === true || body.selfNomination === true) {
    return NextResponse.json({ success: false, error: "Anonymous and self-nominations are not accepted." }, { status: 400 });
  }
  if (!Array.isArray(rawNominations) || rawNominations.length !== COMMUNITY_AWARD_CATEGORIES.length) {
    return NextResponse.json({ success: false, error: "Complete one nomination in every community category before submitting." }, { status: 400 });
  }

  const seenCategories = new Set<string>();
  const nominations: CommunityNominationInput[] = [];
  for (const rawNomination of rawNominations) {
    if (!isRecord(rawNomination)) {
      return NextResponse.json({ success: false, error: "Each community nomination must be a valid object." }, { status: 400 });
    }

    const awardCategory = COMMUNITY_AWARD_CATEGORIES.find((category) => category === rawNomination.awardCategory);
    const nomineeName = typeof rawNomination.nomineeName === "string" ? rawNomination.nomineeName.trim() : "";
    const nomineeDepartment = typeof rawNomination.nomineeDepartment === "string" ? rawNomination.nomineeDepartment.trim() : "";
    const nominationReason = typeof rawNomination.nominationReason === "string" ? rawNomination.nominationReason.trim() : "";

    if (!awardCategory || seenCategories.has(awardCategory)) {
      return NextResponse.json({ success: false, error: "Include each community category exactly once." }, { status: 400 });
    }
    if (nomineeDepartment.length > 160) {
      return NextResponse.json({ success: false, error: `The department is too long for ${awardCategory}.` }, { status: 400 });
    }
    if (awardCategory === "Best Catchphrase of the Year" && !nomineeDepartment) {
      return NextResponse.json({ success: false, error: "Enter the catchphrase speaker's department." }, { status: 400 });
    }
    if (!nominationReason || nominationReason.length > 5000) {
      return NextResponse.json({ success: false, error: `Enter a valid nomination reason for ${awardCategory}.` }, { status: 400 });
    }

    let resolvedNomineeName = nomineeName;
    let resolvedNomineeDepartment = nomineeDepartment;
    let friendshipCliqueMembers = "";
    if (awardCategory === "Best Friendship Clique") {
      if (!Array.isArray(rawNomination.friendshipCliqueMembers) || rawNomination.friendshipCliqueMembers.length < 2) {
        return NextResponse.json({ success: false, error: "Add at least two clique members with their names and departments." }, { status: 400 });
      }

      const members: FriendshipCliqueMemberInput[] = [];
      const memberNames = new Set<string>();
      for (const rawMember of rawNomination.friendshipCliqueMembers) {
        if (!isRecord(rawMember)) {
          return NextResponse.json({ success: false, error: "Each clique member must include a name and department." }, { status: 400 });
        }
        const name = typeof rawMember.name === "string" ? rawMember.name.trim() : "";
        const department = typeof rawMember.department === "string" ? rawMember.department.trim() : "";
        if (!name || name.length > 200 || !department || department.length > 160) {
          return NextResponse.json({ success: false, error: "Enter a valid full name and department for every clique member." }, { status: 400 });
        }
        const normalizedName = name.replace(/\s+/g, " ").toLowerCase();
        if (memberNames.has(normalizedName)) {
          return NextResponse.json({ success: false, error: "Each clique member must be a different person." }, { status: 400 });
        }
        memberNames.add(normalizedName);
        members.push({ name, department });
      }
      resolvedNomineeName = members.map((member) => member.name).join(", ");
      resolvedNomineeDepartment = members.map((member) => member.department).join(", ");
      friendshipCliqueMembers = members.map((member) => `${member.name} — ${member.department}`).join("\n");
    } else if (!nomineeName || nomineeName.length > 200) {
      return NextResponse.json({ success: false, error: `Enter a valid nominee name for ${awardCategory}.` }, { status: 400 });
    }

    seenCategories.add(awardCategory);
    nominations.push({
      awardCategory,
      nomineeName: resolvedNomineeName,
      nomineeDepartment: resolvedNomineeDepartment,
      nominationReason,
      friendshipCliqueMembers,
    });
  }

  if (seenCategories.size !== COMMUNITY_AWARD_CATEGORIES.length) {
    return NextResponse.json({ success: false, error: "Include every community award category before submitting." }, { status: 400 });
  }

  const client = await getPool().connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;
    const earlier = await answerIfAlreadySent(client, "community", voterEmail, submissionId, nominations.length);
    if (earlier) {
      await client.query("ROLLBACK");
      return earlier;
    }
    for (const [index, nomination] of nominations.entries()) {
      await client.query(
        `INSERT INTO nominations(
           award_track, award_category, nominee_name, nominee_department,
           nomination_reason, friendship_clique_members, selected_legacy_pillars,
           nominator_role, nominator_name, nominator_email, nominator_department,
           is_anonymous, voter_email, legacy_responses, source_id
         ) VALUES ('community', $1, $2, $3, $4, $5, '[]'::jsonb, 'staff', $6, $7, $8, FALSE, $7, '{}'::jsonb, $9)`,
        [
          nomination.awardCategory,
          nomination.nomineeName,
          nomination.nomineeDepartment,
          nomination.nominationReason,
          nomination.friendshipCliqueMembers,
          nominatorName,
          voterEmail,
          nominatorDepartment,
          nominationSourceId(submissionId, index),
        ],
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({ success: true, submittedCount: nominations.length }, { status: 201 });
  } catch (error) {
    if (transactionStarted) await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function postLegacyNominations(body: Record<string, unknown>) {
  const voterEmail = readCompanyEmail(body.voterEmail);
  const rawNominations = body.nominations;
  const submissionId = readSubmissionId(body.submissionId);

  if (!voterEmail) {
    return NextResponse.json({ success: false, error: "Enter a valid @r4cglobal.org email address." }, { status: 400 });
  }
  if (body.acceptedRules !== true) {
    return NextResponse.json({ success: false, error: "Confirm the respectful nomination rules before submitting." }, { status: 400 });
  }
  if (body.awardCategory !== "LEGACY Culture Champion") {
    return NextResponse.json({ success: false, error: "Choose the LEGACY Culture Champion award category." }, { status: 400 });
  }
  if (!Array.isArray(rawNominations) || rawNominations.length < 2) {
    return NextResponse.json({ success: false, error: "Submit at least two LEGACY nominees." }, { status: 400 });
  }

  const seenNominees = new Set<string>();
  const nominations: Array<{ nomineeName: string; nomineeDepartment: (typeof LEGACY_DEPARTMENTS)[number]; response: string }> = [];
  for (const rawNomination of rawNominations) {
    if (!isRecord(rawNomination)) {
      return NextResponse.json({ success: false, error: "Each LEGACY nominee must be a valid entry." }, { status: 400 });
    }

    const nomineeName = typeof rawNomination.nomineeName === "string" ? rawNomination.nomineeName.trim() : "";
    const rawNomineeDepartment = typeof rawNomination.nomineeDepartment === "string"
      ? rawNomination.nomineeDepartment.trim()
      : "";
    const nomineeDepartment = LEGACY_DEPARTMENTS.find((department) => department === rawNomineeDepartment);
    const response = typeof rawNomination.response === "string" ? rawNomination.response.trim() : "";
    if (
      !nomineeName ||
      nomineeName.length > 200 ||
      !nomineeDepartment ||
      !response ||
      response.length > 5000
    ) {
      return NextResponse.json({ success: false, error: "Each nominee needs a valid full name, department, and detailed response." }, { status: 400 });
    }
    const normalizedNominee = `${nomineeName.replace(/\s+/g, " ").toLowerCase()}:${nomineeDepartment}`;
    if (seenNominees.has(normalizedNominee)) {
      return NextResponse.json({ success: false, error: "Each nominee can be submitted only once per department." }, { status: 400 });
    }
    seenNominees.add(normalizedNominee);
    nominations.push({ nomineeName, nomineeDepartment, response });
  }

  const pool = getPool();
  const rosterResult = await pool.query(
    "SELECT display_name, department, role FROM staff_roster WHERE email = $1 AND active = TRUE",
    [voterEmail],
  );
  const rosterEntry = rosterResult.rows[0];
  if (!rosterEntry || rosterEntry.role !== "manager") {
    return NextResponse.json({ success: false, error: "You are not listed as an active manager or management member with manager access, so you cannot submit LEGACY nominations." }, { status: 403 });
  }
  if (nominations.some(({ nomineeName }) =>
    nomineeName.trim().replace(/\s+/g, " ").toLowerCase() ===
    String(rosterEntry.display_name).trim().replace(/\s+/g, " ").toLowerCase(),
  )) {
    return NextResponse.json({ success: false, error: "Managers cannot nominate themselves." }, { status: 400 });
  }

  const client = await pool.connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;
    const earlier = await answerIfAlreadySent(client, "legacy", voterEmail, submissionId, nominations.length);
    if (earlier) {
      await client.query("ROLLBACK");
      return earlier;
    }
    for (const [index, nomination] of nominations.entries()) {
      await client.query(
        `INSERT INTO nominations(
           award_track, award_category, nominee_name, nominee_department,
           nomination_reason, friendship_clique_members, selected_legacy_pillars,
           nominator_role, nominator_name, nominator_email, nominator_department,
           is_anonymous, voter_email, legacy_responses, source_id
         ) VALUES ('legacy', 'LEGACY Culture Champion', $1, $2, $3, '', '[]'::jsonb, $4, $5, $6, $7, FALSE, $6, $8::jsonb, $9)`,
        [
          nomination.nomineeName,
          nomination.nomineeDepartment,
          nomination.response,
          rosterEntry.role,
          rosterEntry.display_name,
          voterEmail,
          rosterEntry.department || "",
          JSON.stringify({ guidingQuestionResponse: nomination.response }),
          nominationSourceId(submissionId, index),
        ],
      );
    }
    await client.query("COMMIT");
    return NextResponse.json({ success: true, submittedCount: nominations.length }, { status: 201 });
  } catch (error) {
    if (transactionStarted) await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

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
  const limited = enforceRateLimit("nomination", request);
  if (limited) return limited;

  try {
    const body = await request.json();
    if (!isRecord(body)) {
      return NextResponse.json({ success: false, error: "A valid nomination request is required." }, { status: 400 });
    }
    if (body.awardTrack === "legacy") {
      if (!Array.isArray(body.nominations)) {
        return NextResponse.json({ success: false, error: "Submit at least two LEGACY nominees together." }, { status: 400 });
      }
      return await postLegacyNominations(body);
    }
    if (Array.isArray(body.nominations)) {
      if (body.awardTrack !== undefined && body.awardTrack !== "community") {
        return NextResponse.json({ success: false, error: "Choose a valid award track." }, { status: 400 });
      }
      return await postCommunityNominations(body);
    }
    if (body.awardTrack === "community") {
      return NextResponse.json({ success: false, error: "Submit all community categories together at the final step." }, { status: 400 });
    }
    if (body.awardTrack !== "community") {
      return NextResponse.json({ success: false, error: "Choose a valid award track." }, { status: 400 });
    }
    const category = typeof body.awardCategory === "string" ? body.awardCategory.trim() : "";
    const nomineeName = typeof body.nomineeName === "string" ? body.nomineeName.trim() : "";
    const reason = typeof body.nominationReason === "string" ? body.nominationReason.trim() : "";
    const voterEmail = typeof body.voterEmail === "string" ? body.voterEmail.trim().toLowerCase() : "";

    if (!isCompanyEmail(voterEmail)) {
      return NextResponse.json({ success: false, error: "Enter a valid @r4cglobal.org email address." }, { status: 400 });
    }
    if (body.isAnonymous === true) {
      return NextResponse.json({ success: false, error: "Anonymous nominations are no longer accepted." }, { status: 400 });
    }
    if (!nomineeName || !reason) {
      return NextResponse.json({ success: false, error: "Nominee name and a nomination reason are required." }, { status: 400 });
    }
    if (nomineeName.length > 200 || reason.length > 5000) {
      return NextResponse.json({ success: false, error: "The nominee name or nomination reason exceeds the allowed length." }, { status: 400 });
    }
    if (typeof body.nominatorName !== "string" || !body.nominatorName.trim() || body.nominatorName.trim().length > 160) {
      return NextResponse.json({ success: false, error: "Enter your full name." }, { status: 400 });
    }
    if (body.selfNomination === true) {
      return NextResponse.json({ success: false, error: "Self-nominations are not allowed." }, { status: 400 });
    }
    if (body.acceptedRules !== true) {
      return NextResponse.json({ success: false, error: "Confirm the respectful nomination rules before submitting." }, { status: 400 });
    }
    if (!COMMUNITY_AWARD_CATEGORIES.includes(category as (typeof COMMUNITY_AWARD_CATEGORIES)[number])) {
      return NextResponse.json({ success: false, error: "Choose a valid community award category." }, { status: 400 });
    }
    if (
      category === "Best Catchphrase of the Year" &&
      (typeof body.nomineeDepartment !== "string" || !body.nomineeDepartment.trim())
    ) {
      return NextResponse.json({ success: false, error: "Enter the catchphrase speaker's department." }, { status: 400 });
    }
    if (category === "Best Friendship Clique" && !(typeof body.friendshipCliqueMembers === "string" && body.friendshipCliqueMembers.trim())) {
      return NextResponse.json({ success: false, error: "Friendship Clique nominations require each member's name and department." }, { status: 400 });
    }

    const { rows } = await getPool().query(
      `INSERT INTO nominations(
         award_track, award_category, nominee_name, nominee_department,
         nomination_reason, friendship_clique_members, selected_legacy_pillars,
         nominator_role, nominator_name, nominator_email, nominator_department,
         is_anonymous, voter_email, legacy_responses
       ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, $13, $14::jsonb)
       RETURNING id, created_at AS "createdAt"`,
      [
        "community",
        category,
        nomineeName,
        typeof body.nomineeDepartment === "string" ? body.nomineeDepartment.trim() : "",
        reason,
        typeof body.friendshipCliqueMembers === "string" ? body.friendshipCliqueMembers.trim() : "",
        "[]",
        "staff",
        body.nominatorName.trim(),
        voterEmail,
        typeof body.nominatorDepartment === "string" ? body.nominatorDepartment.trim() : "",
        false,
        voterEmail,
        JSON.stringify({}),
      ],
    );

    return NextResponse.json({
      success: true,
      nomination: { id: rows[0].id, createdAt: rows[0].createdAt },
    }, { status: 201 });
  } catch (error) {
    if (isDuplicateError(error)) {
      return NextResponse.json({ success: false, error: "You have already submitted this nominee for this award and department." }, { status: 409 });
    }
    console.error("POST nomination error:", error);
    return NextResponse.json({
      success: false,
      error: "The nomination service could not save your entries. This is not because nominations are closed. Please try again later or contact the Culture Team.",
    }, { status: 503 });
  }
}
