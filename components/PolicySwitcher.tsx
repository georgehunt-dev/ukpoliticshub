"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import PolicyIcon from "@/components/PolicyIcon";
import type { PolicyArea } from "@/lib/types";

export type SwitcherArea = { id: PolicyArea; name: string; sourced: boolean };

const hashOf = (id: string) => `#policy-${id}`;

/**
 * One issue at a time, picked from an index of the ten.
 *
 * Every panel is rendered on the server and only the current one is shown, so
 * the whole platform is in the page for search engines and for anyone reading
 * without JavaScript (the root layout's `<noscript>` block unhides the rest,
 * and the index links then jump to each one). Hidden by a data attribute
 * rather than `hidden`: Tailwind's base layer pins `[hidden]` with
 * `!important`, and a layered `!important` beats the noscript override.
 *
 * The current issue is kept in the address as `#policy-<area>`, so a link can
 * open a party's page at its position on one question.
 */
export default function PolicySwitcher({
  areas,
  panels,
}: {
  areas: SwitcherArea[];
  /** One rendered panel per area, in the same order as `areas`. */
  panels: React.ReactNode[];
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLUListElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  /* A link that lands on `#policy-<area>` wins over an earlier pick, but a
     jump to some other anchor on the page (the header's "Policies" pill)
     leaves the reader's choice alone. */
  const subscribe = useCallback(
    (notify: () => void) => {
      const onHash = () => {
        if (areas.some((area) => hashOf(area.id) === window.location.hash)) setPicked(null);
        notify();
      };
      window.addEventListener("hashchange", onHash);
      return () => window.removeEventListener("hashchange", onHash);
    },
    [areas]
  );
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => ""
  );
  const fromHash = areas.findIndex((area) => hashOf(area.id) === hash);
  const current = picked ?? (fromHash >= 0 ? fromHash : 0);
  const next = (current + 1) % areas.length;

  /* Arriving on a deep link: the browser could not scroll to a panel that was
     hidden when the page loaded, so bring the switcher into view now. A pick
     from the index also writes the hash, but then `picked` is set and the
     reader is already looking at it. */
  useEffect(() => {
    if (fromHash >= 0 && picked === null) wrap.current?.scrollIntoView({ block: "start" });
  }, [fromHash, picked]);

  /* Keep the chosen chip in view in the sideways row on a phone, without
     moving the page itself. */
  useEffect(() => {
    const row = chips.current;
    const chip = row?.children[current] as HTMLElement | undefined;
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return;
    const left = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
    row.scrollTo({ left, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [current]);

  const choose = (index: number, from: "index" | "next") => {
    setPicked(index);
    window.history.replaceState(null, "", hashOf(areas[index].id));
    if (from === "next") {
      // The Next button sits under a long panel. Bring the new one's top
      // into view and hand it focus, so a screen reader starts reading it.
      const top = wrap.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) wrap.current?.scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" });
      window.requestAnimationFrame(() => panelRefs.current[index]?.focus({ preventScroll: true }));
    }
  };

  return (
    <div
      ref={wrap}
      className="mt-8 grid scroll-mt-28 gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14"
    >
      <nav aria-label="Policy areas" className="min-w-0">
        <ul
          ref={chips}
          className="-mx-[clamp(1.25rem,2.6vw,3.5rem)] flex gap-2 overflow-x-auto px-[clamp(1.25rem,2.6vw,3.5rem)] pb-1 [scrollbar-width:none] lg:sticky lg:top-[var(--header-clear)] lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {areas.map((area, index) => {
            const on = index === current;
            return (
              <li key={area.id} className="shrink-0">
                <a
                  href={hashOf(area.id)}
                  aria-current={on ? "true" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    choose(index, "index");
                  }}
                  className={`tap flex min-h-11 w-full items-center gap-2.5 whitespace-nowrap rounded-full px-4 text-left text-[0.98rem] ${
                    on
                      ? "bg-ink font-bold text-[color:var(--paper)]"
                      : `font-semibold shadow-[inset_0_0_0_1.5px_var(--rule-strong)] hover:text-ink lg:shadow-none lg:hover:bg-[color:var(--paper-sunk)] ${
                          area.sourced ? "text-ink-soft" : "text-ink-faint"
                        }`
                  }`}
                >
                  <PolicyIcon area={area.id} className="h-[17px] w-[17px] shrink-0" />
                  {area.name}
                  {area.sourced ? null : <span className="sr-only"> (no sourced position)</span>}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="min-w-0 border-t border-rule-strong pt-6 lg:border-l lg:border-t-0 lg:pl-14 lg:pt-1">
        {panels.map((panel, index) => (
          <div
            key={areas[index].id}
            id={`policy-${areas[index].id}`}
            ref={(node) => {
              panelRefs.current[index] = node;
            }}
            data-policy-panel={index === current ? "on" : "off"}
            tabIndex={-1}
            className={`outline-none ${index === current && picked !== null ? "swap-in" : ""}`}
          >
            {panel}
          </div>
        ))}

        <div data-policy-js="" className="mt-8 flex flex-wrap gap-3">
          <Link href={`/compare/${areas[current].id}`} className="pill pill-outline pill-sm">
            How all six answer on {areas[current].name.split(" & ")[0].toLowerCase()}{" "}
            <span aria-hidden="true">→</span>
          </Link>
          <button type="button" onClick={() => choose(next, "next")} className="pill pill-ink pill-sm">
            Next: {areas[next].name} <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
