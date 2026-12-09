import { MEDIAN_METER_PCT, type SeatContext } from "@/lib/seat-context";

/**
 * Where this seat sits between knife-edge and fortress.
 *
 * A majority quoted as a percentage is precise and almost meaningless to read
 * cold: "13.2 points" tells you nothing until you know what a typical seat
 * looks like. The scale carries the median of all 650 as a marked point so the
 * number has something to be compared against.
 *
 * It plots the published margin. It is not a prediction, and nothing here
 * models what might happen next.
 */
export default function SafetyMeter({
  context,
  label,
  title = "How safe is this seat?",
  className = "mt-14",
  children,
}: {
  context: SeatContext;
  label: string;
  /** "How safe is Aldershot?", as people search it. */
  title?: string;
  className?: string;
  /** The sentence that says it in words, under the scale. */
  children?: React.ReactNode;
}) {
  return (
    <section className={`border-t border-rule-strong pt-6 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="kicker">{title}</h2>
        <p className="font-display text-[1.9rem] font-bold leading-none tracking-[-0.01em] text-[color:var(--oxblood)] sm:text-[2.25rem]">
          {label}
        </p>
      </div>

      <div className="relative mt-5 h-2.5 rounded-full bg-[color:var(--paper-sunk)]">
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 rounded-full bg-ink/20"
          style={{ width: `${context.meterPct}%` }}
        />
        {/* The median of all 650, so the reader has a reference point. */}
        <span
          aria-hidden="true"
          className="absolute -top-1.5 h-[1.375rem] w-px bg-ink/45"
          style={{ left: `${MEDIAN_METER_PCT}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute -top-1.5 h-[1.375rem] w-[1.375rem] -translate-x-1/2 rounded-full border-[3px] border-[color:var(--paper)] bg-[color:var(--oxblood)] shadow-[0_1px_3px_rgba(8,16,32,0.3)]"
          style={{ left: `${context.meterPct}%` }}
        />
      </div>

      <div className="mt-3 flex justify-between text-[0.72rem] font-bold uppercase tracking-[0.13em] text-ink-faint">
        <span>Knife-edge</span>
        <span>Median seat</span>
        <span>Fortress</span>
      </div>

      {children}

      <p className="sr-only">
        A majority of {context.majorityPct.toFixed(1)} points, which is larger than{" "}
        {context.saferThan} of the {context.totalRanked} seats with a published margin.
      </p>
    </section>
  );
}
