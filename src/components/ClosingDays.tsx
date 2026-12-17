"use client";

import Link from "next/link";
import { upcomingDay } from "@/lib/closingDates";
import { useStages } from "@/lib/useStages";

/** The closing days an admin has set, until they have passed. */
export function ClosingDays({ only, className }: { only?: "nominations" | "voting"; className?: string }) {
  const stages = useStages();
  const nominations = only !== "voting" && upcomingDay(stages?.nominationsCloseOn ?? null);
  const voting = only !== "nominations" && upcomingDay(stages?.votingClosesOn ?? null);
  if (!nominations && !voting) return null;
  return (
    <p className={className}>
      {nominations && `Nominations close on ${nominations}. `}
      {voting && `Finalist voting closes on ${voting}.`}
    </p>
  );
}

/** One line for the home page: what is open now, and until when. */
export function StageNote() {
  const stages = useStages();
  if (!stages?.isLive) return <ClosingDays only="nominations" />;
  const lastDay = upcomingDay(stages.votingClosesOn);
  return (
    <p>
      Finalist voting is open{lastDay && ` until ${lastDay}`}.{" "}
      <Link href="/finalists" className="link">Cast your ballot</Link>
    </p>
  );
}
