import Link from "next/link";
import { AwardCitation } from "@/components/AwardCitation";
import { FinalistStatus } from "@/components/FinalistStatus";
import { Footer } from "@/components/Footer";
import { LegacyLetters } from "@/components/LegacyLetters";
import { Navbar } from "@/components/Navbar";
import { nominateHref, shortAwardName } from "@/lib/awardsContent";
import { COMMUNITY_AWARD_CATEGORIES } from "@/lib/types";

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

        <section aria-labelledby="community-heading" className="border-t-2 border-ink py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:justify-between">
              <h2 id="community-heading" className="text-lead font-bold">
                {COMMUNITY_AWARD_CATEGORIES.length} community awards, chosen by staff
              </h2>
              <Link href="/nominate" className="link py-2.5">What each one means</Link>
            </div>
            <ul className="group/wall mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COMMUNITY_AWARD_CATEGORIES.map((category, index) => (
                <li key={category} className="min-w-0">
                  <Link
                    href={nominateHref(category)}
                    aria-label={`Nominate for ${category}`}
                    className="group/card flex min-h-24 items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-lime-400 hover:shadow-lg"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink font-mono text-xs font-bold text-brand transition-colors group-hover/card:bg-brand group-hover/card:text-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-lg font-bold leading-tight text-ink sm:text-xl">
                      {shortAwardName(category)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="legacy-heading" className="inked py-16 sm:py-24">
          <div className="wrap">
            <div className="mb-8 grid gap-x-12 gap-y-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <h2 id="legacy-heading" className="text-lead font-bold">And one LEGACY Culture Champion</h2>
              <p className="max-w-[58ch] text-paper/80">
                Managers put names forward from their departments, and senior management chooses one person against six pillars.{" "}
                <Link href="/about#champion" className="link">How the Champion is chosen</Link>
              </p>
            </div>
            <LegacyLetters />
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

        <section className="inked py-16 sm:py-24">
          <div className="wrap flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="wide max-w-[14ch] text-display">Somebody here earned this.</h2>
            <div className="flex shrink-0 flex-col items-start gap-5">
              <Link href="/voting" className="btn">Nominate a colleague</Link>
              <FinalistStatus />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
