import Link from "next/link";
import { ArrowLeft, ArrowRight, Award, ShieldCheck, Users2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScatteredChampionBg } from "@/components/motion/ScatteredChampionBg";
import { nominateHref } from "@/lib/awardsContent";
import { COMMUNITY_AWARD_CATEGORIES, COMMUNITY_AWARD_DESCRIPTIONS } from "@/lib/types";

export default function AwardsInformationPage() {
  return (
    <>
      <Navbar />
      <main className="relative flex-1 overflow-hidden py-8 sm:py-14 md:py-20">
        <div className="relative mx-auto max-w-[1440px] px-3.5 sm:px-6 md:px-8">
          <ScatteredChampionBg />
          <div className="relative z-10 mx-auto max-w-5xl">
            <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition-colors hover:text-[#091420]">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to overview
            </Link>
            <section aria-labelledby="awards-heading" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="h-1.5 bg-[#D2F844]" />
              <header className="bg-[#091420] p-6 text-white sm:p-9 md:p-12">
                <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#D2F844]">End-of-Year Awards</span>
                <h1 id="awards-heading" className="mt-2 font-serif text-3xl font-bold tracking-tight sm:text-5xl">Celebrate leadership. Celebrate community.</h1>
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Reach All Hub Limited will recognize the people who live the LEGACY framework and the personalities that make our office community special.
                </p>
              </header>

              <div className="p-5 sm:p-8 md:p-10">
                <div className="grid gap-5 lg:grid-cols-2">
                  <article className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                    <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#091420] text-[#D2F844]"><Award className="h-5 w-5" aria-hidden="true" /></span>
                    <h2 className="font-serif text-xl font-bold text-[#091420]">LEGACY Culture Champion</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      The flagship award for colleagues who consistently lead by example, equip others, guide with wisdom, activate potential, coach intentionally, and yield results.
                    </p>
                    <Link href="/about#champion" className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#091420] underline underline-offset-4">How the Champion is chosen</Link>
                  </article>
                  <article className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                    <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#091420] text-[#D2F844]"><Users2 className="h-5 w-5" aria-hidden="true" /></span>
                    <h2 className="font-serif text-xl font-bold text-[#091420]">Community Awards</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {COMMUNITY_AWARD_CATEGORIES.length} staff-voted categories celebrate friendships, personalities, punctuality, style, team spirit, and memorable office moments.
                    </p>
                  </article>
                </div>

                <section aria-labelledby="community-heading" className="mt-8">
                  <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{COMMUNITY_AWARD_CATEGORIES.length} Categories</span>
                      <h2 id="community-heading" className="mt-1 font-serif text-2xl font-bold text-[#091420]">Staff-voted community awards</h2>
                      <p className="mt-2 max-w-[60ch] text-sm text-slate-600">Pick a category to start a nomination. Skip any where you don&apos;t know who to choose.</p>
                    </div>
                    <Link href="/about#awards" className="hidden items-center gap-2 text-xs font-bold text-[#091420] sm:inline-flex">View full guide <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {COMMUNITY_AWARD_CATEGORIES.map((category, index) => (
                      <li key={category}>
                        <Link href={nominateHref(category)} className="flex h-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-[#091420] hover:bg-slate-50">
                          <span className="rounded bg-[#D2F844] px-2 py-1 font-mono text-[10px] font-bold text-[#091420]">{String(index + 1).padStart(2, "0")}</span>
                          <span className="text-sm font-semibold text-[#091420]">
                            {category}
                            <span className="mt-1 block text-xs font-normal leading-relaxed text-slate-600">{COMMUNITY_AWARD_DESCRIPTIONS[category]}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>

                <div className="mt-8 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#091420]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-bold text-[#091420]">Participation guidelines</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Nominate with genuine appreciation, never at someone&apos;s expense. Gender-specific categories must be followed, and awards have no effect on HR appraisals, promotions, or salaries.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link href="/voting" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#091420] px-6 py-3.5 text-sm font-bold text-white">
                    Submit a nomination <ArrowRight className="h-4 w-4 text-[#D2F844]" aria-hidden="true" />
                  </Link>
                  <Link href="/" className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-6 py-3.5 text-sm font-bold text-[#091420]">Return to Home</Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
