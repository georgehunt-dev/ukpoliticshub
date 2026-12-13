"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import Segmented from "@/components/Segmented";

export type PageTab = { id: string; label: string };

/**
 * Two or more views of one page, picked from a segmented control
 * (components/Segmented.tsx, whose marker slides to the pick): the elections
 * page's "Coming up" and "Results", and the four views of the Channel
 * crossings page. Arrow keys move along it there.
 *
 * The same rules as PolicySwitcher. Every panel is rendered on the server, so
 * the whole page is in the HTML for search engines and for anyone reading
 * without JavaScript (the root layout's `<noscript>` block unhides the rest,
 * and the control, which then does nothing, is hidden). Panels are hidden by a data
 * attribute rather than `hidden`, which Tailwind pins with `!important`.
 *
 * The open tab is kept in the address as `#<id>`, so a link can open the
 * page on it: `/elections#results`.
 */
export default function PageTabs({
  tabs,
  panels,
  label,
  head,
}: {
  tabs: PageTab[];
  /** One rendered panel per tab, in the same order as `tabs`. */
  panels: React.ReactNode[];
  /** What the row of tabs chooses between, for screen readers. */
  label: string;
  /** A heading set on the same line as the tabs, at the left (the crossings page). */
  head?: React.ReactNode;
}) {
  const [picked, setPicked] = useState<number | null>(null);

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

  return (
    <div>
      {head ? (
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          {head}
          {/* Hidden without JavaScript, when every panel is shown in turn. */}
          <div data-policy-js className="min-w-0 max-w-full">
            <Segmented
              label={label}
              options={tabs}
              value={tabs[current].id}
              onChange={(id) => choose(tabs.findIndex((tab) => tab.id === id))}
            />
          </div>
        </div>
      ) : (
        /* Hidden without JavaScript, when every panel is shown in turn. */
        <div data-policy-js>
          <Segmented
            label={label}
            options={tabs}
            value={tabs[current].id}
            onChange={(id) => choose(tabs.findIndex((tab) => tab.id === id))}
          />
        </div>
      )}

      {panels.map((panel, index) => (
        <div
          key={tabs[index].id}
          id={tabs[index].id}
          role="region"
          aria-label={tabs[index].label}
          data-tab-panel={index === current ? "on" : "off"}
          className={`scroll-mt-28 ${index === current && picked !== null ? "swap-in" : ""}`}
        >
          {panel}
        </div>
      ))}
    </div>
  );
}
