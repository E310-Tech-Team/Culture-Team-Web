"use client";

import { useRef } from "react";
import { flickResult, type Throw } from "@/lib/flick";
import { COMMUNITY_AWARD_CATEGORIES, COMMUNITY_AWARD_DESCRIPTIONS } from "@/lib/types";

type Props = {
  step: number;
  /** -1 when the person came back to this award, so its card comes back in from the side. */
  direction: number;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onNominate: () => void;
  onSkip: () => void;
};

type Grip = { pointer: number; start: number; distance: number; speed: number; at: number };

const CARDS_BEHIND = 2;
const STAMP_FULL_PX = 90;
/** A card held still this long before it is let go was put down, not thrown. */
const AT_REST_MS = 80;
/** The second click of a double click lands on the next card, which nobody has read yet. */
const DOUBLE_CLICK_MS = 350;

let lastThrow = -Infinity;
function isDoubleClick(): boolean {
  const sinceLast = performance.now() - lastThrow;
  if (sinceLast >= DOUBLE_CLICK_MS) lastThrow = performance.now();
  return sinceLast < DOUBLE_CLICK_MS;
}

const tilted = (distance: number) => `translateX(${distance}px) rotate(${distance * 0.05}deg)`;

/** A copy flies off while the page moves on, so nobody waits for the animation. */
function flyAway(card: HTMLElement, result: Throw): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const copy = card.cloneNode(true) as HTMLElement;
  const { offsetWidth: width, offsetHeight: height, style } = card;
  const { left, top } = card.parentElement!.getBoundingClientRect();
  copy.ariaHidden = "true";
  copy.inert = true;
  copy.querySelector("h2")?.removeAttribute("id");
  copy.querySelector<HTMLElement>(`[data-stamp="${result}"]`)!.style.opacity = "1";
  Object.assign(copy.style, { position: "fixed", inset: "auto", left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, zIndex: "40", pointerEvents: "none", animation: "none" });
  document.body.append(copy);
  const far = (result === "nominate" ? 1 : -1) * (window.innerWidth * 0.6 + 200);
  copy.animate(
    [{ transform: style.transform || "none" }, { opacity: 1, offset: 0.6 }, { transform: tilted(far), opacity: 0 }],
    { duration: 360, easing: "cubic-bezier(0.3, 0.4, 0.4, 1)", fill: "forwards" },
  ).onfinish = () => copy.remove();
}

/** One award at a time: flick the card right to nominate someone, left to skip. The buttons do the same. */
export function AwardDeck({ step, direction, headingRef, onNominate, onSkip }: Props) {
  const card = useRef<HTMLElement>(null);
  const grip = useRef<Grip | null>(null);
  const category = COMMUNITY_AWARD_CATEGORIES[step];
  const behind = Math.min(CARDS_BEHIND, COMMUNITY_AWARD_CATEGORIES.length - 1 - step);

  const throwCard = (result: Throw) => {
    if (isDoubleClick()) return place(0);
    if (card.current) flyAway(card.current, result);
    if (result === "nominate") onNominate();
    else onSkip();
  };

  const place = (distance: number) => {
    if (!card.current) return;
    card.current.style.transform = distance ? tilted(distance) : "";
    for (const stamp of card.current.querySelectorAll<HTMLElement>("[data-stamp]")) {
      const towards = stamp.dataset.stamp === "nominate" ? distance : -distance;
      stamp.style.opacity = String(Math.min(1, Math.max(0, towards / STAMP_FULL_PX)));
    }
  };

  const pickUp = (event: React.PointerEvent<HTMLElement>) => {
    if (grip.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.held = "true";
    event.currentTarget.getAnimations().forEach((arrival) => arrival.finish());
    grip.current = { pointer: event.pointerId, start: event.clientX, distance: 0, speed: 0, at: event.timeStamp };
  };

  const drag = (event: React.PointerEvent) => {
    const held = grip.current;
    if (held?.pointer !== event.pointerId) return;
    const distance = event.clientX - held.start;
    const latest = (distance - held.distance) / Math.max(1, event.timeStamp - held.at);
    grip.current = { ...held, distance, speed: held.speed * 0.4 + latest * 0.6, at: event.timeStamp };
    place(distance);
  };

  const letGo = (event: React.PointerEvent<HTMLElement>) => {
    const held = grip.current;
    if (held?.pointer !== event.pointerId) return;
    grip.current = null;
    delete event.currentTarget.dataset.held;
    // The browser cancels the pointer when the finger turns out to be scrolling the page.
    const speed = event.timeStamp - held.at > AT_REST_MS ? 0 : held.speed;
    const result = event.type === "pointerup" ? flickResult(held.distance, speed) : null;
    if (result) throwCard(result);
    else place(0);
  };

  return (
    <div className="max-w-md">
      <div className="award-deck">
        {Array.from({ length: behind }, (_, at) => <div key={at} aria-hidden="true" className="award-card" style={{ transform: `translateY(${(behind - at) * 12}px) scale(${1 - (behind - at) * 0.045})` }} />)}
        <article
          key={step}
          ref={card}
          onPointerDown={pickUp}
          onPointerMove={drag}
          onPointerUp={letGo}
          onLostPointerCapture={letGo}
          className="award-card award-card-top"
          style={{ "--from": direction < 0 ? "translateX(-60%) rotate(-9deg)" : "translateY(12px) scale(0.955)" } as React.CSSProperties}
        >
          <span data-stamp="nominate" aria-hidden="true" className="award-stamp left-5 -rotate-9 text-brand">Nominate</span>
          <span data-stamp="skip" aria-hidden="true" className="award-stamp right-5 rotate-9 text-muted">Skip</span>
          <p className="font-semibold text-muted">Award {step + 1} of {COMMUNITY_AWARD_CATEGORIES.length}</p>
          <h2 ref={headingRef} tabIndex={-1} className="wide text-[1.625rem] outline-none sm:text-[1.875rem]">{category}</h2>
          <p className="text-muted">{COMMUNITY_AWARD_DESCRIPTIONS[category]}</p>
        </article>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => throwCard("skip")} className="btn btn-quiet">Skip</button>
        <button type="button" onClick={() => throwCard("nominate")} className="btn">Nominate</button>
      </div>
      <p className="mt-4 text-sm text-muted">Or flick the card: right to nominate someone, left to keep it moving.</p>
    </div>
  );
}
