import Link from "next/link";
import { Award, ChevronDown, Users2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ClosingDays } from "@/components/ClosingDays";
import { Footer } from "@/components/Footer";
import { CHAMPION_STEPS, GUIDELINES, LEGACY_PILLAR_DETAILS, TAKE_PART_STEPS, nominateHref } from "@/lib/awardsContent";
import { COMMUNITY_AWARD_CATEGORIES, COMMUNITY_AWARD_DESCRIPTIONS, LEGACY_GUIDING_QUESTION } from "@/lib/types";

function Steps({ items }: { items: ReadonlyArray<readonly [string, string]> }) {
  return (
    <ol className="space-y-2">
      {items.map(([title, description], index) => (
        <li key={title} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
          <span className="h-fit rounded bg-[#D2F844] px-2 py-1 font-mono text-[10px] font-bold text-[#091420]">Step {index + 1}</span>
          <div>
            <h3 className="text-xs font-bold text-[#091420]">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function GuideDetails({ id, eyebrow, title, description, children }: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <details id={id} className="group scroll-mt-24 rounded-2xl border border-slate-200 bg-[#F8FAFC]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{eyebrow}</span>
          <span className="mt-1 block font-serif text-base font-bold text-[#091420]">{title}</span>
          <span className="mt-0.5 block text-xs text-slate-600">{description}</span>
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-slate-200 p-3 sm:p-4">{children}</div>
    </details>
  );
}

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <header className="border-b border-slate-200 bg-white py-8 sm:py-12 md:py-14">
          <div className="mx-auto max-w-5xl px-6 text-center sm:px-8">
            <span className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">End-of-Year Awards</span>
            <h1 className="mt-3 font-serif text-3xl font-black tracking-tight text-[#091420] sm:text-5xl md:text-6xl">
              Leadership and community,
              <br />
              <span className="underline decoration-[#D2F844] decoration-4 underline-offset-8">celebrated together.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Our awards celebrate the leadership values embodied through the LEGACY Culture Champion and the friendships, personalities, and moments that make our office community special.
            </p>
          </div>
        </header>

        <section className="bg-[#F8FAFC] py-7 sm:py-10">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 px-4 sm:gap-3 sm:px-6 md:px-8">
            <article className="rounded-2xl bg-[#091420] p-3 text-white sm:p-5 md:p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D2F844] text-[#091420]">
                <Award className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-2 font-serif text-sm font-bold sm:text-xl md:text-2xl">LEGACY Culture Champion</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300 sm:text-sm">
                The flagship award recognizes colleagues who consistently embody our core leadership and cultural principles.
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 md:p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#091420] text-[#D2F844]">
                <Users2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-2 font-serif text-sm font-bold text-[#091420] sm:text-xl md:text-2xl">Staff-Voted Community Awards</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 sm:text-sm">
                {COMMUNITY_AWARD_CATEGORIES.length} fun, community-focused categories celebrate office culture and camaraderie, separate from appraisals or performance metrics.
              </p>
            </article>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white py-5 sm:py-8">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="mb-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Award guide</span>
              <h2 className="mt-1 font-serif text-xl font-bold text-[#091420] sm:text-2xl">Explore the details</h2>
            </div>

            <div className="space-y-2">
              <GuideDetails id="values" eyebrow="LEGACY framework · 6 pillars" title="Leadership values" description="The principles behind the Culture Champion award.">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {LEGACY_PILLAR_DETAILS.map(({ letter, title, meaning }) => (
                    <article key={letter} className="rounded-xl border border-slate-200 bg-white p-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#091420] font-serif text-sm font-black text-[#D2F844]">{letter}</span>
                        <h3 className="text-xs font-bold text-[#091420]">{title}</h3>
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-slate-600">{meaning}</p>
                    </article>
                  ))}
                </div>
              </GuideDetails>

              <GuideDetails id="champion" eyebrow="Selection process" title="How the LEGACY Champion is selected" description="Managers nominate; senior management reviews and selects.">
                <article className="mb-2 rounded-xl border border-slate-200 bg-white p-3">
                  <h3 className="text-xs font-bold text-[#091420]">Guiding nomination question</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">Department managers nominate colleagues by answering:</p>
                  <strong className="mt-2 block text-xs leading-relaxed text-[#091420]">&ldquo;{LEGACY_GUIDING_QUESTION}&rdquo;</strong>
                </article>
                <Steps items={CHAMPION_STEPS} />
              </GuideDetails>

              <GuideDetails id="awards" eyebrow="Community awards" title={`${COMMUNITY_AWARD_CATEGORIES.length} staff-voted categories`} description="Select a category to start a nomination.">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {COMMUNITY_AWARD_CATEGORIES.map((category, index) => (
                    <Link key={category} href={nominateHref(category)} className="rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-[#091420] hover:bg-slate-50">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#091420] font-mono text-[10px] font-bold text-[#D2F844]">{String(index + 1).padStart(2, "0")}</span>
                      <h3 className="mt-2 text-xs font-bold text-[#091420]">{category}</h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{COMMUNITY_AWARD_DESCRIPTIONS[category]}</p>
                    </Link>
                  ))}
                </div>
              </GuideDetails>

              <GuideDetails id="take-part" eyebrow="Taking part" title="How to nominate and vote" description="A simple guide to the award process.">
                <Steps items={TAKE_PART_STEPS} />
                <ClosingDays className="mt-4 rounded-xl border border-slate-200 bg-white p-3 text-xs font-bold text-[#091420]" />
                <Link href="/voting" className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#091420] px-5 py-3 text-xs font-bold text-white">Submit a nomination</Link>
              </GuideDetails>

              <GuideDetails id="guidelines" eyebrow="Participation guidelines" title="Keep nominations fair and respectful" description="The rules that apply to every award.">
                <div className="grid gap-2 sm:grid-cols-2">
                  {GUIDELINES.map(([title, description]) => (
                    <article key={title} className="rounded-xl border border-slate-200 bg-white p-3">
                      <h3 className="text-xs font-bold text-[#091420]">{title}</h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{description}</p>
                    </article>
                  ))}
                </div>
              </GuideDetails>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
