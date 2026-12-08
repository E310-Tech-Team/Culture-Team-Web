"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ArrowRight, Award, CheckCircle2, ChevronDown, Users2 } from "lucide-react";

const LEGACY_PILLARS = [
  ["L", "Lead by Example", "Models integrity, punctuality, strong work ethic, and positive standards for others."],
  ["E", "Equipping Others", "Shares knowledge, tools, and support so teammates can succeed independently."],
  ["G", "Guide with Wisdom", "Offers sound judgment, thoughtful advice, and steady direction during challenges."],
  ["A", "Activating Potential", "Encourages colleagues to step up, take initiative, and reach their full capability."],
  ["C", "Coaching Intentionally", "Invests deliberate time in mentoring, constructive feedback, and developing others."],
  ["Y", "Yielding Results", "Delivers consistent, high-quality outcomes and drives measurable team progress."],
];

const COMMUNITY_AWARDS = [
  ["1", "Best Dressed Male of the Year", "Male colleague who consistently wears great outfits and stands out for overall appearance."],
  ["2", "Best Dressed Female of the Year", "Female colleague whose outfits consistently stand out for style, presentation, and appearance."],
  ["3", "Most Fashionable Male of the Year", "Male colleague with a distinctive fashion sense who expresses strong personal style across looks."],
  ["4", "Most Fashionable Female of the Year", "Female colleague with a distinctive fashion sense who expresses strong personal style across looks."],
  ["5", "Most Social Person of the Year", "Easily connects with others, sparks conversations, and keeps the office lively and friendly."],
  ["6", "Best Friendship Clique", "A group of colleagues known for their close bond and shared moments (group nomination)."],
  ["7", "Most Punctual Person of the Year", "Consistently shows up on time for office activities, meetings, and agreed gatherings; determined by attendance data."],
  ["8", "Most Reserved Person of the Year", "Naturally quiet, calm, or private in group settings, celebrating understated presence respectfully."],
  ["9", "Mr./Mrs./Miss Eloquent", "Expresses ideas clearly, chooses words thoughtfully, and communicates with ease and confidence."],
  ["10", "Rising Star of the Year", "Newer hires who make a noticeable, positive impression and stand out company-wide."],
  ["11", "Office Celebrity", "Unmissable presence; widely known around the office and consistently spoken of positively."],
  ["12", "Ultimate Team Player", "Makes others feel welcome and fosters belonging during group activities (interpersonal focus)."],
  ["13", "Social Media Personality of the Year", "Engaging, entertaining, or memorable online presence, respecting personal privacy and comfort."],
  ["14", "Best Catchphrase of the Year", "Colleague whose signature saying or repeated expression is fondly known across the office."],
  ["15", "Foodie of the Year", "Loves food, knows the best places to eat, and is always ready to explore new food spots."],
];

const SELECTION_STAGES = [
  ["1", "Brief & Share Categories", "Brief staff on the LEGACY Champion process and the 15 staff-voted categories."],
  ["2", "Open Nominations", "Staff submit entries through the voting channel. Include the group name and all members for Best Friendship Clique."],
  ["3", "Set Clear Rules", "Base nominations on genuine appreciation, never jokes or ridicule at anyone's expense."],
  ["4", "Review Submissions", "The Culture Team verifies category fit, removes duplicates, and filters inappropriate entries."],
  ["5", "Select Winners", "Management chooses one method upfront: final staff-wide voting or direct selection by highest valid nominations."],
  ["6", "Announce Winners", "Present the LEGACY Culture Champion and Staff-Voted Award winners at the end-of-year party."],
];

const GUIDELINES = [
  ["Voluntary Participation", "Staff participation in community voting is optional; eligibility and deadlines should be shared clearly in advance."],
  ["Respectful Conduct", "Never use nominations to mock anyone's appearance, personality, habits, or private life."],
  ["Category Adherence", "Follow gender-specific categories strictly; all other community categories are open to everyone."],
  ["No Self-Nominations", "Staff cannot nominate themselves unless organisers explicitly permit it."],
  ["Upfront Eligibility", "Communicate eligibility clearly. Managers are eligible for the LEGACY Champion through management review."],
  ["Confidentiality", "Keep nominee lists, vote counts, and winners private until the official announcement."],
  ["Separate from HR Appraisals", "Awards carry zero impact on formal HR performance reviews, promotions, or salaries."],
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased selection:bg-[#D2F844] selection:text-[#091420]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-white border-b border-slate-200 py-8 sm:py-12 md:py-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto px-6 sm:px-8 text-center"
          >
            <span className="text-xs uppercase tracking-[0.24em] font-bold text-slate-500">
              End-of-Year Awards
            </span>
            <h1 className="mt-3 text-3xl sm:text-5xl md:text-6xl font-serif font-black text-[#091420] tracking-tight">
              Leadership and community,
              <br />
              <span className="underline decoration-[#D2F844] decoration-4 underline-offset-8">celebrated together.</span>
            </h1>
            <p className="mt-4 max-w-3xl mx-auto text-sm sm:text-base leading-relaxed text-slate-600">
              Our awards celebrate the core leadership values embodied through the LEGACY Culture Champion
              and the friendships, personalities, and moments that make our office community special.
            </p>
          </motion.div>
        </section>

        <section className="py-7 sm:py-10 bg-[#F8FAFC]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8">
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <motion.article initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-3 sm:p-5 md:p-6 rounded-2xl bg-[#091420] text-white">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#D2F844] text-[#091420] flex items-center justify-center">
                  <Award className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h2 className="mt-2 text-sm sm:text-xl md:text-2xl font-serif font-bold">LEGACY Culture Champion</h2>
                <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm leading-relaxed text-slate-300">
                  The flagship award recognizes individuals who consistently embody our core leadership
                  and cultural principles in their daily work.
                </p>
              </motion.article>

              <motion.article initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="p-3 sm:p-5 md:p-6 rounded-2xl bg-white border border-slate-200">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#091420] text-[#D2F844] flex items-center justify-center">
                  <Users2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h2 className="mt-2 text-sm sm:text-xl md:text-2xl font-serif font-bold text-[#091420]">Staff-Voted Community Awards</h2>
                <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm leading-relaxed text-slate-600">
                  Fifteen fun, community-focused categories celebrate office culture and camaraderie.
                  They are completely separate from work appraisals or performance metrics.
                </p>
              </motion.article>
            </div>
          </div>
        </section>

        <section className="bg-white border-y border-slate-200 py-5 sm:py-8">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="mb-3">
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Award guide</span>
              <h2 className="mt-1 text-xl sm:text-2xl font-serif font-bold text-[#091420]">Explore the details</h2>
            </div>

            <div className="space-y-2">
              <details className="group rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                <summary className="flex list-none cursor-pointer items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">LEGACY framework · 6 pillars</span>
                    <h3 className="mt-1 font-serif text-base font-bold text-[#091420]">Leadership values</h3>
                    <p className="mt-0.5 text-xs text-slate-600">The principles behind the Culture Champion award.</p>
                  </div>
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="grid grid-cols-2 gap-2 border-t border-slate-200 p-3 sm:grid-cols-3 sm:p-4">
                  {LEGACY_PILLARS.map(([letter, title, description]) => (
                    <article key={letter} className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#091420] font-serif text-sm font-black text-[#D2F844]">{letter}</span>
                        <h4 className="text-xs font-bold text-[#091420]">{title}</h4>
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-slate-600">{description}</p>
                    </article>
                  ))}
                </div>
              </details>

              <details className="group rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                <summary className="flex list-none cursor-pointer items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Selection process</span>
                    <h3 className="mt-1 font-serif text-base font-bold text-[#091420]">How the LEGACY Champion is selected</h3>
                    <p className="mt-0.5 text-xs text-slate-600">Managers nominate; senior management reviews and selects.</p>
                  </div>
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="space-y-2 border-t border-slate-200 p-3 sm:p-4">
                  <article className="rounded-xl border border-slate-200 bg-white p-3">
                    <h4 className="text-xs font-bold text-[#091420]">Guiding nomination question</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">Department managers select nominees by answering:</p>
                    <strong className="mt-2 block text-xs leading-relaxed text-[#091420]">&ldquo;Who are the two people in your department who are punctual, have an excellent work rate, can lead people on their own, and have grown over time?&rdquo;</strong>
                  </article>
                  {[
                    ["Step 1", "Departmental Nominations", "Each manager submits at least two nominees from their department who meet the guiding criteria."],
                    ["Step 2", "Management Review", "Senior management reviews all departmental nominees. During this review, management also nominates eligible managers."],
                    ["Step 3", "Final Selection", "Management evaluates the full pool of departmental and managerial nominees against the LEGACY pillars and selects the Champion."],
                  ].map(([step, title, description]) => (
                    <article key={step} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
                      <span className="h-fit rounded bg-[#D2F844] px-2 py-1 font-mono text-[10px] font-bold text-[#091420]">{step}</span>
                      <div>
                        <h4 className="text-xs font-bold text-[#091420]">{title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{description}</p>
                      </div>
                    </article>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    {["Transparent criteria", "Departmental representation", "Management review", "Evaluation across all LEGACY pillars"].map((item) => (
                      <span key={item} className="inline-flex items-center gap-1.5 rounded-full bg-[#091420] px-3 py-1.5 text-[10px] font-semibold text-white">
                        <CheckCircle2 className="h-3 w-3 text-[#D2F844]" aria-hidden="true" />{item}
                      </span>
                    ))}
                  </div>
                </div>
              </details>

              <details className="group rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                <summary className="flex list-none cursor-pointer items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Community awards · 15 categories</span>
                    <h3 className="mt-1 font-serif text-base font-bold text-[#091420]">Staff-voted categories</h3>
                    <p className="mt-0.5 text-xs text-slate-600">Celebrating personalities, friendships, and office moments.</p>
                  </div>
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="grid grid-cols-2 gap-2 border-t border-slate-200 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-3">
                  {COMMUNITY_AWARDS.map(([number, title, description]) => (
                    <article key={number} className="rounded-xl border border-slate-200 bg-white p-3">
                      <span className="rounded bg-[#D2F844] px-1.5 py-1 font-mono text-[9px] font-bold text-[#091420]">{number.padStart(2, "0")}</span>
                      <h4 className="mt-2 text-xs font-bold text-[#091420]">{title}</h4>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{description}</p>
                    </article>
                  ))}
                </div>
              </details>

              <details className="group rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                <summary className="flex list-none cursor-pointer items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Staff voting</span>
                    <h3 className="mt-1 font-serif text-base font-bold text-[#091420]">Selection stages</h3>
                    <p className="mt-0.5 text-xs text-slate-600">From briefing and nominations through to winner announcements.</p>
                  </div>
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="grid grid-cols-2 gap-2 border-t border-slate-200 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-3">
                  {SELECTION_STAGES.map(([number, title, description]) => (
                    <article key={number} className="rounded-xl border border-slate-200 bg-white p-3">
                      <span className="font-mono text-[10px] font-bold text-slate-500">Stage {number}</span>
                      <h4 className="mt-1 text-xs font-bold text-[#091420]">{title}</h4>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{description}</p>
                    </article>
                  ))}
                </div>
              </details>

              <details className="group rounded-2xl border border-slate-200 bg-[#F8FAFC]">
                <summary className="flex list-none cursor-pointer items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Participation and conduct</span>
                    <h3 className="mt-1 font-serif text-base font-bold text-[#091420]">Guidelines</h3>
                    <p className="mt-0.5 text-xs text-slate-600">Eligibility, respectful nominations, and confidentiality.</p>
                  </div>
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="grid grid-cols-2 gap-2 border-t border-slate-200 p-3 sm:grid-cols-2 sm:p-4">
                  {GUIDELINES.map(([title, description]) => (
                    <article key={title} className="rounded-xl border border-slate-200 bg-white p-3">
                      <h4 className="text-xs font-bold text-[#091420]">{title}</h4>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{description}</p>
                    </article>
                  ))}
                </div>
              </details>
            </div>

            <div className="mt-3 flex flex-col items-start justify-between gap-3 rounded-2xl bg-[#091420] p-4 text-white sm:flex-row sm:items-center">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#D2F844]">End-of-Year Awards</span>
                <h2 className="mt-1 font-serif text-lg font-bold">Ready to nominate?</h2>
              </div>
              <Link href="/voting" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D2F844] px-5 py-3 text-sm font-bold text-[#091420]">
                Submit a nomination <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
