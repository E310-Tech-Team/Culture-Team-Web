import Link from "next/link";
import type { Step } from "@/lib/overview";

/** The organisers' checklist: what is done, and the one step to take next, each a link to where it is done. */
export function NextSteps({ steps }: { steps: readonly Step[] }) {
  const done = steps.filter((step) => step.done).length;
  const next = steps.find((step) => !step.done);

  return (
    <section aria-labelledby="steps-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="steps-heading" className="wide text-title">Next steps</h2>
        <p className="text-muted">{done} of {steps.length} done</p>
      </div>
      <ol className="mt-5 border-b-2 border-ink">
        {steps.map((step) => (
          <li key={step.label} className="border-t-2 border-ink">
            <Link href={step.href} className={`flex items-center gap-4 px-2 py-3 hover:bg-wash ${step === next ? "inked hover:bg-brand-bright" : ""}`}>
              <Tick done={step.done} />
              <span className={`min-w-0 flex-1 ${step.done ? "text-muted" : "font-bold"}`}>{step.label}</span>
              <span className="shrink-0 text-sm">{step.done ? "Done" : step === next ? "Next" : "To do"}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Tick({ done }: { done: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" />
      {done && <path d="M6.5 12.5l3.5 3.5 7.5-8" strokeWidth="2.5" />}
    </svg>
  );
}
