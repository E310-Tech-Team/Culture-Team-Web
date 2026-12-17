"use client";

import { useEffect, useState } from "react";
import { withBasePath } from "@/lib/basePath";
import type { ClosingDates } from "@/lib/closingDates";

export type Stages = ClosingDates & { isLive: boolean };

/** Whether the finalist vote is open and when each stage closes. Null until known, or when it cannot be read. */
export function useStages(): Stages | null {
  const [stages, setStages] = useState<Stages | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(withBasePath("/api/finalists/status"), { cache: "no-store", signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (data.success === true) setStages(data);
      })
      .catch(() => undefined); // The pages read well without it, and the finalist page explains any problem.
    return () => controller.abort();
  }, []);

  return stages;
}
