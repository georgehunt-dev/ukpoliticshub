"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Segmented from "@/components/Segmented";
import { Cite, OfficialFigure, OurAssessment, formatDate } from "@/components/ui";
import type { Source, ThreatFactor } from "@/lib/types";

/**
 * The six assessments on /threat, one at a time (design C, George, 13 Dec 2026):
 * a row of round pictures, the three state threats and then the three
 * alliances, and the one picked opened out below as a photograph and its
 * working. On a phone a Threats | Alliances switch sits above the faces and
 * only that group's three show, so all of them fit without a sideways swipe
 * (George, 13 Dec 2026). The group shown is always the picked one's, so
 * `#nato` opens the phone on Alliances.
 *
 * Threats and alliances stay in two groups with a rule between them. They
 * share a method (weighted factors, weights summing to 100) but not a
 * meaning, and one run of six would invite the reading that a strong alliance
 * cancels out a hostile state.
 *
 * `#russia`, `#nato` and so on open the page on that one. Every factor's
 * evidence and sources are a tap away; the full page for each, with its live
 * coverage and its score history, is still /threat/<slug>.
 */

export type PickerItem = {
  slug: string;
  name: string;
  kind: "threat" | "partnership";
  summary: string;
  standfirst: string;
  score: number;
  band: { label: string; note: string };
  assessedOn: string;
  factors: ThreatFactor[];
  official?: { label: string; detail: string; source: Source };
  dispute?: { text: string; source?: Source };
  photo: { file: string; position?: string; alt: string; credit: string } | null;
};

function alarming(item: PickerItem) {
  return item.kind === "threat" && item.score >= 60;
}

function Face({
  item,
  selected,
  onPick,
}: {
  item: PickerItem;
  selected: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      id={`face-${item.slug}`}
      aria-selected={selected}
      aria-controls="state-panel"
      tabIndex={selected ? 0 : -1}
      onClick={onPick}
      className="tap group flex w-full flex-col items-center text-center sm:w-[7.25rem]"
    >
      <span
        className={`relative block h-[4.5rem] w-[4.5rem] overflow-hidden rounded-full bg-ink transition-shadow sm:h-[4.75rem] sm:w-[4.75rem] ${
          selected
            ? "shadow-[0_0_0_3px_var(--paper),0_0_0_5px_var(--ink)]"
            : "opacity-85 group-hover:opacity-100"
        }`}
      >
        {item.photo ? (
          <Image
            src={item.photo.file}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
            style={{ objectPosition: item.photo.position }}
          />
        ) : null}
      </span>
      <span
        className={`mt-2.5 text-[0.86rem] leading-tight sm:text-[0.95rem] ${
          selected ? "font-bold text-ink" : "font-semibold text-ink-soft"
        }`}
      >
        {item.name}
      </span>
      <span
        className={`mt-1 font-display text-[1.05rem] font-bold leading-none tabular sm:text-[1.2rem] ${
          alarming(item) ? "text-oxblood" : "text-ink"
        }`}
      >
        {item.score}
      </span>
    </button>
  );
}

/** `highIsBad` is false for an alliance, where a high score is no warning. */
function Factor({ factor, highIsBad }: { factor: ThreatFactor; highIsBad: boolean }) {
  return (
    <li>
      <details className="group">
        <summary className="tap flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[1.12rem] leading-snug sm:text-[1.2rem]">
              {factor.name}
            </span>
            <span className="mt-0.5 block text-[0.8rem] text-ink-faint">Weight {factor.weight}%</span>
          </span>
          <span
            aria-hidden="true"
            className="hidden h-1.5 w-28 shrink-0 rounded-full bg-ink/[0.08] sm:block lg:w-40"
          >
            <span
              className="block h-full rounded-full"
              style={{
                width: `${factor.score}%`,
                background: highIsBad && factor.score >= 60 ? "var(--oxblood)" : "var(--ink)",
              }}
            />
          </span>
          <span className="w-9 shrink-0 text-right font-display text-[1.45rem] font-bold leading-none tabular">
            {factor.score}
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-[1.1rem] text-ink-faint transition-transform group-open:rotate-90"
          >
            ›
          </span>
        </summary>
        <div className="pb-5">
          <p className="text-[0.98rem] leading-relaxed text-ink-soft">{factor.evidence}</p>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {factor.sources.map((source) => (
              <li key={source.url}>
                <Cite source={source} />
              </li>
            ))}
          </ul>
        </div>
      </details>
    </li>
  );
}

export default function StatesPicker({
  threats,
  alliances,
}: {
  threats: PickerItem[];
  alliances: PickerItem[];
}) {
  const all = [...threats, ...alliances];
  const [slug, setSlug] = useState(all[0].slug);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const open = () => {
      const hash = window.location.hash.slice(1);
      if (!all.some((item) => item.slug === hash)) return false;
      setSlug(hash);
      return true;
    };
    // Arriving on #iran, say: bring the row of faces into view, as a link to an
    // id would, since the faces carry face-<slug> rather than the bare slug.
    if (open()) row.current?.scrollIntoView({ block: "start" });
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
    // `all` comes from the server and never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (next: string, focus = false) => {
    setSlug(next);
    window.history.replaceState(null, "", `#${next}`);
    // After the render: on a phone the face may be in the group not yet shown.
    if (focus) requestAnimationFrame(() => document.getElementById(`face-${next}`)?.focus());
  };

  const onKey = (event: React.KeyboardEvent) => {
    const index = all.findIndex((item) => item.slug === slug);
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step) {
      event.preventDefault();
      pick(all[(index + step + all.length) % all.length].slug, true);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      pick(all[event.key === "Home" ? 0 : all.length - 1].slug, true);
    }
  };

  const item = all.find((entry) => entry.slug === slug) ?? all[0];
  const isThreat = item.kind === "threat";
  /* A group the picked one is not in: on a phone, hidden until switched to. */
  const away = (kind: PickerItem["kind"]) => (item.kind === kind ? "" : "hidden sm:block");

  return (
    <section aria-label="Our six assessments" className="scroll-mt-24">
      <div className="mb-6 sm:hidden">
        <Segmented
          label="Threats or alliances"
          options={[
            { id: "threat", label: "Threats" },
            { id: "partnership", label: "Alliances" },
          ]}
          value={item.kind}
          onChange={(kind) => {
            if (kind !== item.kind) pick((kind === "threat" ? threats : alliances)[0].slug);
          }}
        />
      </div>
      <div
        ref={row}
        role="tablist"
        style={{ scrollMarginTop: "6rem" }}
        aria-label="Pick a state or an alliance"
        onKeyDown={onKey}
        className="flex items-stretch gap-x-10 gap-y-6 sm:flex-wrap"
      >
        <div className={`w-full sm:w-auto ${away("threat")}`}>
          <p className="kicker hidden sm:block">State threats</p>
          <div className="grid grid-cols-3 gap-1 sm:mt-4 sm:flex sm:gap-2">
            {threats.map((entry) => (
              <Face key={entry.slug} item={entry} selected={entry.slug === slug} onPick={() => pick(entry.slug)} />
            ))}
          </div>
        </div>
        <span aria-hidden="true" className="hidden w-px self-stretch bg-[color:var(--rule-strong)] lg:block" />
        <div className={`w-full sm:w-auto ${away("partnership")}`}>
          <p className="kicker kicker-muted hidden sm:block">Alliances</p>
          <div className="grid grid-cols-3 gap-1 sm:mt-4 sm:flex sm:gap-2">
            {alliances.map((entry) => (
              <Face key={entry.slug} item={entry} selected={entry.slug === slug} onPick={() => pick(entry.slug)} />
            ))}
          </div>
        </div>
      </div>

      <div
        key={item.slug}
        id="state-panel"
        role="tabpanel"
        aria-labelledby={`face-${item.slug}`}
        className="swap-in mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      >
        {/* The picture, with the score on it. */}
        <div className="relative isolate flex min-h-[20rem] flex-col justify-end overflow-hidden rounded-[1.75rem] bg-ink p-6 text-white sm:min-h-[26rem] sm:p-8 lg:sticky lg:top-28 lg:min-h-[30rem] lg:self-start">
          {item.photo ? (
            <>
              <Image
                src={item.photo.file}
                alt={item.photo.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="-z-10 object-cover"
                style={{ objectPosition: item.photo.position }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10"
                style={{ background: "linear-gradient(to bottom, rgba(8,16,32,0.15) 30%, rgba(8,16,32,0.9) 100%)" }}
              />
              <span className="absolute right-5 top-4 text-[0.72rem] text-white/75">Photo: {item.photo.credit}</span>
            </>
          ) : null}
          <p className="kicker kicker-light">
            Our assessment · <span className="whitespace-nowrap">{formatDate(item.assessedOn)}</span>
          </p>
          <h2 className="mt-2 font-display text-[2.6rem] leading-none tracking-[-0.02em] sm:text-[3.2rem]">
            {item.name}
          </h2>
          <p className="mt-3 flex items-baseline gap-3">
            <span
              className={`font-display text-[3.6rem] font-bold leading-none tabular sm:text-[4.5rem] ${
                alarming(item) ? "text-[#ff8d9e]" : ""
              }`}
            >
              {item.score}
            </span>
            <span className="font-display text-[1.4rem] text-white/70">/100</span>
            <span className="kicker kicker-light ml-1">{item.band.label}</span>
          </p>
          <p className="mt-3 max-w-md text-[1.02rem] leading-relaxed text-white/90">{item.summary}</p>
        </div>

        {/* The working. */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="kicker">The working</p>
            <OurAssessment />
          </div>
          <h3 className="mt-2 font-display text-[1.8rem] leading-tight sm:text-[2.1rem]">
            {item.factors.length} questions, weighted
          </h3>
          <p className="mt-2 text-[0.98rem] leading-relaxed text-ink-soft">
            {isThreat ? "Higher is worse." : "Higher is better."} {item.band.note} Tap a question for the
            evidence and its sources.
          </p>

          <ol className="mt-4 divide-y divide-[color:var(--rule)] border-y border-rule">
            {item.factors.map((factor) => (
              <Factor key={factor.name} factor={factor} highIsBad={isThreat} />
            ))}
          </ol>

          {item.official ? (
            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-2">
                <OfficialFigure />
                <p className="text-[0.95rem] font-semibold">{item.official.label}</p>
              </div>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{item.official.detail}</p>
              <div className="mt-1.5">
                <Cite source={item.official.source} />
              </div>
            </div>
          ) : null}

          {item.dispute ? (
            <div className="mt-6">
              <p className="kicker">Disputed</p>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{item.dispute.text}</p>
              {item.dispute.source ? (
                <div className="mt-1.5">
                  <Cite source={item.dispute.source} />
                </div>
              ) : null}
            </div>
          ) : null}

          <p className="mt-6">
            <Link href={`/threat/${item.slug}`} className="pill pill-outline pill-sm">
              {item.name}: live coverage and score history <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
