"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useOnline } from "@/lib/useReliableSubmit";

/** For a heading that replaces what the person was using, so keyboard and screen-reader users land on it. */
export const focusOnArrival = (element: HTMLElement | null) => element?.focus({ preventScroll: true });

/** For a message that can appear away from where the person is looking. */
export const bringIntoView = (element: HTMLElement | null) => element?.scrollIntoView({ block: "center" });

type HoldingProps = {
  what: string;
  phase: "sending" | "waiting";
  retryAt: number;
  onRetry: () => void;
  onEdit: () => void;
};

/** Shown while a submission has been sent but not yet confirmed. */
export function HoldingNotice({ what, phase, retryAt, onRetry, onEdit }: HoldingProps) {
  const online = useOnline();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  // Leaving this notice removes the focused heading. Whatever comes next starts from the top of the page content.
  useLayoutEffect(() => () => focusOnArrival(document.querySelector("main")), []);
  const seconds = Math.max(1, Math.ceil((retryAt - now) / 1000));

  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
        <LoaderCircle className="h-7 w-7 animate-spin text-slate-500" aria-hidden="true" />
      </span>
      <h2 ref={focusOnArrival} tabIndex={-1} className="mt-5 font-serif text-xl font-bold text-[#091420] outline-none sm:text-2xl" role="status">
        {phase === "sending" ? `Sending ${what}` : online ? "Still trying" : "You're offline"}
      </h2>
      <p className="mx-auto mt-2 max-w-[54ch] text-sm leading-relaxed text-slate-600">
        {phase === "sending"
          ? "This usually takes a moment. You can't send it twice by accident."
          : `We couldn't confirm ${what} yet. Everything is safe on this device, and it will be sent by itself when the connection returns, even if you close this page and come back.`}
      </p>
      {phase === "waiting" && (
        <>
          {online && <p className="mt-3 text-sm text-slate-600">Trying again in {seconds} {seconds === 1 ? "second" : "seconds"}.</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onRetry} className="btn">Try now</button>
            <button type="button" onClick={onEdit} className="btn btn-quiet">Go back and edit</button>
          </div>
        </>
      )}
    </section>
  );
}

/** One quiet line that tells people they can leave and come back. */
export function SavedNote({ failed, onClear }: { failed: boolean; onClear: () => void }) {
  const online = useOnline();
  if (failed) {
    return <p role="alert" className="error text-sm">This browser won&apos;t save your answers. Keep this page open until you submit.</p>;
  }
  return (
    <p className="text-sm text-muted">
      <span role="status">{online ? "Saved on this device as you go." : "You're offline. Keep going, every answer is saved on this device."}</span>{" "}
      <button type="button" onClick={onClear} className="-my-3 py-3 font-semibold text-ink underline underline-offset-4">Clear and start again</button>
    </p>
  );
}
