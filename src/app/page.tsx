import Link from "next/link";
import Image from "next/image";
import { AwardCitation } from "@/components/AwardCitation";
import { FinalistStatus } from "@/components/FinalistStatus";
import { Footer } from "@/components/Footer";
import { LegacyShowcase } from "@/components/motion/LegacyShowcase";
import { Navbar } from "@/components/Navbar";
import { nominateHref, shortAwardName } from "@/lib/awardsContent";
import { withBasePath } from "@/lib/basePath";
import { COMMUNITY_AWARD_CATEGORIES, COMMUNITY_AWARD_DESCRIPTIONS } from "@/lib/types";
import { ArrowRight, Target, Trophy, Users2 } from "lucide-react";

const HOUSE_RULES = [
  ["Not yourself.", "Staff cannot nominate themselves."],
  ["Never a joke at someone's expense.", "No mocking appearance, personality, habits or private life."],
  ["Nothing to do with your appraisal.", "No effect on reviews, promotions or salaries."],
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <AwardCitation />

        <LegacyShowcase />

        <section className="border-b border-slate-200 bg-[#F8FAFC] py-14 sm:py-20 md:py-24">
          <div className="wrap">
            <header className="mx-auto mb-12 max-w-2xl text-center">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Our Purpose</span>
              <h2 className="font-serif text-3xl font-bold text-[#091420] sm:text-4xl">What This Initiative Achieves</h2>
              <p className="mt-2 text-sm text-slate-600">Two complementary tracks celebrating leadership and community.</p>
            </header>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                { icon: Target, title: "Recognize Living Leadership", text: "The LEGACY Culture Champion celebrates observable values in everyday leadership and team impact.", note: "Six LEGACY pillars" },
                { icon: Users2, title: "Celebrate Every Personality", text: `${COMMUNITY_AWARD_CATEGORIES.length} staff-voted categories recognize friendships, personalities, and office moments.`, note: "Voluntary staff participation" },
                { icon: Trophy, title: "Maintain a Fair Process", text: "Clear category-fit reviews, confidentiality, and transparent selection methods keep recognition meaningful.", note: "Separate from HR appraisals" },
              ].map(({ icon: Icon, title, text, note }) => (
                <article key={title} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-shadow hover:shadow-md">
                  <div>
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#091420] text-[#D2F844]"><Icon className="h-5 w-5" aria-hidden="true" /></div>
                    <h3 className="mb-2 font-serif text-lg font-bold text-[#091420]">{title}</h3>
                    <p className="text-sm leading-relaxed text-slate-600">{text}</p>
                  </div>
                  <p className="mt-6 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">{note}</p>
                </article>
              ))}
            </div>

            <article className="mt-10 grid items-center overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md lg:grid-cols-2">
              <div className="group relative h-52 w-full overflow-hidden sm:h-72 md:h-80">
                <Image src={withBasePath("/images/team-recognition-celebration.jpg")} alt="Colleagues celebrating a team member" fill unoptimized sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105" />
              </div>
              <div className="flex h-full flex-col justify-between p-5 sm:p-8 md:p-10">
                <div>
                  <h3 className="mb-3 font-serif text-2xl font-bold tracking-tight text-[#091420] sm:text-3xl">Leadership and Community Are Both Worth Celebrating</h3>
                  <p className="mb-6 text-sm leading-relaxed text-slate-600">The end-of-year awards bring both dimensions together: the LEGACY Champion recognized for leadership, and staff-voted community awards that highlight the personalities and friendships that strengthen everyday work.</p>
                </div>
                <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                  <Link href="/nominate" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#091420] px-6 py-3 text-xs font-bold tracking-wide text-white transition-colors hover:bg-[#1E2D42]">
                    <span>Explore the Award Tracks</span><ArrowRight className="h-3.5 w-3.5 text-[#D2F844]" aria-hidden="true" />
                  </Link>
                  <Link href="/about#awards" className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-5 py-3 text-xs font-semibold text-[#091420] transition-colors hover:bg-slate-200">Review the Full Guide</Link>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section aria-labelledby="community-heading" className="border-b border-slate-200 bg-white py-14 sm:py-20">
          <div className="wrap">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{COMMUNITY_AWARD_CATEGORIES.length} Categories</span>
                <h2 id="community-heading" className="mt-1 font-serif text-2xl font-bold text-[#091420] sm:text-3xl">Staff-voted community awards</h2>
              </div>
              <Link href="/nominate" className="inline-flex items-center gap-2 py-2 text-xs font-bold text-[#091420]">What each one means <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COMMUNITY_AWARD_CATEGORIES.map((category, index) => (
                <li key={category} className="min-w-0">
                  <Link
                    href={nominateHref(category)}
                    aria-label={`Nominate for ${category}`}
                    className="group/card flex min-h-24 items-center gap-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#091420] hover:bg-white hover:shadow-md"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#091420] font-mono text-xs font-bold text-[#D2F844] transition-colors group-hover/card:bg-[#D2F844] group-hover/card:text-[#091420]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block font-serif text-lg font-bold leading-tight text-[#091420] sm:text-xl">{shortAwardName(category)}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-600">{COMMUNITY_AWARD_DESCRIPTIONS[category]}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="rules-heading" className="py-16 sm:py-24">
          <div className="wrap">
            <h2 id="rules-heading" className="text-lead font-bold">Three house rules</h2>
            <ul className="mt-6">
              {HOUSE_RULES.map(([rule, detail]) => (
                <li key={rule} className="grid gap-x-12 gap-y-3 border-t-2 border-ink py-7 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-baseline">
                  <p className="wide text-title">{rule}</p>
                  <p className="text-lead text-muted">{detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#091420] bg-cover bg-center py-12 text-white sm:py-16 md:py-20">
          <Image src={withBasePath("/images/culture-champion-spotlight.jpg")} alt="" fill unoptimized sizes="100vw" className="object-cover object-center" />
          <div className="absolute inset-0 bg-[#091420]/80" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#091420] via-transparent to-[#091420]/80" aria-hidden="true" />
          <div className="wrap relative z-10 text-center">
            <span className="mb-3 block text-xs font-bold uppercase tracking-[0.24em] text-[#D2F844]">Fast · Simple · Meaningful</span>
            <h2 className="mb-4 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">Ready to Explore the Awards?</h2>
            <p className="mx-auto mb-8 max-w-xl text-sm leading-relaxed text-slate-300">Learn how the LEGACY Champion is selected, review the community categories, and understand the voting and nomination rules.</p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/voting" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D2F844] px-8 py-3.5 text-sm font-bold tracking-wide text-[#091420] shadow-xl transition-all hover:-translate-y-0.5 hover:bg-[#C2E834] active:translate-y-0 sm:w-auto">
                <span>Nominate a colleague</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/about" className="inline-flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/10 px-6 py-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:w-auto">Learn More</Link>
            </div>
            <div className="mt-6 text-sm text-slate-300"><FinalistStatus /></div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
