"use client";

import { useState } from "react";
import { focusOnArrival } from "@/components/Delivery";

/** A sealed letter. Opening it lifts the flap, the letter rises, and the award writes itself. */
export function Envelope({ award, label }: { award: string; label: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="envelope" data-open={isOpen || undefined}>
      <div className="envelope-back" />
      <div className="envelope-letter">
        {isOpen && (
          <p ref={focusOnArrival} tabIndex={-1} className="outline-none">
            <span className="block text-sm">Somebody here picked you for</span>
            <span className="hand envelope-award block">{award}</span>
            <span className="block text-sm">We&apos;re not saying who.</span>
          </p>
        )}
      </div>
      <div className="envelope-pocket" />
      <div className="envelope-flap" />
      {!isOpen && (
        <button type="button" aria-label={label} onClick={() => setIsOpen(true)} className="envelope-seal">
          <span aria-hidden="true" className="hand">R</span>
        </button>
      )}
    </div>
  );
}
