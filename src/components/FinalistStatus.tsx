"use client";

import Link from "next/link";
import { useStages } from "@/lib/useStages";

/** Offers the finalist vote only while it is really open. */
export function FinalistStatus() {
  return useStages()?.isLive
    ? <Link href="/finalists" className="btn">Vote for a finalist</Link>
    : <p className="max-w-[34ch] text-smoke">Finalist voting opens later, once the Culture Team has reviewed every nomination.</p>;
}
