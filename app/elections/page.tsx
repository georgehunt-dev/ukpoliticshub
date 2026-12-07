import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import EmailCapture from "@/components/EmailCapture";
import PageHero from "@/components/PageHero";
import PageTabs from "@/components/PageTabs";
import Portrait from "@/components/Portrait";
import { Cite, formatDate } from "@/components/ui";
import { recentResults, upcomingElections } from "@/data/elections";
import { partyBySlug } from "@/data/parties";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import type { ElectionEvent } from "@/lib/types";
import { pageMeta } from "@/lib/seo";

/** A round photographic plate, sized and ruled to match a small Portrait. */
function ResultPhoto({ slug, alt }: { slug: PhotoSlug; alt: string }) {
  const photo = getPhoto(slug);
  if (!photo) return null;

  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-paper-sunk">
      <Image
        src={photo.file}
        alt={alt}
        width={48}
        height={48}
        sizes="48px"
        className="h-full w-full object-cover"
        style={{ objectPosition: photo.position }}
      />
      <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-[color:var(--rule)]" />
    </div>
  );
}

export const metadata: Metadata = pageMeta({
  title: "UK election dates and by-election results",
  description:
    "The UK election calendar: the general election deadline, the next local and devolved votes, and every by-election this Parliament, with who won.",
  path: "/elections",
});

/** Real date, so the countdowns stay correct without a redeploy. */
const TODAY = new Date().toISOString().slice(0, 10);

function daysUntil(iso: string): number {
  const target = new Date(`${iso}T00:00:00Z`).getTime();
  const now = new Date(`${TODAY}T00:00:00Z`).getTime();
  return Math.max(0, Math.round((target - now) / 86_400_000));
}

/** 1,093 is a number nobody can feel. "About 3 years" is. */
function roughly(days: number): string {
  if (days < 60) return `about ${Math.round(days / 7)} weeks`;
  if (days < 730) return `about ${Math.round(days / 30.44)} months`;
  const years = days / 365.25;
  const rounded = Math.round(years * 10) / 10;
  return `about ${rounded % 1 === 0 ? rounded.toFixed(0) : rounded.toFixed(1)} years`;
}

const CERTAINTY_LABEL: Record<string, string> = {
  scheduled: "Fixed date",
  deadline: "Latest possible date",
  expected: "Expected",
};

const CERTAINTY_CLASS: Record<string, string> = {
  scheduled: "text-ink",
  deadline: "text-[color:var(--oxblood)]",
  expected: "text-[color:var(--gold)]",
};

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function parts(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  return {
    day: date.getUTCDate(),
    month: MONTHS_SHORT[date.getUTCMonth()],
    year: date.getUTCFullYear(),
    weekday: date.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" }),
  };
}

/**
 * One card per polling day, not per contest. 6 May 2027 carries both the local
 * elections and the Northern Ireland Assembly election; listing it twice reads
 * as two separate trips to the ballot box, which is wrong.
 */
function byPollingDay(events: ElectionEvent[]): { date: string; events: ElectionEvent[] }[] {
  const days = new Map<string, ElectionEvent[]>();
  for (const event of events) {
    const existing = days.get(event.date);
    if (existing) existing.push(event);
    else days.set(event.date, [event]);
  }
  return [...days.entries()]
    .map(([date, list]) => ({ date, events: list }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Newest first: the latest contest is the one a reader is most likely after. */
const RESULTS = [...recentResults].sort((a, b) => b.date.localeCompare(a.date));

/**
 * Two tabs, so a phone opens on what is coming up rather than on a long
 * scroll through both. Results are one row each: the seat, the winner and
 * their share, drawn as a bar in the party's colour. What happened sits
 * behind a disclosure, where search engines still read it.
 */
export default function ElectionsPage() {
  const pollingDays = byPollingDay(upcomingElections);

  /* Keyed: a list of elements passed from the server needs keys like any other. */
  const comingUp = (
    <Fragment key="coming-up">
      <p className="kicker mt-8">
        {pollingDays.length === 1
          ? "One polling day left in this Parliament"
          : `${pollingDays.length} polling days left in this Parliament`}
        , nearest first
      </p>

      <ol className="mt-4 border-t border-rule-strong">
        {pollingDays.map(({ date, events }) => {
          const when = parts(date);
          const away = daysUntil(date);

          return (
            <li
              key={date}
              /* Narrow: date and countdown share the top row, detail underneath.
                 Wide: all three sit on one line. */
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-5 border-b border-rule py-7 lg:grid-cols-[9rem_minmax(0,1fr)_12rem] lg:gap-x-12 lg:py-9"
            >
              {/* The date, set large in Times rather than boxed. */}
              <div className="col-start-1 row-start-1 self-start">
                <span className="block font-display text-[3.5rem] font-bold leading-[0.85] tracking-[-0.02em] tabular sm:text-[4.5rem]">
                  {when.day}
                </span>
                <span className="mt-2 block text-[0.78rem] font-bold uppercase tracking-[0.18em]">
                  {when.month} {when.year}
                </span>
              </div>

              {/* What is actually being voted on, with the detail and the source. */}
              <div className="col-span-2 row-start-2 min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1">
                <p className="text-[0.75rem] font-bold uppercase tracking-[0.16em] text-ink-faint">
                  {when.weekday}
                  {when.weekday !== "Thursday" ? (
                    <span className="font-normal normal-case tracking-normal text-ink-faint">
                      , not a Thursday, which is the tell that this is a backstop rather than a plan
                    </span>
                  ) : null}
                </p>

                <ul className="mt-3">
                  {events.map((event) => (
                    <li
                      key={event.name}
                      className="py-4 first:pt-0 [&+li]:border-t [&+li]:border-rule"
                    >
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2 className="font-display text-2xl leading-tight tracking-[-0.01em] sm:text-[2rem]">
                          {event.name}
                        </h2>
                        <span
                          className={`text-[0.7rem] font-bold uppercase tracking-[0.14em] ${
                            CERTAINTY_CLASS[event.certainty] ?? "text-ink-soft"
                          }`}
                        >
                          {CERTAINTY_LABEL[event.certainty]}
                        </span>
                      </div>
                      <p className="mt-2 max-w-3xl text-[1rem] leading-relaxed text-ink-soft sm:text-[1.05rem]">
                        {event.detail}
                      </p>
                      <p className="mt-2.5 text-[0.8rem]">
                        <Cite source={event.source} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* The countdown, which is what most people came for. */}
              <div className="col-start-2 row-start-1 self-start text-right lg:col-start-3">
                <span className="block font-display text-[3rem] font-bold leading-[0.85] tracking-[-0.02em] tabular sm:text-[4rem]">
                  {away.toLocaleString("en-GB")}
                </span>
                <span className="mt-2 block text-[0.75rem] font-bold uppercase tracking-[0.16em] text-ink-faint">
                  days away
                </span>
                <span className="mt-1 block text-[0.9rem] text-[color:var(--oxblood)]">
                  {roughly(away)}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-8">
        <Link href="/elections/by-elections" className="pill pill-outline pill-sm">
          Council by-elections and their candidates <span aria-hidden="true">→</span>
        </Link>
      </p>
    </Fragment>
  );

  const results = (
    <div key="results" className="max-w-3xl">
      <p className="kicker mt-8">Contests since 2024, newest first</p>
      <p className="mt-2 text-[1rem] leading-relaxed text-ink-soft">
        By-elections and scheduled contests: the only real-world tests of the polling picture.
        Each bar is the winner&rsquo;s share of the vote.
      </p>

      <ol className="mt-5 border-t border-rule-strong">
        {RESULTS.map((result) => {
          const byElection = result.name.endsWith(" by-election");
          const seat = byElection ? result.name.replace(/ by-election$/, "") : result.name;
          const winner = result.winner;
          const party = winner ? partyBySlug[winner.party] : undefined;

          return (
            <li key={result.name} className="flex gap-3.5 border-b border-rule py-5 sm:gap-5">
              {result.image.kind === "portrait" ? (
                <Portrait
                  slug={result.image.slug}
                  name={result.image.name}
                  size="sm"
                  party={party?.slug}
                  accent={party?.colour}
                />
              ) : (
                <ResultPhoto slug={result.image.slug} alt={result.image.alt} />
              )}

              <div className="min-w-0 flex-1">
                <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
                  {formatDate(result.date)} · {byElection ? "By-election" : "Polling day"}
                </p>
                <h2 className="mt-1 font-display text-[1.45rem] leading-tight tracking-[-0.01em] sm:text-[1.75rem]">
                  {seat}
                </h2>

                {winner && party ? (
                  <>
                    <p className="mt-1 text-[0.95rem] text-ink-soft">
                      <span className="font-semibold text-ink">{winner.name}</span>, {party.shortName}
                    </p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <span className="h-2 flex-1 rounded-full bg-[color:var(--paper-sunk)] shadow-[inset_0_0_0_1px_var(--rule)]">
                        <span
                          className="bar-grow block h-full rounded-full"
                          style={{ width: `${winner.share}%`, backgroundColor: party.colour }}
                        />
                      </span>
                      <span className="shrink-0 font-display text-[1.5rem] font-bold leading-none tabular">
                        {winner.share}%<span className="sr-only"> of the vote</span>
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="mt-1 text-[0.95rem] text-ink-soft">{result.headline}</p>
                )}

                <details className="group mt-2">
                  <summary className="tap inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[0.9rem] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
                    What happened
                    <svg aria-hidden="true" viewBox="0 0 12 8" className="h-2 w-3 fill-none stroke-current stroke-[1.6] transition-transform group-open:rotate-180">
                      <path d="M1 1.5l5 5 5-5" />
                    </svg>
                  </summary>
                  {winner ? (
                    <p className="font-display text-[1.15rem] leading-snug">{result.headline}</p>
                  ) : null}
                  <p className="mt-1.5 text-[1rem] leading-relaxed text-ink-soft">{result.detail}</p>
                </details>
                <p className="mt-1 text-[0.8rem]">
                  <Cite source={result.source} />
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <>
      <PageHero
        photo="election-count"
        alt="Sealed ballot boxes waiting to be opened at a general election count"
        size="compact"
        eyebrow="This Parliament"
        title="UK elections"
        standfirst="Every polling day still to come, and how each contest since 2024 went."
      />

      <div className="shell pb-14 pt-8 sm:pb-16 sm:pt-10">
        <PageTabs
          label="Elections"
          tabs={[
            { id: "coming-up", label: "Coming up" },
            { id: "results", label: "Results" },
          ]}
          panels={[comingUp, results]}
        />

        <EmailCapture
          className="mt-14"
          reason="Elections and polling"
          heading="Know the moment the numbers move"
          blurb="The rolling poll average, by-elections as they are called, and what the results mean locally and nationally, in one email each morning."
        />
      </div>
    </>
  );
}
