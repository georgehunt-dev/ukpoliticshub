"use client";

import { useLayoutEffect, useRef, useState } from "react";

export type Segment = { id: string; label: React.ReactNode; title?: string };

/**
 * A row of choices with one marker that slides to the one picked, as in the
 * segmented controls of iOS: the marker moves rather than one pill switching
 * off and another on, so the eye follows the change.
 *
 * The marker eases on `--spring` (globals.css), a critically damped spring
 * written as a CSS `linear()` curve. A transition picks up from wherever the
 * marker is, so a second tap mid-slide turns it round without a jump. Press
 * feedback lands on pointer-down (`.tap`), not on release.
 *
 * Used by Compare (the issues), Elections (the months) and Your area (what the
 * map shows), so the three pages move the same way.
 */
export default function Segmented({
  options,
  value,
  onChange,
  label,
  size = "md",
  className = "",
}: {
  options: Segment[];
  value: string;
  onChange: (id: string) => void;
  /** What the row chooses between, for screen readers. */
  label: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  /* Which ends of a row too wide for the screen have more to swipe to. */
  const [more, setMore] = useState({ start: false, end: false });
  const index = Math.max(
    0,
    options.findIndex((option) => option.id === value)
  );

  /* Measure the picked button so the marker can sit under it, and bring it
     into view when the row is wider than the screen and swipes sideways. */
  useLayoutEffect(() => {
    const measure = () => {
      const button = buttons.current[index];
      if (button) setBox({ x: button.offsetLeft, w: button.offsetWidth });
    };
    measure();
    const button = buttons.current[index];
    const scroller = row.current;
    if (button && scroller && scroller.scrollWidth > scroller.clientWidth) {
      const left = button.offsetLeft - (scroller.clientWidth - button.offsetWidth) / 2;
      scroller.scrollTo({ left, behavior: "smooth" });
    }
    const edges = () => {
      const el = row.current;
      if (!el) return;
      const start = el.scrollLeft > 2;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      setMore((was) => (was.start === start && was.end === end ? was : { start, end }));
    };
    edges();
    const observer = new ResizeObserver(() => {
      measure();
      edges();
    });
    if (scroller) {
      observer.observe(scroller);
      scroller.addEventListener("scroll", edges, { passive: true });
    }
    return () => {
      observer.disconnect();
      scroller?.removeEventListener("scroll", edges);
    };
  }, [index, options.length]);

  const onKey = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].id);
    buttons.current[next]?.focus();
  };

  return (
    <div
      ref={row}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKey}
      // Until the marker has been measured (and without JavaScript) the picked
      // choice fills itself, so it is never white on parchment; a row wider
      // than the screen fades at an end with more to swipe to.
      className={`seg ${box ? "seg-ready" : ""} ${more.start ? "seg-more-start" : ""} ${more.end ? "seg-more-end" : ""} ${size === "sm" ? "seg-sm" : ""} ${className}`}
    >
      <span
        aria-hidden
        className="seg-thumb"
        style={
          box
            ? { width: box.w, transform: `translateX(${box.x}px)`, opacity: 1 }
            : { opacity: 0 }
        }
      />
      {options.map((option, i) => {
        const on = i === index;
        return (
          <button
            key={option.id}
            ref={(node) => {
              buttons.current[i] = node;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            title={option.title}
            onClick={() => onChange(option.id)}
            className={`seg-item tap ${on ? "seg-on" : ""}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
