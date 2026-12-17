type Props = {
  isOn: boolean;
  /** How many people have had at least one message. */
  peopleTold: number;
  busy: boolean;
  onToggle: () => void;
};

export function NomineeNotices({ isOn, peopleTold, busy, onToggle }: Props) {
  return (
    <section aria-labelledby="notices-heading" className="mt-12">
      <h2 id="notices-heading" className="text-lead font-bold">Tell people they were nominated</h2>
      <p className="mt-1 max-w-[62ch] text-muted">
        From 4 pm each day, everyone nominated since the day before gets an email naming the award. It never says who nominated them, or why.
        Only people on the staff list can be told, and LEGACY nominees are not.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" disabled={busy} onClick={onToggle} className={`btn ${isOn ? "btn-quiet" : ""}`}>{isOn ? "Stop the emails" : "Start the emails"}</button>
        <p className="font-bold">{isOn ? "On" : "Off"}{peopleTold > 0 && `, ${peopleTold} ${peopleTold === 1 ? "person" : "people"} told so far`}</p>
      </div>
    </section>
  );
}
