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
        <header className="wrap py-12 sm:py-20">
          <h1 className="wide max-w-[16ch] text-display">Celebrate leadership. Celebrate community.</h1>
          <p className="mt-6 max-w-[52ch] text-lead text-muted">
            Reach All Hub Limited will recognize the people who live the LEGACY framework and the personalities
            that make our office community special.
          </p>
        </header>

        <section aria-labelledby="awards-heading" className="wrap pb-16 sm:pb-24">
          <h2 id="awards-heading" className="wide text-title">{COMMUNITY_AWARD_CATEGORIES.length} community awards</h2>
          <p className="mt-3 max-w-[60ch] text-lead text-muted">Anyone on staff can nominate. Pick one to start there, and skip any where you don&apos;t know who to choose.</p>
          <ul className="mt-8 border-b-2 border-ink">
            {COMMUNITY_AWARD_CATEGORIES.map((category) => (
              <li key={category} className="border-t-2 border-ink">
                <Link
                  href={nominateHref(category)}
                  className="group grid gap-x-12 gap-y-2 py-5 transition-colors duration-150 hover:bg-ink hover:text-paper md:-mx-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-baseline md:px-5"
                >
                  <span className="wide text-[clamp(1.375rem,1.05rem+1.3vw,2.125rem)]">{category}</span>
                  <span className="text-muted group-hover:text-smoke">{COMMUNITY_AWARD_DESCRIPTIONS[category]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="legacy-heading" className="on-ink bg-ink py-16 text-paper sm:py-24">
          <div className="wrap grid gap-x-12 gap-y-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <h2 id="legacy-heading" className="wide text-title">LEGACY Culture Champion</h2>
            <div>
              <p className="text-lead">
                The flagship award for colleagues who consistently lead by example, equip others, guide with wisdom,
                activate potential, coach intentionally, and yield results.
              </p>
              <p className="mt-4 text-smoke">Managers nominate from their departments, and senior management selects.</p>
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
