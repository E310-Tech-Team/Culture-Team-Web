"use client";

import { useRef, useState } from "react";
import { LEGACY_PILLAR_DETAILS } from "@/lib/awardsContent";

const COUNT = LEGACY_PILLAR_DETAILS.length;

export function LegacyLetters() {
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const pillar = LEGACY_PILLAR_DETAILS[active];

  const moveFocus = (event: React.KeyboardEvent) => {
    const next = { ArrowRight: active + 1, ArrowLeft: active - 1 + COUNT, Home: 0, End: COUNT - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next % COUNT);
    tabs.current[next % COUNT]?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label="The six LEGACY pillars" onKeyDown={moveFocus} className="-mx-1 grid grid-cols-6">
        {LEGACY_PILLAR_DETAILS.map(({ letter, title }, index) => (
          <button
            key={letter}
            ref={(element) => { tabs.current[index] = element; }}
            type="button"
            role="tab"
            id={`pillar-tab-${letter}`}
            aria-label={title}
            aria-selected={index === active}
            aria-controls="pillar-panel"
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            className="wide border-b-4 border-paper/25 px-1 pt-2 pb-1 text-left text-[clamp(3rem,15.2vw,13.5rem)] text-paper/55 transition-colors duration-200 hover:text-paper/80 aria-selected:border-paper aria-selected:text-paper"
          >
            {letter}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="pillar-panel"
        aria-labelledby={`pillar-tab-${pillar.letter}`}
        key={pillar.letter}
        className="step-in mt-8 grid min-h-56 gap-x-12 gap-y-5 md:min-h-40 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      >
        <h3 className="wide text-title">{pillar.title}</h3>
        <div className="space-y-4 text-lead">
          <p>{pillar.meaning}</p>
          <p className="text-paper/80">{pillar.inPractice}</p>
        </div>
      </div>
    </>
  );
}
