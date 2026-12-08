import fs from "fs";
import path from "path";
import { NominationSubmission } from "./types";

const DATA_FILE = path.join(process.cwd(), "data", "nominations.json");

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]\n", "utf-8");
  }
}

export function getAllNominations(): NominationSubmission[] {
  try {
    ensureDataFile();
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data) as NominationSubmission[];
  } catch (error) {
    console.error("Error reading nominations data:", error);
    return [];
  }
}

export function saveNomination(submission: Omit<NominationSubmission, "id" | "createdAt">): NominationSubmission {
  ensureDataFile();
  const current = getAllNominations();
  const newSubmission: NominationSubmission = {
    ...submission,
    id: `nom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
  };

  current.unshift(newSubmission);
  fs.writeFileSync(DATA_FILE, JSON.stringify(current, null, 2), "utf-8");
  return newSubmission;
}

export function getNominationStats() {
  const all = getAllNominations();
  const nomineeTally: Record<string, { count: number; departments: Set<string>; nominations: NominationSubmission[] }> = {};

  all.forEach((n) => {
    const key = n.nomineeName.trim().toLowerCase();
    const displayName = n.nomineeName.trim();
    if (!nomineeTally[key]) {
      nomineeTally[key] = {
        count: 0,
        departments: new Set(),
        nominations: [],
      };
    }
    nomineeTally[key].count += 1;
    if (n.nomineeDepartment) {
      nomineeTally[key].departments.add(n.nomineeDepartment);
    }
    nomineeTally[key].nominations.push(n);
  });

  const sortedLeaderboard = Object.entries(nomineeTally)
    .map(([key, data]) => {
      // Find original casing
      const name = data.nominations[0]?.nomineeName || key;
      return {
        name,
        count: data.count,
        departments: Array.from(data.departments),
        nominations: data.nominations,
      };
    })
    .sort((a, b) => b.count - a.count);

  return {
    totalSubmissions: all.length,
    uniqueNominees: sortedLeaderboard.length,
    leaderboard: sortedLeaderboard,
    legacySubmissions: all.filter((item) => item.awardTrack === "legacy" || !item.awardTrack).length,
    communitySubmissions: all.filter((item) => item.awardTrack === "community").length,
  };
}
