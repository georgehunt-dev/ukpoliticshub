"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * One subject at a time, every outlet we can count (George, 13 Dec 2026).
 *
 * The subjects are round photographs, as the states are on /threat, in order
 * of how much the press covered them; it opens on the first, so the month's
 * news picks it and not us. On a wide screen each outlet is a column, left to
 * right in the order of the newsstand above, against one line for the press
 * average. On a phone the columns lie down as bars.
 *
 * The figure is the index in lib/outlet-coverage.ts. The story counts are
 * printed with it, because a small count makes a jumpy ratio. `#covers-nhs`
 * opens it on a subject.
 */

export type CoverSubject = {
  slug: string;
  label: string;
  /** How the subject reads mid-sentence: "immigration and asylum". */
  phrase: string;
  photo: { file: string; position?: string } | null;
  rows: { id: string; stories: number; total: number; index: number }[];
};

export type CoverOutlet = {
  id: string;
  name: string;
  /** How the name reads mid-sentence: "the Daily Mail". */
  inSentence: string;
  lean: string;
};

const HASH = "covers-";
/** Too few stories to call an outlet the leader on a subject. */
const ENOUGH = 5;

export default function WhoCoversWhat({
  subjects,
  outlets,
}: {
  subjects: CoverSubject[];
  outlets: CoverOutlet[];
}) {
  const [slug, setSlug] = useState(subjects[0].slug);
  const section = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const open = () => {
      const hash = window.location.hash.slice(1);
      const wanted = hash.startsWith(HASH) ? hash.slice(HASH.length) : "";
      if (!subjects.some((s) => s.slug === wanted)) return false;
      setSlug(wanted);
      return true;
    };
    if (open()) section.current?.scrollIntoView({ block: "start" });
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
    // `subjects` comes from the server and never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (next: string, focus = false) => {
    setSlug(next);
    window.history.replaceState(null, "", `#${HASH}${next}`);
    if (focus) document.getElementById(`subject-${next}`)?.focus();
  };

  const onKey = (event: React.KeyboardEvent) => {
    const index = subjects.findIndex((s) => s.slug === slug);
    const to = {
      ArrowRight: (index + 1) % subjects.length,
      ArrowLeft: (index - 1 + subjects.length) % subjects.length,
      Home: 0,
      End: subjects.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    pick(subjects[to].slug, true);
  };

  const subject = subjects.find((s) => s.slug === slug) ?? subjects[0];
  const byId = Object.fromEntries(subject.rows.map((row) => [row.id, row]));
  const rows = outlets.filter((o) => byId[o.id]).map((outlet) => ({ outlet, ...byId[outlet.id] }));
  const max = Math.max(1.5, ...rows.map((row) => row.index));
  const leader = rows
    .filter((row) => row.stories >= ENOUGH)
    .reduce<(typeof rows)[number] | null>((best, row) => (!best || row.index > best.index ? row : best), null);
  const leans = [...new Set(rows.map((row) => row.outlet.lean))];
  const average = (1 / max) * 100;
  const times = (n: number) => `${n.toFixed(1)}×`;

  return (
    <div ref={section} style={{ scrollMarginTop: "6rem" }}>
      <div
        role="tablist"
        aria-label="Pick a subject"
        onKeyDown={onKey}
        className="grid grid-cols-5 gap-x-1 gap-y-4 lg:flex lg:justify-between"
      >
        {subjects.map((s) => {
          const on = s.slug === slug;
          return (
            <button
              key={s.slug}
              type="button"
              role="tab"
              id={`subject-${s.slug}`}
              aria-selected={on}
              aria-controls="covers-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => pick(s.slug)}
              className="tap group flex min-w-0 flex-col items-center text-center lg:w-[6rem]"
            >
              <span
                className={`relative block h-[3.4rem] w-[3.4rem] overflow-hidden rounded-full bg-ink transition-shadow sm:h-[5rem] sm:w-[5rem] lg:h-[5.75rem] lg:w-[5.75rem] ${
                  on ? "shadow-[0_0_0_3px_var(--paper),0_0_0_5px_var(--ink)]" : "opacity-85 group-hover:opacity-100"
                }`}
              >
                {s.photo ? (
                  <Image src={s.photo.file} alt="" fill sizes="160px" className="object-cover" style={{ objectPosition: s.photo.position }} />
                ) : null}
              </span>
              <span className={`mt-2 text-[0.76rem] leading-tight sm:text-[0.95rem] ${on ? "font-bold text-ink" : "font-semibold text-ink-soft"}`}>
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      <div id="covers-panel" role="tabpanel" aria-labelledby={`subject-${slug}`}>
        {leader ? (
          <p key={slug} className="swap-in mt-8 max-w-6xl text-balance font-display !font-normal text-[1.35rem] leading-[1.25] sm:text-[1.85rem]">
            Nobody gave {subject.phrase} a bigger share of their stories than{" "}
            <b>{leader.outlet.inSentence}</b>: <b>{leader.index.toFixed(1)} times</b> the press average.
          </p>
        ) : null}

        {/* Wide: a column each, in the newsstand's order. */}
        <div className="mt-8 hidden pr-20 lg:block" aria-hidden="true">
          <div className="relative flex">
            <div
              className="pointer-events-none absolute left-0 right-[-5rem] z-10 border-t-2 border-dashed border-oxblood motion-safe:transition-[top] motion-safe:duration-500"
              style={{ top: `${(1 - 1 / max) * 18}rem` }}
            >
              <span className="absolute bottom-1 right-0 text-right text-[0.68rem] font-bold uppercase leading-[1.15] tracking-[0.08em] text-oxblood">
                Press
                <br />
                average
              </span>
            </div>
            {leans.map((lean, i) => {
              const group = rows.filter((row) => row.outlet.lean === lean);
              return (
                <div key={lean} className={`min-w-0 ${i ? "border-l border-rule-strong" : ""}`} style={{ flex: group.length }}>
                  <div className="flex">
                    {group.map((row) => (
                      <div key={row.id} className="min-w-0 flex-1 text-center">
                        <div className="flex h-72 items-end justify-center border-b-2 border-ink">
                          <span
                            className={`block w-[58%] rounded-t-[7px] motion-safe:transition-[height,background-color] motion-safe:duration-500 ${
                              row.index >= 1 ? "bg-ink" : "bg-[#a9b1bf]"
                            }`}
                            style={{ height: `${Math.max((row.index / max) * 100, 1)}%` }}
                          />
                        </div>
                        <p className="mt-2.5 min-h-[2.5em] px-0.5 text-[0.8rem] font-semibold leading-tight tracking-[-0.01em] xl:min-h-0">{row.outlet.name}</p>
                        <p className="mt-1.5 font-display text-[1.5rem] font-bold leading-none tabular">{times(row.index)}</p>
                        <p className="mt-1 text-[0.78rem] text-ink-faint tabular">
                          {row.stories} of {row.total}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="kicker kicker-muted mt-3 text-center">{lean}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Phone: the same, lying down. Also what a screen reader reads at any size. */}
        <div className="mt-5 lg:sr-only">
          {leans.map((lean) => (
            <div key={lean} className="mt-5">
              <p className="kicker kicker-muted">{lean}</p>
              <ul className="mt-1.5">
                {rows
                  .filter((row) => row.outlet.lean === lean)
                  .map((row) => (
                    <li key={row.id} className="grid grid-cols-[7.4rem_minmax(0,1fr)_2.7rem] items-center gap-x-2.5 py-1">
                      <span className="min-w-0">
                        <span className="block font-display text-[0.98rem] font-bold leading-tight">{row.outlet.name}</span>
                        <span className="block text-[0.72rem] leading-tight text-ink-faint tabular">
                          {row.stories} of {row.total}
                          <span className="sr-only"> stories</span>
                        </span>
                      </span>
                      <span aria-hidden="true" className="relative block h-4">
                        <span
                          className={`block h-4 rounded-r-[5px] motion-safe:transition-[width,background-color] motion-safe:duration-500 ${
                            row.index >= 1 ? "bg-ink" : "bg-[#a9b1bf]"
                          }`}
                          style={{ width: `${Math.max((row.index / max) * 100, 1)}%` }}
                        />
                        <span className="absolute -inset-y-2.5 border-l-2 border-dashed border-oxblood" style={{ left: `${average}%` }} />
                      </span>
                      <span className="text-right font-display text-[1.1rem] font-bold tabular">
                        {times(row.index)}
                        <span className="sr-only"> the press average</span>
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          <p aria-hidden="true" className="mt-3 flex items-center gap-2 text-[0.8rem] font-semibold text-oxblood lg:hidden">
            <span className="h-4 border-l-2 border-dashed border-oxblood" /> Press average
          </p>
        </div>
      </div>
    </div>
  );
}
