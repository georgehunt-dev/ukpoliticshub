"use client";

import { useState } from "react";
import Link from "next/link";

type Option = { slug: string; name: string; colour: string; spectrum: number };

/**
 * Any two parties, head to head: two pickers and a button, in place of a
 * wall of fifteen pairing buttons nobody scrolled through on a phone.
 *
 * The button is a plain link whose address follows the pickers, so it
 * prefetches and opens like every other link on the site. The pairing pages
 * themselves are still listed in full beneath it (collapsed) and in the
 * sitemap, so nothing a search engine could reach before is lost.
 *
 * The pickers are native selects on purpose: on a phone that brings up the
 * system's own wheel, which is quicker to use than anything drawn here.
 */
export default function PairPicker({
  options,
  initial,
}: {
  options: Option[];
  /** The two to start on: the first two in the polls, set by the page. */
  initial: [string, string];
}) {
  const [a, setA] = useState(initial[0]);
  const [b, setB] = useState(initial[1]);

  const left = options.find((o) => o.slug === a) ?? options[0];
  const right = options.find((o) => o.slug === b) ?? options[1];
  const same = left.slug === right.slug;

  // Pairing pages are named left to right, the order used throughout.
  const [first, second] = left.spectrum <= right.spectrum ? [left, right] : [right, left];
  const href = `/compare/${first.slug}-vs-${second.slug}`;

  return (
    <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-3">
      <Picker label="First party" value={a} onChange={setA} options={options} colour={left.colour} />
      <span aria-hidden="true" className="font-display text-[1.1rem] italic text-ink-faint">
        vs
      </span>
      <Picker label="Second party" value={b} onChange={setB} options={options} colour={right.colour} />

      {same ? (
        <span className="col-span-3 flex min-h-12 items-center text-[0.95rem] text-ink-faint">Pick two different parties.</span>
      ) : (
        <Link href={href} className="pill pill-ink col-span-3 justify-center sm:ml-1">
          Compare {left.name} and {right.name}
        </Link>
      )}
    </div>
  );
}

function Picker({
  label,
  value,
  onChange,
  options,
  colour,
}: {
  label: string;
  value: string;
  onChange: (slug: string) => void;
  options: Option[];
  colour: string;
}) {
  return (
    <label className="relative flex min-h-12 w-full items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--ink)] sm:inline-flex sm:w-auto">
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 h-2.5 w-2.5 rounded-full sm:left-4"
        style={{ backgroundColor: colour }}
      />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="tap min-h-12 w-full min-w-0 cursor-pointer appearance-none truncate rounded-full bg-transparent py-2 pl-8 pr-8 font-display text-[1rem] font-bold text-ink sm:pl-9 sm:pr-10 sm:text-[1.15rem]"
      >
        {options.map((o) => (
          <option key={o.slug} value={o.slug}>
            {o.name}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 8"
        className="pointer-events-none absolute right-3.5 h-2 w-3 fill-none stroke-current stroke-[1.6] sm:right-4"
      >
        <path d="M1 1.5l5 5 5-5" />
      </svg>
    </label>
  );
}
