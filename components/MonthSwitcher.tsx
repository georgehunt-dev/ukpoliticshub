"use client";

import { useState } from "react";
import Segmented, { type Segment } from "@/components/Segmented";

/**
 * The months that have a polling day in them, one at a time: a segmented row
 * of only those months, and under it the month picked.
 *
 * Every month is rendered on the server, so the whole calendar is in the HTML
 * for search engines and for a reader without JavaScript (the layout's
 * `<noscript>` block shows every `[data-tab-panel]` and hides the row, which
 * carries `data-policy-js`).
 *
 * When the month changes, the new one comes in from the side it lies on: a
 * later month from the right, an earlier one from the left. Only transform
 * and opacity move, on `--spring`; under Reduce Motion it dissolves
 * (`.month-in-*` in globals.css).
 */
export default function MonthSwitcher({
  months,
  panels,
  label,
  note,
}: {
  months: Segment[];
  /** One rendered month per entry in `months`, in the same order. */
  panels: React.ReactNode[];
  label: string;
  /** A quiet line under the row, such as how far ahead the calendar runs. */
  note?: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev" | null>(null);

  const choose = (id: string) => {
    const next = months.findIndex((month) => month.id === id);
    if (next < 0 || next === index) return;
    setDirection(next > index ? "next" : "prev");
    setIndex(next);
  };

  return (
    <div>
      {months.length > 1 ? (
        <div data-policy-js className="mb-2">
          <Segmented options={months} value={months[index].id} onChange={choose} label={label} />
        </div>
      ) : null}
      {note ? <p className="mb-8 text-[0.92rem] leading-relaxed text-ink-faint">{note}</p> : null}

      {/* clip, not hidden: a panel sliding in must not widen the page on a
          phone, and clip makes no scroll container. */}
      <div className="[overflow-x:clip]">
        {panels.map((panel, i) => (
          <div
            key={months[i].id}
            id={`month-${months[i].id}`}
            role="region"
            aria-label={typeof months[i].label === "string" ? months[i].label : months[i].title}
            data-tab-panel={i === index ? "on" : "off"}
            className={`scroll-mt-28 ${i === index && direction ? `month-in-${direction}` : ""}`}
          >
            {panel}
          </div>
        ))}
      </div>
    </div>
  );
}
