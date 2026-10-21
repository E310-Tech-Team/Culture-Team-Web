import fs from "fs";
import path from "path";
import { NominationSubmission } from "./types";

const DATA_FILE = path.join(process.cwd(), "data", "nominations.json");

const SEED_DATA: NominationSubmission[] = [
  {
    id: "nom-001",
    createdAt: "2026-10-18T10:14:00.000Z",
    nomineeName: "Amina Yusuf",
    nomineeDepartment: "Operations & Logistics",
    goodExample: "Amina consistently demonstrates punctuality, calm communication, and an infectious positivity that sets the tone for the entire morning shift.",
    integrity: "When there was an accounting discrepancy last week in supplier invoices, Amina proactively flagged it even though it added 2 hours to her workload.",
    consistency: "She has delivered every single weekly report on or before Thursday 4 PM without fail for the past four months.",
    workEthic: "She never leaves a task half-done. Her attention to detail and standard of excellence are remarkable.",
    pressureHandling: "During our supplier audit last Tuesday, she remained completely composed and systematically addressed every auditor question with calm poise.",
    ownershipAccountability: "When a delivery arrived damaged, she took immediate responsibility to arrange replacements and personally updated the client within 30 minutes.",
    helpingOthers: "She organized an informal lunch-and-learn for three junior team members on using our new inventory tracker.",
    respectConsideration: "She actively listens to every team member during standups, never interrupts, and ensures quiet colleagues have their ideas heard.",
    initiative: "She developed an automated spreadsheet checklist that reduced our packaging error rate by 40%.",
    leadershipMoment: "Stepping up during the system outage two weeks ago to coordinate manual order fulfillment with total clarity.",
    workplaceImpact: "Everyone would communicate with clarity, take pride in small details, and collaborate without ego.",
    whyChampion: "Amina exemplifies what it means to lead by action rather than title. She embodies every value our Culture Team stands for.",
    isAnonymous: false,
    nominatorName: "David O.",
    nominatorDepartment: "Client Relations",
  },
  {
    id: "nom-002",
    createdAt: "2026-10-19T14:30:00.000Z",
    nomineeName: "Chidi Eze",
    nomineeDepartment: "Creative Media & Tech",
    goodExample: "Chidi is always the first to offer assistance when another department is facing a tight deadline, with total humility.",
    integrity: "Always transparent about timelines. If something cannot be done without compromising quality, he communicates early and honestly.",
    consistency: "Maintains a high standard of visual and audio quality across every project, regardless of how small the deliverable is.",
    workEthic: "Shows deep dedication to continuous learning and upgrading our technical setups after hours.",
    pressureHandling: "Handled a last-minute live broadcast issue calmly without projecting stress onto the crew.",
    ownershipAccountability: "Takes full ownership of technical equipment and ensures our gear is meticulously maintained and secured.",
    helpingOthers: "Spent three evenings training interns on color grading and camera operations.",
    respectConsideration: "Speaks with warmth and respect to everyone from security staff to executive directors.",
    initiative: "Initiated a central cloud backup system for all media files to prevent data loss.",
    leadershipMoment: "He noticed our broadcast audio levels were drifting during a major client session and silently fixed the master routing on the fly.",
    workplaceImpact: "Trust and technical excellence would be second nature to all departments.",
    whyChampion: "Chidi is a true servant leader. He doesn't seek the spotlight, but everyone works better when he is on the team.",
    isAnonymous: true,
  },
  {
    id: "nom-003",
    createdAt: "2026-10-20T09:45:00.000Z",
    nomineeName: "Amina Yusuf",
    nomineeDepartment: "Operations & Logistics",
    goodExample: "Always respectful, exceptionally structured, and brings solutions whenever highlighting a problem.",
    integrity: "Refuses to cut corners, even under intense client pressure.",
    consistency: "Consistently warm, focused, and dependable.",
    workEthic: "Hardest working colleague in operations. Always follows through on commitments.",
    pressureHandling: "Remains patient and de-escalates tense moments with a reassuring presence.",
    ownershipAccountability: "Owns mistakes gracefully and immediately focuses on corrective actions.",
    helpingOthers: "Helped me onboard and made me feel welcome and supported from day one.",
    respectConsideration: "Treats everyone with equal dignity and empathy.",
    initiative: "Created a shared resource guide for our logistics partners.",
    leadershipMoment: "Organizing our warehouse inventory reorganizing weekend with such contagious enthusiasm that 12 volunteers showed up.",
    workplaceImpact: "A stress-free, deeply supportive, high-accountability workplace.",
    whyChampion: "She is the heartbeat of our office culture. She truly leads by example every single day.",
    isAnonymous: false,
    nominatorName: "Blessing A.",
    nominatorDepartment: "Operations",
  }
];

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_DATA, null, 2), "utf-8");
  }
}

export function getAllNominations(): NominationSubmission[] {
  try {
    ensureDataFile();
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data) as NominationSubmission[];
  } catch (error) {
    console.error("Error reading nominations data:", error);
    return SEED_DATA;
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
  };
}
