"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { withBasePath } from "@/lib/basePath";

/** Offers the finalist vote only while it is really open. */
export function FinalistStatus() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(withBasePath("/api/finalists/status"), { cache: "no-store", signal: controller.signal })
      .then((response) => response.json())
      .then((data) => setIsOpen(data.isLive === true))
      .catch(() => undefined); // Unknown is shown as closed; the finalist page explains any problem.
    return () => controller.abort();
  }, []);

  return isOpen
    ? <Link href="/finalists" className="btn">Vote for a finalist</Link>
    : <p className="max-w-[34ch] text-paper/80">Finalist voting opens later, once the Culture Team has reviewed every nomination.</p>;
}
