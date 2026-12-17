"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Dropdown } from "@/components/Dropdown";
import { ArrowLeft, Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import { withBasePath } from "@/lib/basePath";

type FinalistDraft = {
  displayName: string;
  department: string;
  details: string;
  photoUrl: string;
  isActive: boolean;
  votes?: number;
};

type CategoryDraft = {
  categoryKey: string;
  title: string;
  description: string;
  isEnabled: boolean;
  finalists: FinalistDraft[];
};

type RosterMember = {
  email: string;
  displayName: string;
  department: string;
  role: "staff" | "manager";
  active: boolean;
};

async function requestJson(url: string, init?: RequestInit) {
  const response = await fetch(withBasePath(url), init);
  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.error || "The request could not be completed.");
  }
  return data;
}

export default function AdminBallotPage() {
  const [authorized, setAuthorized] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [isLive, setIsLive] = useState(false);
  const [categories, setCategories] = useState<CategoryDraft[]>([]);
  const [roster, setRoster] = useState<RosterMember[]>([]);
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffDepartment, setStaffDepartment] = useState("");
  const [staffRole, setStaffRole] = useState<"staff" | "manager">("staff");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadAdminData = useCallback(async () => {
    const [ballotData, rosterData] = await Promise.all([
      requestJson("/api/admin/ballot"),
      requestJson("/api/admin/roster"),
    ]);
    setTitle(ballotData.settings?.title || "End-of-Year Finalists");
    setInstructions(ballotData.settings?.instructions || "");
    setIsLive(Boolean(ballotData.settings?.isLive));
    setCategories(ballotData.categories || []);
    setRoster(rosterData.staff || []);
  }, []);

  useEffect(() => {
    requestJson("/api/auth/me")
      .then(async (data) => {
        if (data.user?.role !== "admin") return;
        await loadAdminData();
        setAuthorized(true);
      })
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : "Unable to verify admin access.");
      })
      .finally(() => setCheckingAccess(false));
  }, [loadAdminData]);

  const updateCategory = (index: number, patch: Partial<CategoryDraft>) => {
    setCategories((current) => current.map((category, itemIndex) =>
      itemIndex === index ? { ...category, ...patch } : category,
    ));
  };

  const updateFinalist = (categoryIndex: number, finalistIndex: number, patch: Partial<FinalistDraft>) => {
    setCategories((current) => current.map((category, itemIndex) =>
      itemIndex === categoryIndex
        ? {
            ...category,
            finalists: category.finalists.map((finalist, candidateIndex) =>
              candidateIndex === finalistIndex ? { ...finalist, ...patch } : finalist,
            ),
          }
        : category,
    ));
  };

  const saveBallot = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await requestJson("/api/admin/ballot", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, instructions, categories }),
      });
      await loadAdminData();
      setNotice("Finalist details saved.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save finalist details.");
    } finally {
      setBusy(false);
    }
  };

  const toggleLive = async () => {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const data = await requestJson("/api/admin/ballot", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isLive: !isLive }),
      });
      setIsLive(data.isLive);
      setNotice(data.isLive ? "Finalist voting is now public." : "Finalist voting has been closed.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update ballot status.");
    } finally {
      setBusy(false);
    }
  };

  const saveRosterMember = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await requestJson("/api/admin/roster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: staffEmail,
          displayName: staffName,
          department: staffDepartment,
          role: staffRole,
        }),
      });
      setStaffName("");
      setStaffEmail("");
      setStaffDepartment("");
      await loadAdminData();
      setNotice("Staff roster updated.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update the staff roster.");
    } finally {
      setBusy(false);
    }
  };

  const toggleRosterMember = async (member: RosterMember) => {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await requestJson("/api/admin/roster", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: member.email, active: !member.active }),
      });
      await loadAdminData();
      setNotice("Roster eligibility updated.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to update roster eligibility.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar />
      <main className="flex-1 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/admin" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#091420]">
            <ArrowLeft className="w-4 h-4" /> Admin portal
          </Link>
          <header className="mt-5 mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <ShieldCheck className="w-4 h-4" /> Admin controls
              </span>
              <h1 className="mt-2 text-3xl sm:text-4xl font-serif font-bold text-[#091420]">Finalist ballot</h1>
              <p className="mt-2 text-sm text-slate-600">Manage finalist content, manager eligibility, vote totals, and public availability.</p>
            </div>
            {authorized && (
              <button
                type="button"
                onClick={toggleLive}
                disabled={busy}
                className={`px-5 py-3 rounded-xl text-sm font-bold disabled:opacity-60 ${isLive ? "bg-rose-700 text-white" : "bg-[#091420] text-white"}`}
              >
                {isLive ? "Close public voting" : "Publish ballot"}
              </button>
            )}
          </header>

          {checkingAccess ? (
            <p className="py-12 text-center text-sm text-slate-500">Checking admin access...</p>
          ) : !authorized ? (
            <section className="max-w-xl mx-auto p-7 rounded-3xl bg-white border border-slate-200 text-center">
              <h2 className="text-xl font-serif font-bold text-[#091420]">Admin sign-in required</h2>
              <p className="mt-2 text-sm text-slate-600">Sign in to the secure admin portal before editing finalist voting.</p>
              <Link href="/admin" className="inline-flex mt-5 px-5 py-3 rounded-xl bg-[#091420] text-white text-sm font-bold">Go to admin sign in</Link>
            </section>
          ) : (
            <>
              {(error || notice) && (
                <div className={`mb-6 p-4 rounded-xl border text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
                  {error || notice}
                </div>
              )}

              <form onSubmit={saveBallot} className="space-y-6">
                <section className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200">
                  <h2 className="text-xl font-serif font-bold text-[#091420]">Ballot information</h2>
                  <label className="block mt-5 text-xs font-bold text-slate-600">Ballot title</label>
                  <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" required />
                  <label className="block mt-4 text-xs font-bold text-slate-600">Instructions</label>
                  <textarea value={instructions} onChange={(event) => setInstructions(event.target.value)} maxLength={1000} rows={3} className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-300 text-sm resize-y" />
                </section>

                {categories.map((category, categoryIndex) => (
                  <section key={category.categoryKey} className="p-5 sm:p-7 rounded-3xl bg-white border border-slate-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h2 className="text-xl font-serif font-bold text-[#091420]">Category {categoryIndex + 1}</h2>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                          <input type="checkbox" checked={category.isEnabled} onChange={(event) => updateCategory(categoryIndex, { isEnabled: event.target.checked })} />
                          Enabled
                        </label>
                        <button type="button" onClick={() => updateCategory(categoryIndex, { isEnabled: false })} className="text-xs font-semibold text-rose-700">Disable</button>
                      </div>
                    </div>
                    <label className="block mt-4 text-xs font-bold text-slate-600">Category name</label>
                    <input value={category.title} onChange={(event) => updateCategory(categoryIndex, { title: event.target.value })} maxLength={120} className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-300 text-sm" required />
                    <label className="block mt-4 text-xs font-bold text-slate-600">Description</label>
                    <textarea value={category.description} onChange={(event) => updateCategory(categoryIndex, { description: event.target.value })} maxLength={500} rows={2} className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-300 text-sm resize-y" />

                    <div className="mt-6 flex items-center justify-between gap-3">
                      <h3 className="text-sm font-bold text-[#091420]">Finalists</h3>
                      <button
                        type="button"
                        onClick={() => updateCategory(categoryIndex, {
                          finalists: [...category.finalists, { displayName: "", department: "", details: "", photoUrl: "", isActive: true }],
                        })}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold text-[#091420]"
                      >
                        <Plus className="w-4 h-4" /> Add finalist
                      </button>
                    </div>
                    <div className="mt-3 space-y-4">
                      {category.finalists.map((finalist, finalistIndex) => (
                        <div key={`${category.categoryKey}-${finalistIndex}`} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs font-bold text-slate-500">Finalist {finalistIndex + 1}{typeof finalist.votes === "number" ? ` · ${finalist.votes} vote(s)` : ""}</span>
                            <div className="flex items-center gap-3">
                              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                                <input type="checkbox" checked={finalist.isActive} onChange={(event) => updateFinalist(categoryIndex, finalistIndex, { isActive: event.target.checked })} />
                                On ballot
                              </label>
                              <button type="button" aria-label="Remove finalist" onClick={() => updateCategory(categoryIndex, { finalists: category.finalists.filter((_, index) => index !== finalistIndex) })} className="text-rose-700">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input value={finalist.displayName} onChange={(event) => updateFinalist(categoryIndex, finalistIndex, { displayName: event.target.value })} placeholder="Full name" maxLength={160} className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm" required />
                            <input value={finalist.department} onChange={(event) => updateFinalist(categoryIndex, finalistIndex, { department: event.target.value })} placeholder="Department" maxLength={160} className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm" />
                          </div>
                          <textarea value={finalist.details} onChange={(event) => updateFinalist(categoryIndex, finalistIndex, { details: event.target.value })} placeholder="Details shown to voters" maxLength={1000} rows={2} className="mt-3 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm resize-y" />
                          <input value={finalist.photoUrl} onChange={(event) => updateFinalist(categoryIndex, finalistIndex, { photoUrl: event.target.value })} placeholder="Photo URL (optional)" maxLength={1000} className="mt-3 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm" />
                        </div>
                      ))}
                    </div>
                  </section>
                ))}

                <button type="button" onClick={() => setCategories((current) => [...current, {
                  categoryKey: `custom-${Date.now()}`,
                  title: "",
                  description: "",
                  isEnabled: true,
                  finalists: [],
                }])} className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#091420]">
                  <Plus className="w-4 h-4" /> Add category
                </button>
                <div>
                  <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#091420] text-white text-sm font-bold disabled:opacity-60">
                    <Save className="w-4 h-4" /> {busy ? "Saving..." : "Save ballot details"}
                  </button>
                  <p className="mt-2 text-xs text-slate-500">Publishing requires at least one enabled category and two active finalists in every enabled category.</p>
                </div>
              </form>

              <section className="mt-10 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200">
                <h2 className="text-xl font-serif font-bold text-[#091420]">Manager eligibility roster</h2>
                <p className="mt-2 text-sm text-slate-600">Only active managers in this list can submit LEGACY Champion nominations. Community nominations remain open to staff emails in the company domain.</p>
                <form onSubmit={saveRosterMember} className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <input value={staffName} onChange={(event) => setStaffName(event.target.value)} placeholder="Full name" required className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm" />
                  <input type="email" value={staffEmail} onChange={(event) => setStaffEmail(event.target.value)} placeholder="name@r4cglobal.org" required className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm" />
                  <input value={staffDepartment} onChange={(event) => setStaffDepartment(event.target.value)} placeholder="Department" className="px-3 py-2.5 rounded-lg border border-slate-300 text-sm" />
                  <Dropdown
                    value={staffRole}
                    onChange={(value) => setStaffRole(value === "manager" ? "manager" : "staff")}
                    ariaLabel="Roster role"
                    options={[
                      { label: "Staff", value: "staff" },
                      { label: "Manager", value: "manager" },
                    ]}
                  />
                  <button disabled={busy} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#091420] text-white text-xs font-bold disabled:opacity-60"><Plus className="w-4 h-4" /> Add / update</button>
                </form>
                <div className="mt-5 divide-y divide-slate-100">
                  {roster.map((member) => (
                    <div key={member.email} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#091420]">{member.displayName} <span className="ml-1 text-xs font-normal text-slate-500">({member.role})</span></p>
                        <p className="text-xs text-slate-500">{member.email}{member.department ? ` · ${member.department}` : ""}</p>
                      </div>
                      <button type="button" disabled={busy} onClick={() => toggleRosterMember(member)} className={`text-xs font-bold ${member.active ? "text-rose-700" : "text-emerald-700"}`}>
                        {member.active ? "Deactivate" : "Reactivate"}
                      </button>
                    </div>
                  ))}
                  {roster.length === 0 && <p className="pt-4 text-sm text-slate-500">No staff roster entries yet.</p>}
                </div>
              </section>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
