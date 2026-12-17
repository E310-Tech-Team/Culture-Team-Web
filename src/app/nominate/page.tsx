import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { nominateHref } from "@/lib/awardsContent";
import { COMMUNITY_AWARD_CATEGORIES, COMMUNITY_AWARD_DESCRIPTIONS } from "@/lib/types";

export default function AwardsInformationPage() {
  return (
    <>
      <Navbar />
      <main>
        <header className="bg-ink py-12 text-white sm:py-20">
          <div className="wrap">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.24em] text-brand sm:text-sm">End-of-Year Awards</p>
            <h1 className="wide max-w-[24ch] text-display text-white">Celebrate leadership. Celebrate community.</h1>
            <p className="mt-6 max-w-[52ch] text-lead text-slate-200">
              Reach All Hub Limited will recognize the people who live the LEGACY framework and the personalities
              that make our office community special.
            </p>
          </div>
        </header>

        <section aria-labelledby="awards-heading" className="wrap pb-16 sm:pb-24">
          <h2 id="awards-heading" className="wide pt-12 text-title sm:pt-16">{COMMUNITY_AWARD_CATEGORIES.length} community awards</h2>
          <p className="mt-3 max-w-[60ch] text-lead text-muted">Anyone on staff can nominate. Pick one to start there, and skip any where you don&apos;t know who to choose.</p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COMMUNITY_AWARD_CATEGORIES.map((category, index) => (
              <li key={category} className="min-w-0">
                <Link
                  href={nominateHref(category)}
                  className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-lime-400 hover:shadow-lg"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink font-mono text-xs font-bold text-brand transition-colors group-hover:bg-brand group-hover:text-ink">{String(index + 1).padStart(2, "0")}</span>
                  <span className="font-serif text-xl font-bold leading-tight text-ink">{category}</span>
                  <span className="text-sm leading-relaxed text-muted">{COMMUNITY_AWARD_DESCRIPTIONS[category]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="legacy-heading" className="inked py-16 sm:py-24">
          <div className="wrap grid gap-x-12 gap-y-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <h2 id="legacy-heading" className="wide text-title">LEGACY Culture Champion</h2>
            <div>
              <p className="text-lead">
                The flagship award for colleagues who consistently lead by example, equip others, guide with wisdom,
                activate potential, coach intentionally, and yield results.
              </p>
              <p className="mt-4 text-paper/80">Managers nominate from their departments, and senior management selects.</p>
              <Link href="/about#champion" className="btn btn-quiet mt-8">How the Champion is chosen</Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="guidelines-heading" className="wrap flex flex-col gap-8 py-16 sm:py-24 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[60ch]">
            <h2 id="guidelines-heading" className="wide text-title">Before you nominate</h2>
            <p className="mt-5 text-lead text-muted">
              Nominate with genuine appreciation, never at someone&apos;s expense. Gender-specific categories must be
              followed, and awards have no effect on HR appraisals, promotions, or salaries.
            </p>
          </div>
          <Link href="/voting" className="btn shrink-0 self-start lg:self-auto">Submit a nomination</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
