"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";

export type PageTab = { id: string; label: string };

/**
 * Two or more views of one page, picked from a row of pills: the elections
 * page's "Coming up" and "Results".
 *
 * The same rules as PolicySwitcher. Every panel is rendered on the server, so
 * the whole page is in the HTML for search engines and for anyone reading
 * without JavaScript (the root layout's `<noscript>` block unhides the rest,
 * and the pills then jump to each panel). Panels are hidden by a data
 * attribute rather than `hidden`, which Tailwind pins with `!important`.
 *
 * The open tab is kept in the address as `#<id>`, so a link can open the
 * page on it: `/elections#results`.
 */
export default function PageTabs({
  tabs,
  panels,
  label,
}: {
  tabs: PageTab[];
  /** One rendered panel per tab, in the same order as `tabs`. */
  panels: React.ReactNode[];
  /** What the row of tabs chooses between, for screen readers. */
  label: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const pills = useRef<(HTMLAnchorElement | null)[]>([]);

  /* A link that lands on one of the tabs' hashes wins over an earlier pick. */
  const subscribe = useCallback(
    (notify: () => void) => {
      const onHash = () => {
        if (tabs.some((tab) => `#${tab.id}` === window.location.hash)) setPicked(null);
        notify();
      };
      window.addEventListener("hashchange", onHash);
      return () => window.removeEventListener("hashchange", onHash);
    },
    [tabs]
  );
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => ""
  );
  const fromHash = tabs.findIndex((tab) => `#${tab.id}` === hash);
  const current = picked ?? (fromHash >= 0 ? fromHash : 0);

  const choose = (index: number) => {
    setPicked(index);
    // replaceState, so the back button leaves the page rather than stepping
    // back through every tab the reader looked at.
    window.history.replaceState(null, "", `#${tabs[index].id}`);
  };

  /* Arrow keys move along the row, as in any set of tabs. */
  const onKey = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = (current + step + tabs.length) % tabs.length;
    choose(index);
    pills.current[index]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKey} className="flex flex-wrap gap-2">
        {tabs.map((tab, index) => {
          const on = index === current;
          return (
            <a
              key={tab.id}
              ref={(node) => {
                pills.current[index] = node;
              }}
              id={`${tab.id}-tab`}
              href={`#${tab.id}`}
              role="tab"
              aria-selected={on}
              aria-controls={tab.id}
              tabIndex={on ? 0 : -1}
              onClick={(event) => {
                event.preventDefault();
                choose(index);
              }}
              className={`tap inline-flex min-h-11 items-center rounded-full px-5 text-[1rem] ${
                on
                  ? "bg-ink font-bold text-[color:var(--paper)]"
                  : "font-semibold text-ink-soft shadow-[inset_0_0_0_1.5px_var(--rule-strong)] hover:text-ink"
              }`}
            >
              {tab.label}
            </a>
          );
        })}
      </div>

      {panels.map((panel, index) => (
        <div
          key={tabs[index].id}
          id={tabs[index].id}
          role="tabpanel"
          aria-labelledby={`${tabs[index].id}-tab`}
          data-tab-panel={index === current ? "on" : "off"}
          className={`scroll-mt-28 ${index === current && picked !== null ? "swap-in" : ""}`}
        >
          {panel}
        </div>
      ))}
    </div>
  );
}
