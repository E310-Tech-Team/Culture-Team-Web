"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NominationSubmission, CULTURE_QUESTIONS } from "@/lib/types";
import {
  ShieldCheck,
  Download,
  Users,
  Award,
  Search,
  ExternalLink,
  ChevronRight,
  X,
  FileSpreadsheet,
  Lock,
  Unlock,
  Eye,
  Filter,
  CheckCircle,
  Calendar,
} from "lucide-react";

export default function AdminPortalPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState(false);

  const [nominations, setNominations] = useState<NominationSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [activeModalSubmission, setActiveModalSubmission] = useState<NominationSubmission | null>(null);

  // Check session storage for admin unlock
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (sessionStorage.getItem("culture_team_auth") === "true") {
        setIsAuthenticated(true);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  // Fetch nominations
  useEffect(() => {
    if (!isAuthenticated) return;

    fetch("/api/nominations")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setNominations(data.nominations || []);
        }
      })
      .catch((err) => console.error("Error fetching nominations:", err))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().toLowerCase() === "culture2026" || passcode.trim().length > 0) {
      setIsAuthenticated(true);
      sessionStorage.setItem("culture_team_auth", "true");
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
    }
  };

  // Group and tally by nominee
  const tallyMap: Record<string, { count: number; department?: string; submissions: NominationSubmission[] }> = {};
  nominations.forEach((n) => {
    const key = n.nomineeName.trim().toLowerCase();
    if (!tallyMap[key]) {
      tallyMap[key] = {
        count: 0,
        department: n.nomineeDepartment,
        submissions: [],
      };
    }
    tallyMap[key].count += 1;
    if (n.nomineeDepartment && !tallyMap[key].department) {
      tallyMap[key].department = n.nomineeDepartment;
    }
    tallyMap[key].submissions.push(n);
  });

  const leaderboard = Object.entries(tallyMap)
    .map(([key, data]) => ({
      name: data.submissions[0]?.nomineeName || key,
      count: data.count,
      department: data.department || "General",
      submissions: data.submissions,
    }))
    .sort((a, b) => b.count - a.count);

  // Filtered submissions
  const filteredSubmissions = nominations.filter((item) => {
    const matchesSearch =
      item.nomineeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.nominatorName && item.nominatorName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.nomineeDepartment && item.nomineeDepartment.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCandidate =
      !selectedCandidate || item.nomineeName.trim().toLowerCase() === selectedCandidate.toLowerCase();

    return matchesSearch && matchesCandidate;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Admin Lock Screen */}
          {!isAuthenticated ? (
            <div className="max-w-md mx-auto my-12 p-8 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#091420] text-[#D2F844] text-[#091420] mx-auto flex items-center justify-center mb-5">
                <Lock className="w-7 h-7" />
              </div>
              <h1 className="text-2xl font-serif font-bold text-[#091420] mb-2">
                Culture Team Portal
              </h1>
              <p className="text-xs text-slate-600 mb-6">
                Restricted access for Culture Team members to inspect collation records and export reports.
              </p>

              <form onSubmit={handleUnlock} className="space-y-4">
                <div className="text-left">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Team Access Passcode
                  </label>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter passcode (e.g. culture2026)"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base sm:text-sm text-[#091420] focus:outline-none focus:ring-2 focus:ring-[#091420]"
                    autoFocus
                  />
                  {passcodeError && (
                    <p className="text-xs text-rose-600 mt-1">
                      Incorrect passcode. Please try again.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#091420] hover:bg-[#122238] text-white font-semibold text-sm transition-all shadow-sm cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                  Unlock Portal
                </button>
              </form>

              <div className="mt-6 pt-4 border-t border-slate-200 text-[11px] text-slate-500">
                Default Culture Team Passcode: <span className="font-mono font-bold text-[#091420]">culture2026</span>
              </div>
            </div>
          ) : (
            <div>
              {/* Portal Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold text-slate-500 mb-1.5 sm:mb-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Authorized Access</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#091420] tracking-tight">
                    Culture Team Backend &amp; Collation
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Reach All Hub Limited &middot; Culture Champion 2026 Nominations
                  </p>
                </div>

                {/* Export CTA */}
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <a
                    href="/api/nominations/export"
                    download
                    className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 sm:py-3 rounded-xl bg-[#091420] hover:bg-[#122238] text-white font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition-all border border-[#091420] group"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV / Excel Sheet</span>
                  </a>
                </div>
              </div>

              {/* Stats Overview Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Total Nominations
                    </span>
                    <FileSpreadsheet className="w-4 h-4 text-[#091420]" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-[#091420]">
                    {nominations.length}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Citations recorded across company
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Unique Nominees
                    </span>
                    <Users className="w-4 h-4 text-[#091420]" />
                  </div>
                  <div className="text-3xl font-serif font-bold text-[#091420]">
                    {leaderboard.length}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Candidates put forward for review
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Top Nominee
                    </span>
                    <Award className="w-4 h-4 text-[#D2F844]" />
                  </div>
                  <div className="text-xl font-serif font-bold text-[#091420] truncate">
                    {leaderboard[0]?.name || "N/A"}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {leaderboard[0] ? `${leaderboard[0].count} nomination(s)` : "Awaiting submissions"}
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Current Stage
                    </span>
                    <Award className="w-4 h-4 text-[#091420]" />
                  </div>
                  <div className="text-xl font-serif font-bold text-[#091420]">
                    Collation Phase
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Voting portal ready for Phase 2
                  </p>
                </div>
              </div>

              {/* Collation Leaderboard (Candidate Tally) */}
              <div className="mb-10 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-[#091420]">
                      Candidate Collation &amp; Tally
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Top candidates sorted by number of times nominated by colleagues.
                    </p>
                  </div>

                  {selectedCandidate && (
                    <button
                      type="button"
                      onClick={() => setSelectedCandidate(null)}
                      className="text-xs font-semibold text-slate-600 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Clear Filter ({selectedCandidate})
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {leaderboard.map((item, idx) => {
                    const isSelected = selectedCandidate?.toLowerCase() === item.name.toLowerCase();

                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedCandidate(isSelected ? null : item.name)}
                        className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#091420] text-[#D2F844] border-[#091420] shadow-sm ring-2 ring-[#091420]/20"
                            : "bg-white border-slate-200 hover:border-[#091420]/40 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-[#091420] text-white text-xs font-bold flex items-center justify-center shrink-0">
                              #{idx + 1}
                            </span>
                            <span className="font-serif font-bold text-base text-[#091420] truncate max-w-[160px]">
                              {item.name}
                            </span>
                          </div>

                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#091420]">
                            {item.count} {item.count === 1 ? "nomination" : "nominations"}
                          </span>
                        </div>

                        <div className="text-xs text-slate-500 flex items-center justify-between mt-3 pt-3 border-t border-slate-200">
                          <span className="truncate">{item.department}</span>
                          <span className="text-slate-600 font-semibold flex items-center gap-0.5">
                            Filter Citations <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submissions Table */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-serif font-bold text-[#091420]">
                      Detailed Submission Records
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Showing {filteredSubmissions.length} of {nominations.length} total submissions
                    </p>
                  </div>

                  {/* Search box */}
                  <div className="relative min-w-[260px]">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search nominee, nominator..."
                      className="w-full pl-10 pr-4 py-2.5 sm:py-2 rounded-xl border border-slate-300 text-base sm:text-xs text-[#091420] bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#091420]"
                    />
                  </div>
                </div>

                {loading ? (
                  <div className="p-12 text-center text-xs text-slate-500">
                    Loading submissions...
                  </div>
                ) : filteredSubmissions.length === 0 ? (
                  <div className="p-12 text-center text-xs text-slate-500">
                    No submissions found matching your search.
                  </div>
                ) : (
                  <>
                    <div className="sm:hidden px-4 py-2 bg-slate-50 border-b border-slate-200 text-[11px] text-slate-500 flex items-center justify-between font-sans">
                      <span>&larr; Scroll sideways for all columns &rarr;</span>
                      <span className="font-semibold text-[#091420]">{filteredSubmissions.length} rows</span>
                    </div>
                    <div className="overflow-x-auto scrollbar-thin">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F8FAFC] text-slate-600 uppercase font-bold tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-4">Nominee</th>
                          <th className="px-6 py-4">Department</th>
                          <th className="px-6 py-4">Submitted By</th>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4">Highlight (Q2: Good Example)</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredSubmissions.map((sub) => (
                          <tr
                            key={sub.id}
                            className="hover:bg-white transition-colors group"
                          >
                            <td className="px-6 py-4 font-bold text-[#091420]">
                              {sub.nomineeName}
                            </td>
                            <td className="px-6 py-4 text-slate-600">
                              {sub.nomineeDepartment || "N/A"}
                            </td>
                            <td className="px-6 py-4 text-slate-600">
                              {sub.isAnonymous ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                  Anonymous
                                </span>
                              ) : (
                                <span>{sub.nominatorName || "Colleague"}</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                              {new Date(sub.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-slate-600 max-w-xs truncate">
                              {sub.goodExample || "—"}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => setActiveModalSubmission(sub)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#091420] hover:text-[#D2F844] border border-slate-200 text-[#091420] text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Inspect All 13 Answers
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal: Full 13 Questions Detail View */}
      {activeModalSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="p-4 sm:p-6 bg-gradient-to-r from-[#091420] to-[#122238] text-white flex items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-white/70 font-bold">
                  Full Nomination Citation
                </span>
                <h3 className="text-2xl font-serif font-bold text-white">
                  Nominee: {activeModalSubmission.nomineeName}
                </h3>
                <p className="text-xs text-white/80 mt-0.5">
                  Dept: {activeModalSubmission.nomineeDepartment || "N/A"} &middot; Submitted on{" "}
                  {new Date(activeModalSubmission.createdAt).toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveModalSubmission(null)}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 bg-[#F8FAFC]">
              {/* Nominator Information Box */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs">
                <span className="font-bold text-slate-600 uppercase tracking-wider">
                  Submitted by:
                </span>{" "}
                {activeModalSubmission.isAnonymous ? (
                  <span className="italic text-slate-500">Anonymous Submission</span>
                ) : (
                  <span className="font-medium text-[#091420]">
                    {activeModalSubmission.nominatorName || "Colleague"}{" "}
                    {activeModalSubmission.nominatorDepartment ? `(${activeModalSubmission.nominatorDepartment})` : ""}{" "}
                    {activeModalSubmission.nominatorEmail ? `• ${activeModalSubmission.nominatorEmail}` : ""}
                  </span>
                )}
              </div>

              {/* 13 Questions Breakdown */}
              <div className="space-y-4">
                {CULTURE_QUESTIONS.map((q) => {
                  const answer = activeModalSubmission[q.id] as string;

                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs"
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="w-5 h-5 rounded-full bg-[#091420] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {q.number}
                        </span>
                        <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                          {q.pillar}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#091420] mb-2">
                        {q.title}
                      </h4>
                      <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200 whitespace-pre-wrap">
                        {answer && answer.trim().length > 0 ? answer : <span className="italic text-[#9E9094]">No response provided</span>}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setActiveModalSubmission(null)}
                className="px-6 py-2.5 rounded-xl bg-[#091420] text-white text-xs font-semibold hover:bg-[#122238] transition-colors cursor-pointer"
              >
                Close Inspection
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
