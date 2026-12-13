import Link from "next/link";
import PageTabs from "@/components/PageTabs";
import PartyEmblem from "@/components/PartyEmblem";
import { Cite, OfficialFigure, formatDate } from "@/components/ui";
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
 * The body of /immigration, design A (George, 13 Dec 2026): the figure a
 * reader came for first, with the same point in the two years before it, then
 * "The full picture" one view at a time (by year, the asylum system, the
 * parties, explained) on a segmented switcher instead of one long scroll.
 *
 * Every panel is rendered on the server (components/PageTabs.tsx), so the
 * whole page is in the HTML, and `#by-year`, `#asylum-system`, `#parties` and
 * `#explained` open it on a view. Every figure is the Home Office's own, as
 * published; the percentage beside a same-point figure is plain arithmetic on
 * the two numbers printed next to it (data/immigration.ts).
 */
export default function ImmigrationTracker() {
  const latest = crossingsByYear[crossingsByYear.length - 1];

  return (
    <section id="immigration" className="scroll-mt-24">
      {/* The figure, and the same point in earlier years */}
      <div className="grid gap-x-20 gap-y-10 lg:grid-cols-[1.05fr_1fr] lg:items-start">
        <article>
          <div className="flex flex-wrap items-center gap-3">
            <p className="kicker">{crossingsYearToDate.label}</p>
            <OfficialFigure />
          </div>
          <p className="mt-4 font-display text-[5rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[7rem] lg:text-[8rem]">
            {crossingsYearToDate.total.toLocaleString("en-GB")}
          </p>
          <p className="mt-4 text-[0.95rem] text-ink-soft">
            {latest.note ?? `Provisional, as of ${formatDate(IMMIGRATION_AS_OF)}`}.{" "}
            <Cite source={crossingsYearToDate.source} />
          </p>
        </article>

        <article>
          <ul>
            {crossingsYearToDate.comparisons.map((c) => (
              <li
                key={c.label}
                className="flex items-baseline justify-between gap-4 border-t border-rule py-3.5 last:border-b"
              >
                <span className="text-[1rem] text-ink-soft">{c.label}</span>
                <span className="flex items-baseline gap-5">
                  <span className="font-display text-[1.6rem] font-bold tabular">
                    {c.value.toLocaleString("en-GB")}
                  </span>
                  <span className="w-12 text-right text-[1rem] font-bold tabular text-ink-soft">
                    {c.change > 0 ? "+" : c.change < 0 ? "−" : ""}
                    {Math.abs(c.change)}%
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[1rem] leading-relaxed text-ink-soft">{crossingsYearToDate.note}</p>
          {crossingsYearToDate.noteSource ? (
            <p className="mt-2">
              <Cite source={crossingsYearToDate.noteSource} />
            </p>
          ) : null}
        </article>
      </div>

      {/* The full picture, one view at a time */}
      <div className="mt-14 border-t border-rule-strong pt-8 sm:mt-16">
        <PageTabs
          label="The full picture"
          head={
            <h2 className="font-display text-[2rem] leading-[1.05] tracking-[-0.02em] sm:text-[2.4rem]">
              The full picture
            </h2>
          }
          tabs={[
            { id: "by-year", label: "By year" },
            { id: "asylum-system", label: "Asylum system" },
            { id: "parties", label: "The parties" },
            { id: "explained", label: "Explained" },
          ]}
          panels={[<ByYear key="by-year" />, <Asylum key="asylum" />, <Parties key="parties" />, <Explained key="explained" />]}
        />
      </div>

      <p className="measure mt-16 border-t border-rule pt-6 text-[0.92rem] leading-relaxed text-ink-soft">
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

function ByYear() {
  const max = Math.max(...crossingsByYear.map((y) => y.total ?? 0));
  const last = crossingsByYear[crossingsByYear.length - 1].year;
  return (
    <div className="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <ul className="space-y-5">
        {crossingsByYear.map((year) => {
          const running = year.year === last;
          return (
            <li key={year.year} className="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-x-4">
              <span className="font-display text-[1.05rem] font-bold tabular text-ink-soft">{year.year}</span>
              <span className="h-3 rounded-full bg-[color:var(--paper-sunk)]">
                {year.total != null ? (
                  <span
                    className={`bar-grow block h-full rounded-full ${running ? "bg-oxblood" : "bg-ink"}`}
                    style={{ width: `${(year.total / max) * 100}%` }}
                  />
                ) : null}
              </span>
              <span className="w-[5.5rem] text-right font-display text-[1.45rem] font-bold tabular">
                {year.total != null ? year.total.toLocaleString("en-GB") : "—"}
              </span>
              {year.note ? (
                <span className="col-start-2 mt-1 text-[0.85rem] text-ink-faint">{year.note}</span>
              ) : null}
            </li>
          );
        })}
      </ul>
      <aside className="text-[0.98rem] leading-relaxed text-ink-soft lg:border-l lg:border-rule lg:pl-10">
        <p>{crossingsYearNote}</p>
        <p className="mt-4">
          <Cite source={crossingsByYearSource} />
        </p>
      </aside>
    </div>
  );
}

function Asylum() {
  return (
    <div className="mt-8 grid gap-10 sm:grid-cols-3 sm:gap-0">
      {asylumSystem.map((stat, index) => (
        <div key={stat.label} className={`${index > 0 ? "sm:border-l sm:border-rule sm:pl-8" : ""} sm:pr-8`}>
          <p className="kicker kicker-muted">{stat.label}</p>
          <p className="mt-3 font-display text-5xl font-bold leading-none tracking-[-0.02em] tabular sm:text-6xl">
            {stat.value}
          </p>
          {stat.change ? <p className="mt-2 text-[0.95rem] font-semibold text-ink-soft">{stat.change}</p> : null}
          <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">{stat.detail}</p>
          <p className="mt-3">
            <Cite source={stat.source} />
          </p>
        </div>
      ))}
    </div>
  );
}

/** In alphabetical order of the name the site uses, never by poll position. */
function Parties() {
  const rows = partyPositions
    .map((position) => ({ position, party: partyBySlug[position.party as keyof typeof partyBySlug] }))
    .filter((row) => row.party != null)
    .sort((a, b) => a.party!.shortName.localeCompare(b.party!.shortName));
  return (
    <div className="mt-8 grid gap-x-12 sm:grid-cols-2">
      {rows.map(({ position, party }) => (
        <div key={position.party} className="border-t border-rule">
          <Link href={`/parties/${party!.slug}`} className="tap group flex gap-4 py-5">
            <PartyEmblem slug={party!.slug} colour={party!.colour} size={40} className="shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-[1.4rem] leading-tight group-hover:text-oxblood">{party!.shortName}</p>
              <p className="mt-1.5 text-[1rem] leading-relaxed text-ink-soft">{position.position}</p>
            </div>
          </Link>
        </div>
      ))}
    </div>
  );
}

function Explained() {
  return (
    <div className="mt-8 grid gap-10 md:grid-cols-3">
      {plainEnglish.map((qa) => (
        <div key={qa.q} className="border-t border-rule pt-5">
          <p className="font-display text-[1.35rem] leading-snug">{qa.q}</p>
          <p className="mt-2.5 text-[1rem] leading-relaxed text-ink-soft">{qa.a}</p>
        </div>
      ))}
    </div>
  );
}
