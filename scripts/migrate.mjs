import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;
const connectionString =
  process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

if (!connectionString) {
  throw new Error("DATABASE_URL, POSTGRES_URL_NON_POOLING, or POSTGRES_URL must be set before running migrations.");
}

let resolvedConnectionString = connectionString;
let ssl;

if (process.env.DATABASE_SSL_CA) {
  const url = new URL(connectionString);
  url.searchParams.delete("sslmode");
  resolvedConnectionString = url.toString();
  ssl = {
    ca: process.env.DATABASE_SSL_CA.replace(/\\n/g, "\n"),
    rejectUnauthorized: true,
  };
} else if (process.env.DATABASE_SSL === "true") {
  ssl = { rejectUnauthorized: true };
}

const pool = new Pool({ connectionString: resolvedConnectionString, ssl });
const filename = path.join(root, "db/migrations/001_awards.sql");

try {
  await pool.query(await readFile(filename, "utf8"));
  const categories = [
    ["best-dressed-male", "Best Dressed Male of the Year", "Male colleague who consistently wears great outfits and stands out for overall appearance."],
    ["best-dressed-female", "Best Dressed Female of the Year", "Female colleague whose outfits consistently stand out for style, presentation, and appearance."],
    ["fashionable-male", "Most Fashionable Male of the Year", "Male colleague with a distinctive fashion sense who expresses strong personal style across looks."],
    ["fashionable-female", "Most Fashionable Female of the Year", "Female colleague with a distinctive fashion sense who expresses strong personal style across looks."],
    ["most-social", "Most Social Person of the Year", "Easily connects with others, sparks conversations, and keeps the office lively and friendly."],
    ["friendship-clique", "Best Friendship Clique", "A group of colleagues known for their close bond and shared moments."],
    ["most-punctual", "Most Punctual Person of the Year", "Consistently shows up on time for office activities, meetings, and agreed gatherings."],
    ["most-reserved", "Most Reserved Person of the Year", "Naturally quiet, calm, or private in group settings; celebrating their understated presence respectfully."],
    ["eloquent", "Mr./Mrs./Miss Eloquent", "Expresses ideas clearly, chooses words thoughtfully, and communicates with ease and confidence."],
    ["rising-star", "Rising Star of the Year", "Newer hires who make a noticeable, positive impression and stand out company-wide."],
    ["office-celebrity", "Office Celebrity", "Unmissable presence; widely known around the office and consistently spoken of positively."],
    ["social-media-personality", "Social Media Personality of the Year", "Engaging, entertaining, or memorable online presence (respecting personal privacy and comfort). Familiar online presence for the office"],
    ["catchphrase", "Best Catchphrase of the Year", "Colleague whose signature saying or repeated expression is fondly known across the office."],
    ["foodie", "Foodie of the Year", "Loves food, knows the best places to eat, and is always ready to explore new food spots."],
  ];

  for (const [index, [key, title, description]] of categories.entries()) {
    await pool.query(
      `INSERT INTO ballot_categories(category_key, title, description, sort_order)
       VALUES ($1, $2, $3, $4) ON CONFLICT(category_key) DO NOTHING`,
      [key, title, description, index + 1],
    );
  }

  let existingNominations = [];
  try {
    existingNominations = JSON.parse(await readFile(path.join(root, "data/nominations.json"), "utf8"));
    if (!Array.isArray(existingNominations)) {
      throw new Error("data/nominations.json must contain a JSON array.");
    }
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }

  for (const nomination of existingNominations) {
    if (!nomination || typeof nomination.id !== "string" || typeof nomination.nomineeName !== "string") {
      throw new Error("Every legacy nomination must have an ID and nominee name before import.");
    }
    const legacyResponses = Object.fromEntries([
      "goodExample", "integrity", "consistency", "workEthic", "pressureHandling",
      "ownershipAccountability", "helpingOthers", "respectConsideration", "initiative",
      "leadershipMoment", "workplaceImpact", "whyChampion",
    ].map((key) => [key, typeof nomination[key] === "string" ? nomination[key] : ""]));
    await pool.query(
      `INSERT INTO nominations(
         source_id, award_track, award_category, nominee_name, nominee_department,
         nomination_reason, friendship_clique_members, selected_legacy_pillars,
         nominator_role, nominator_name, nominator_email, nominator_department,
         is_anonymous, legacy_responses, created_at
       ) VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8::jsonb,
         $9, $10, $11, $12, $13, $14::jsonb, $15
       ) ON CONFLICT(source_id) DO NOTHING`,
      [
        nomination.id,
        nomination.awardTrack === "community" ? "community" : "legacy",
        nomination.awardCategory || "LEGACY Culture Champion",
        nomination.nomineeName,
        nomination.nomineeDepartment || "",
        nomination.nominationReason || nomination.whyChampion || nomination.goodExample || "",
        nomination.friendshipCliqueMembers || "",
        JSON.stringify(Array.isArray(nomination.selectedLegacyPillars) ? nomination.selectedLegacyPillars : []),
        nomination.nominatorRole || "staff",
        nomination.nominatorName || "",
        nomination.nominatorEmail || "",
        nomination.nominatorDepartment || "",
        nomination.isAnonymous === true,
        JSON.stringify(legacyResponses),
        nomination.createdAt || new Date().toISOString(),
      ],
    );
  }

  await pool.query(await readFile(path.join(root, "db/migrations/002_remove_demo_nominations.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/003_remove_staff_email_otp.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/004_legacy_department_duplicates.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/005_remove_admin_passwords.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/006_remove_ultimate_team_player.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/007_vote_email_proofs.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/008_closing_dates.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/009_nominee_emails.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/009_seed_legacy_managers.sql"), "utf8"));
  await pool.query(await readFile(path.join(root, "db/migrations/010_add_legacy_manager_esosa.sql"), "utf8"));
  console.log("Database migrations and award categories are ready.");
} finally {
  await pool.end();
}
