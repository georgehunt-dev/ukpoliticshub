import Link from "next/link";
import PartyEmblem from "@/components/PartyEmblem";
import Reveal from "@/components/Reveal";
import { Cite, OfficialFigure, SectionHeading, formatDate } from "@/components/ui";
import { partyBySlug } from "@/data/parties";
import {
  IMMIGRATION_AS_OF,
  asylumSystem,
  crossingsByYear,
  crossingsByYearSource,
  crossingsYearNote,
  crossingsYearToDate,
  partyPositions,
  plainEnglish,
  trackerCaveat,
} from "@/data/immigration";

/**
 * The body of /immigration. The page's photograph and title are the page's
 * own PageHero; this opens straight on the figure a reader came for, set as
 * large as the page's title, with the year-by-year record beside it.
 */
export default function ImmigrationTracker() {
  const maxYear = Math.max(...crossingsByYear.map((y) => y.total ?? 0));

  return (
    <section id="immigration" className="scroll-mt-24">
      <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        {/* Headline number */}
        <article className="flex flex-col border-t border-rule-strong pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="kicker">{crossingsYearToDate.label}</p>
            <OfficialFigure />
          </div>

          <p className="mt-4 font-display text-[5rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[7rem] lg:text-[8.5rem]">
            {crossingsYearToDate.total.toLocaleString("en-GB")}
          </p>
          <p className="mt-3 text-[1rem] text-ink-soft">
            Provisional, as of {formatDate(IMMIGRATION_AS_OF)}
          </p>

          <ul className="mt-7">
            {crossingsYearToDate.comparisons.map((c) => (
              <li
                key={c.label}
                className="flex items-baseline justify-between gap-4 border-t border-rule py-3"
              >
                <span className="text-[1rem] text-ink-soft">{c.label}</span>
                <span className="flex items-baseline gap-4">
                  <span className="font-display text-xl tabular text-ink-faint">
                    {c.value.toLocaleString("en-GB")}
                  </span>
                  <span
                    className={`font-display text-2xl font-bold tabular ${
                      c.change < 0 ? "text-[#1d6b3f]" : "text-oxblood"
                    }`}
                  >
                    {c.change > 0 ? "+" : ""}
                    {c.change}%
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-5 text-[1rem] leading-relaxed text-ink-soft">{crossingsYearToDate.note}</p>
          {crossingsYearToDate.noteSource ? (
            <div className="mt-2">
              <Cite source={crossingsYearToDate.noteSource} />
            </div>
          ) : null}

          <div className="mt-5 border-t border-rule pt-3">
            <Cite source={crossingsYearToDate.source} />
          </div>
        </article>

        {/* By year */}
        <article className="flex flex-col border-t border-rule-strong pt-6">
          <p className="kicker">Year by year</p>
          <h2 className="mt-2 font-display text-[2rem] leading-[1.05] tracking-[-0.02em] sm:text-[2.5rem]">
            Small boat arrivals by year
          </h2>

          <ul className="mt-7 space-y-4">
            {crossingsByYear.map((year) => (
              <li key={year.year} className="flex items-center gap-4">
                <span className="w-12 shrink-0 font-display text-lg font-bold tabular text-ink-faint">
                  {year.year}
                </span>
                <span className="h-2.5 flex-1 rounded-full bg-[color:var(--paper-sunk)]">
                  {year.total != null ? (
                    <span
                      className="block h-full rounded-full bg-ink/75"
                      style={{ width: `${(year.total / maxYear) * 100}%` }}
                    />
                  ) : null}
                </span>
                <span className="w-20 shrink-0 text-right font-display text-xl font-bold tabular">
                  {year.total != null ? year.total.toLocaleString("en-GB") : "—"}
                </span>
              </li>
            ))}
          </ul>

          <p className="mt-6 border-t border-rule pt-3 text-[0.92rem] leading-relaxed text-ink-faint">
            {crossingsYearNote}
          </p>

          <div className="mt-auto pt-4">
            <Cite source={crossingsByYearSource} />
          </div>
        </article>
      </div>

      {/* The wider system */}
      <section className="mt-16">
        <SectionHeading eyebrow="The wider system" title="The asylum system" />
        <Reveal className="mt-8 grid gap-10 sm:grid-cols-3 sm:gap-0">
          {asylumSystem.map((stat, index) => (
            <div
              key={stat.label}
              className={`reveal-item ${index > 0 ? "sm:border-l sm:border-rule sm:pl-8" : ""} sm:pr-8`}
            >
              <p className="kicker text-ink-soft">{stat.label}</p>
              <p className="mt-3 font-display text-5xl font-bold leading-none tracking-[-0.02em] tabular sm:text-6xl">
                {stat.value}
              </p>
              {stat.change ? (
                <p className="mt-2 text-[0.95rem] font-semibold text-ink-soft">{stat.change}</p>
              ) : null}
              <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">{stat.detail}</p>
              <p className="mt-3">
                <Cite source={stat.source} />
              </p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Plain English */}
      <section className="mt-16">
        <SectionHeading eyebrow="Explained" title="In plain English" />
        <Reveal className="mt-8 grid gap-10 md:grid-cols-3 md:gap-10">
          {plainEnglish.map((qa) => (
            <div key={qa.q} className="reveal-item border-t border-rule pt-5">
              <p className="font-display text-[1.35rem] leading-snug">{qa.q}</p>
              <p className="mt-2.5 text-[1rem] leading-relaxed text-ink-soft">{qa.a}</p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* What each party would do */}
      <section className="mt-16">
        <SectionHeading eyebrow="The parties" title="What each party says it would do" />
        <Reveal className="mt-8 grid gap-x-12 sm:grid-cols-2">
          {partyPositions.map((position) => {
            const party = partyBySlug[position.party as keyof typeof partyBySlug];
            if (!party) return null;
            return (
              <div key={position.party} className="reveal-item border-t border-rule">
                <Link
                  href={`/parties/${party.slug}`}
                  className="group flex gap-4 py-5 transition-colors"
                >
                  <PartyEmblem slug={party.slug} colour={party.colour} size={40} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="font-display text-[1.4rem] leading-tight group-hover:text-oxblood">
                      {party.shortName}
                    </p>
                    <p className="mt-1.5 text-[1rem] leading-relaxed text-ink-soft">
                      {position.position}
                    </p>
                  </div>
                </Link>
              </div>
            );
          })}
        </Reveal>
      </section>

      <p className="measure mt-14 border-t border-rule-strong pt-6 text-[0.95rem] leading-relaxed text-ink-soft">
        <strong className="font-semibold text-ink">On the wording:</strong> until February 2026
        the Home Office&rsquo;s statistical term was &ldquo;irregular migration&rdquo;; it now
        publishes these figures as &ldquo;illegal entry routes&rdquo;. Claiming asylum is lawful
        however someone arrived, though entering without permission can be a separate offence.
        Much of the press and several parties say &ldquo;illegal immigration&rdquo;. This page uses
        &ldquo;irregular&rdquo; in its own words, the term the statistics used when it was written,
        and keeps whichever term a source used. {trackerCaveat}
      </p>
    </section>
  );
}
