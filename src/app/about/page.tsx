import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { ClosingDays } from "@/components/ClosingDays";
import { Footer } from "@/components/Footer";
import { CHAMPION_STEPS, GUIDELINES, LEGACY_PILLAR_DETAILS, TAKE_PART_STEPS } from "@/lib/awardsContent";
import { COMMUNITY_AWARD_CATEGORIES, LEGACY_GUIDING_QUESTION } from "@/lib/types";

const SECTIONS = [
  ["take-part", "How to take part"],
  ["awards", "The two awards"],
  ["values", "LEGACY values"],
  ["champion", "Choosing the Champion"],
  ["guidelines", "Guidelines"],
] as const;

function Section({ id, children }: { id: (typeof SECTIONS)[number][0]; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="border-t-2 border-ink py-12 sm:py-16">
      <h2 id={`${id}-heading`} className="wide mb-8 text-title">{SECTIONS.find(([key]) => key === id)?.[1]}</h2>
      {children}
    </section>
  );
}

function Steps({ items }: { items: ReadonlyArray<readonly [string, string]> }) {
  return (
    <ol className="space-y-8">
      {items.map(([title, description], index) => (
        <li key={title} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline">
          <span aria-hidden="true" className="wide text-title">{index + 1}</span>
          <div>
            <h3 className="text-lead font-bold">{title}</h3>
            <p className="mt-1 max-w-[62ch] text-muted">{description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="wrap">
        <header className="my-8 rounded-3xl bg-ink px-6 py-12 text-white shadow-xl sm:my-12 sm:px-12 sm:py-20">
          <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.24em] text-brand sm:text-sm">Reach All Hub Culture Team</p>
          <h1 className="wide max-w-[18ch] text-display text-white">Leadership and community, celebrated together.</h1>
        </header>

        <div className="gap-x-16 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
          <nav aria-label="On this page" className="mb-10 lg:sticky lg:top-28 lg:mb-0 lg:self-start lg:border-t-2 lg:border-ink lg:pt-5">
            <ul className="flex flex-wrap gap-x-6 lg:flex-col">
              {SECTIONS.map(([id, title]) => (
                <li key={id}><a href={`#${id}`} className="inline-block py-2.5 font-semibold decoration-2 underline-offset-4 hover:underline">{title}</a></li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <Section id="take-part">
              <Steps items={TAKE_PART_STEPS} />
              <ClosingDays className="mt-10 text-lead font-bold" />
            </Section>

            <Section id="awards">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
                  <h3 className="text-lead font-bold">LEGACY Culture Champion</h3>
                  <p className="mt-2 text-muted">
                    The flagship award recognizes individuals who consistently embody our core leadership and cultural
                    principles in their daily work.
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
                  <h3 className="text-lead font-bold">Staff-voted community awards</h3>
                  <p className="mt-2 text-muted">
                    {COMMUNITY_AWARD_CATEGORIES.length} community-focused categories celebrate office culture and
                    camaraderie. They are completely separate from work appraisals or performance metrics.
                  </p>
                  <Link href="/nominate" className="link mt-1.5 inline-block py-2.5">See all {COMMUNITY_AWARD_CATEGORIES.length}</Link>
                </div>
              </div>
            </Section>

            <Section id="values">
              <dl className="space-y-3">
                {LEGACY_PILLAR_DETAILS.map(({ letter, title, meaning }) => (
                  <div key={letter} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center rounded-2xl border border-line bg-white p-4 shadow-sm sm:grid-cols-[5rem_minmax(0,1fr)] sm:p-6">
                    <dt className="contents">
                      <span aria-hidden="true" className="row-span-2 flex h-12 w-12 items-center justify-center rounded-xl bg-ink font-serif text-3xl font-bold text-brand sm:h-16 sm:w-16 sm:text-4xl">{letter}</span>
                      <span className="self-end text-lead font-bold">{title}</span>
                    </dt>
                    <dd className="col-start-2 self-start text-muted">{meaning}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section id="champion">
              <p className="max-w-[62ch] text-lead">Managers nominate; senior management reviews and selects. Each manager answers one question:</p>
              <blockquote className="inked my-8 p-6 sm:p-10">
                <p className="wide text-[clamp(1.375rem,1.05rem+1.3vw,2.125rem)] !leading-[1.15]">“{LEGACY_GUIDING_QUESTION}”</p>
              </blockquote>
              <Steps items={CHAMPION_STEPS} />
            </Section>

            <Section id="guidelines">
              <dl className="grid gap-x-12 gap-y-8 md:grid-cols-2">
                {GUIDELINES.map(([title, description]) => (
                  <div key={title}>
                    <dt className="text-lead font-bold">{title}</dt>
                    <dd className="mt-1 text-muted">{description}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/voting" className="btn mt-12">Submit a nomination</Link>
            </Section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
