import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { SectionHeading } from "@/components/ui";
import { getParty } from "@/data/parties";
import {
  ballotStatus,
  BYELECTION_SOURCE,
  candidateCount,
  daysUntil,
  POLLING_DAYS,
  POLLING_STATION_FINDER,
  pollsCloseAt,
  shortParty,
  type Ballot,
  type PollingDay,
} from "@/lib/byelections";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "UK council by-elections: dates, candidates and results",
  description:
    "Every upcoming UK council by-election, with every candidate standing and their party, from the councils' own nominations, and the past ones.",
  path: "/elections/by-elections",
});

/** Kept fresh without a redeploy: nominations and dates both move. */
export const revalidate = 3600;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const partyName = (party: string) =>
  /^independent$/i.test(party) ? "Independent" : shortParty(party).replace(/ - .*$/, "");
const colourOf = (slug: string | null | undefined) => (slug && getParty(slug)?.colour) || "var(--rule-strong)";
const votes = new Intl.NumberFormat("en-GB");
/** Polling days of results shown open; older ones fold away. */
const RECENT_DAYS = 2;

/** Parsed at noon UTC so the day never slips across midnight. */
const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
const fmt = (iso: string, options: Intl.DateTimeFormatOptions) =>
  day(iso).toLocaleDateString("en-GB", { timeZone: "Europe/London", ...options });

function inDays(n: number): string {
  if (n <= 0) return "Today";
  if (n === 1) return "Tomorrow";
  return `In ${n} days`;
}

/**
 * The page used to be a heading per polling day and a list of names. It is now
 * set like the elections calendar: the date large in the margin, each ward a
 * line with its parties as coloured dots, and every result ruled in the
 * winner's colour (George, 12 Dec 2026: "it's basically just text right now").
 */
export default function ByElectionsPage() {
  const now = new Date();
  /* Coming up (and today's, until polls close), soonest first; then the
     past, newest first. Past pages are kept: Google goes on showing them for
     months, and a by-election page that answers 404 is a dead end. */
  const days = [...POLLING_DAYS]
    .filter((d) => pollsCloseAt(d.date) > now)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = [...POLLING_DAYS]
    .filter((d) => pollsCloseAt(d.date) <= now)
    .sort((a, b) => b.date.localeCompare(a.date));
  const wards = days.reduce((sum, d) => sum + d.ballots.length, 0);
  const candidates = days.reduce((sum, d) => sum + candidateCount(d), 0);
  const next = days[0];

  return (
    <>
      <PageHero
        photo="polling-station-kent"
        alt="A Polling Station sign pointing the way in, outside a polling place in Minster-in-Thanet, Kent"
        size="compact"
        eyebrow="Elections"
        title="Council by-elections"
        titleClassName="text-[2.2rem] sm:text-5xl lg:text-[3.4rem]"
        standfirst="Every ward going to the polls, with every candidate, from the councils' own published nominations."
      />

      <div className="shell pb-6 pt-8 sm:pb-8 sm:pt-10">
        {next ? (
          <NextUp next={next} wards={wards} candidates={candidates} pollingDays={days.length} now={now} />
        ) : (
          <p className="measure text-[1.05rem] leading-relaxed text-ink-soft">
            No council by-elections are on our calendar yet. This page fills again as soon as councils publish
            their notices.
          </p>
        )}

        {days.length ? (
          <section className="mt-12 sm:mt-14">
            <SectionHeading eyebrow="Coming up" title="Polling days ahead" />
            <div className="mt-6">
              {days.map((d) => (
                <DayBlock key={d.date} pollingDay={d} now={now} />
              ))}
            </div>
          </section>
        ) : null}

        {past.length ? (
          <section className="mt-14 sm:mt-16">
            <SectionHeading
              eyebrow="Polls closed"
              title="Results"
              standfirst="Each ward ruled in the winner's colour, with the majority where the count records one."
            />
            <div className="mt-6">
              {past.slice(0, RECENT_DAYS).map((d) => (
                <DayBlock key={d.date} pollingDay={d} now={now} held />
              ))}
            </div>
            {/* Older days fold away: on a phone every result open ran to ten
                screens. Still in the page, so search engines and Find see them. */}
            {past.length > RECENT_DAYS ? (
              <details className="group/more border-t border-rule-strong">
                <summary className="tap flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-[1.3rem] leading-tight">
                    Earlier results{" "}
                    <span className="font-sans text-[0.95rem] text-ink-soft">
                      {plural(past.slice(RECENT_DAYS).reduce((sum, d) => sum + d.ballots.length, 0), "ward")}, since{" "}
                      {fmt(past.at(-1)!.date, { day: "numeric", month: "long" })}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-ink-faint transition-transform group-open/more:rotate-180">
                    ↓
                  </span>
                </summary>
                {past.slice(RECENT_DAYS).map((d) => (
                  <DayBlock key={d.date} pollingDay={d} now={now} held />
                ))}
              </details>
            ) : null}
          </section>
        ) : null}

        <footer className="mt-12 border-t border-rule pt-5">
          <p className="measure text-[0.92rem] leading-relaxed text-ink-soft">
            Dates, candidates and results come from{" "}
            <a href={BYELECTION_SOURCE.url} target="_blank" rel="noopener noreferrer" className="link-underline font-medium">
              {BYELECTION_SOURCE.label}
            </a>
            , against each council&rsquo;s published statement of persons nominated. A ward is listed only once
            nominations have closed: before then the list can still change, and a provisional list of candidates is
            not something we will print.
          </p>
        </footer>
      </div>
    </>
  );
}

/* ── The next polling day, large, and the tally ahead ─────────────────────── */

function NextUp({
  next,
  wards,
  candidates,
  pollingDays,
  now,
}: {
  next: PollingDay;
  wards: number;
  candidates: number;
  pollingDays: number;
  now: Date;
}) {
  const n = daysUntil(next.date, now);
  const where = next.ballots.map((b) => b.ward);
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
      <div className="flex items-start gap-5 sm:gap-7">
        <p className="shrink-0 text-center">
          <span className="block font-display text-[4.2rem] font-bold leading-[0.85] tracking-[-0.03em] sm:text-[5.4rem]">
            {Math.max(n, 0)}
          </span>
          <span className="mt-2 block text-[0.92rem] text-ink-soft">{n === 1 ? "day to go" : "days to go"}</span>
        </p>
        <div className="min-w-0 pt-1">
          <p className="flex items-center gap-2 text-[0.74rem] font-bold uppercase tracking-[0.16em] text-ink">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-oxblood" />
            Next polling day
          </p>
          <p className="mt-2 font-display text-[1.9rem] font-bold leading-tight tracking-[-0.01em] sm:text-[2.5rem]">
            {fmt(next.date, { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <p className="mt-1.5 text-[1rem] text-ink-soft">
            {where.length === 1
              ? `${where[0]}, ${next.ballots[0].council}`
              : `${where.slice(0, 2).join(", ")}${where.length > 2 ? ` and ${plural(where.length - 2, "other ward")}` : ""}`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-x-10 gap-y-5">
        <Figure value={wards} label={wards === 1 ? "ward" : "wards"} />
        <Figure value={candidates} label="candidates" />
        <Figure value={pollingDays} label={pollingDays === 1 ? "polling day" : "polling days"} />
        <a
          href={POLLING_STATION_FINDER.url}
          target="_blank"
          rel="noopener noreferrer"
          className="pill pill-outline pill-sm"
        >
          Find your polling station <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );
}

function Figure({ value, label }: { value: number; label: string }) {
  return (
    <p>
      <span className="block font-display text-[2.2rem] font-bold leading-none tracking-[-0.02em]">{value}</span>
      <span className="mt-1 block text-[0.84rem] text-ink-soft">{label}</span>
    </p>
  );
}

/* ── One polling day: the date in the margin, a line per ward ─────────────── */

function DayBlock({ pollingDay, now, held = false }: { pollingDay: PollingDay; now: Date; held?: boolean }) {
  const { date, ballots } = pollingDay;
  const n = daysUntil(date, now);
  return (
    <Reveal>
      <div className="grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-4 border-t border-rule-strong py-5 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-x-8 sm:py-6">
        <p className="reveal-item">
          <span className={`block font-display font-bold leading-[0.9] tracking-[-0.02em] ${held ? "text-[2.4rem] sm:text-[3rem]" : "text-[2.8rem] sm:text-[3.6rem]"}`}>
            {fmt(date, { day: "numeric" })}
          </span>
          <span className="mt-1.5 block text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
            {fmt(date, { weekday: "short" })}
            <span className="block">{fmt(date, { month: "short" })}</span>
          </span>
          <span className={`mt-1 block text-[0.78rem] font-semibold ${held ? "text-ink-faint" : "text-oxblood"}`}>
            {held ? fmt(date, { year: "numeric" }) : inDays(n)}
          </span>
        </p>
        <div className="min-w-0">
          <p className="reveal-item text-[0.74rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
            {ballots.length === 1 ? "One ward" : plural(ballots.length, "ward")}
            {held ? "" : ` · ${plural(candidateCount(pollingDay), "candidate")}`}
          </p>
          <ul className="mt-1 grid gap-x-10 lg:grid-cols-2">
            {ballots.map((ballot) => (held ? <ResultRow key={ballot.slug} ballot={ballot} date={date} now={now} /> : <WardRow key={ballot.slug} ballot={ballot} />))}
          </ul>
        </div>
      </div>
    </Reveal>
  );
}

/** A ward still to poll: its name, its council, and its parties as dots. */
function WardRow({ ballot }: { ballot: Ballot }) {
  const parties = [...new Map(ballot.candidates.map((c) => [partyName(c.party), c])).entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  );
  return (
    <li className="reveal-item border-b border-rule last:border-b-0 lg:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
      <Link href={`/elections/${ballot.slug}`} className="tap group block py-3.5">
        <span className="flex items-baseline justify-between gap-4">
          <span className="min-w-0">
            <span className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink-faint">{ballot.council}</span>
            <span className="mt-0.5 block font-display text-[1.35rem] leading-tight group-hover:text-oxblood sm:text-[1.5rem]">
              {ballot.ward}
            </span>
          </span>
          <span aria-hidden="true" className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.84rem] text-ink-soft">
          <span className="font-semibold text-ink-faint">
            {plural(ballot.candidates.length, "candidate")}
            <span className="sr-only">: {parties.map(([name]) => name).join(", ")}</span>
          </span>
          {parties.map(([name, candidate]) => (
            <span key={name} aria-hidden="true" className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: colourOf(candidate.partySlug) }} />
              {name}
            </span>
          ))}
        </span>
      </Link>
    </li>
  );
}

/** A ward that has polled: ruled in the winner's colour, with the majority. */
function ResultRow({ ballot, date, now }: { ballot: Ballot; date: string; now: Date }) {
  const result = ballot.result;
  const status = ballotStatus(date, Boolean(result), now);
  return (
    <li className="reveal-item border-b border-rule last:border-b-0 lg:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
      <Link href={`/elections/${ballot.slug}`} className="tap group flex gap-3 py-3">
        <span
          aria-hidden="true"
          className="w-1.5 shrink-0 rounded-full"
          style={{ background: result ? colourOf(result.partySlug) : "var(--rule)" }}
        />
        <span className="min-w-0 flex-1">
          <span className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink-faint">{ballot.council}</span>
          <span className="mt-0.5 block font-display text-[1.25rem] leading-tight group-hover:text-oxblood sm:text-[1.35rem]">
            {ballot.ward}
          </span>
          <span className="mt-1 block text-[0.88rem] text-ink-soft">
            {result ? (
              <>
                <span className="font-semibold text-ink">{partyName(result.party)}</span>
                {result.majority != null ? ` · majority ${votes.format(result.majority)}` : ""}
              </>
            ) : status === "counting" ? (
              "Count under way"
            ) : (
              "Result not recorded"
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}
