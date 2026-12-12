"use client";

import { type ReactNode, useRef, useState, useSyncExternalStore } from "react";

type Side = "left" | "both" | "right";

const noop = () => () => {};

const LABELS: Record<Side, string> = { left: "Left", both: "Both sides", right: "Right" };

/**
 * The news desk's three columns. On a wide screen all three stand side by
 * side; below that, one at a time, chosen with Left, Both sides and Right.
 * Every column is rendered on the server either way, so the switch only shows
 * and hides, and a reader without JavaScript sees all three stacked.
 */
export default function NewsDeskSwitch({
  balance,
  left,
  both,
  right,
}: {
  balance: ReactNode;
  left: ReactNode;
  both: ReactNode;
  right: ReactNode;
}) {
  const [side, setSide] = useState<Side>("both");
  const columns = useRef<HTMLDivElement>(null);

  // Switching halfway down a long column starts the new one from its top.
  const choose = (next: Side) => {
    setSide(next);
    const top = columns.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) columns.current?.scrollIntoView({ block: "start" });
  };
  // False on the server, true once hydrated: columns are only hidden once the
  // switch that shows them again is working.
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false
  );

  const hide = (column: Side) => (ready && side !== column ? "max-lg:hidden" : "");

  return (
    <>
      <div className="sticky top-[var(--header-clear)] z-20 -mx-[clamp(1.25rem,2.6vw,3.5rem)] border-b border-rule bg-[color:var(--paper)]/92 px-[clamp(1.25rem,2.6vw,3.5rem)] py-3 backdrop-blur-md sm:mx-0 sm:px-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <div
            role="tablist"
            aria-label="Whose news"
            className="flex rounded-full bg-[color:var(--paper-sunk)] p-1 lg:hidden"
          >
            {(Object.keys(LABELS) as Side[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={side === key}
                onClick={() => choose(key)}
                className={`tap flex-1 whitespace-nowrap rounded-full px-5 py-2 text-[0.92rem] font-bold transition-colors ${
                  side === key ? "bg-ink text-[color:var(--paper)]" : "text-ink-soft"
                }`}
              >
                {LABELS[key]}
              </button>
            ))}
          </div>
          <div className="min-w-0 flex-1">{balance}</div>
        </div>
      </div>

      <div
        ref={columns}
        className="mt-8 grid scroll-mt-[calc(var(--header-clear)+8.5rem)] gap-10 lg:grid-cols-[1fr_1.55fr_1fr] lg:gap-9"
      >
        <section aria-label="Only on the left" className={`${hide("left")} lg:order-1`}>
          {left}
        </section>
        <section aria-label="Both sides" className={`${hide("both")} max-lg:order-first lg:order-2`}>
          {both}
        </section>
        <section aria-label="Only on the right" className={`${hide("right")} lg:order-3`}>
          {right}
        </section>
      </div>
    </>
  );
}
