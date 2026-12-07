import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import EmailCapture from "@/components/EmailCapture";
import PageHero from "@/components/PageHero";
import Portrait from "@/components/Portrait";
import Reveal from "@/components/Reveal";
import { Cite, SectionHeading, formatDate } from "@/components/ui";
import { recentResults, upcomingElections } from "@/data/elections";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import type { ElectionEvent } from "@/lib/types";

/** A round photographic plate, sized and ruled to match Portrait. */
function ResultPhoto({ slug, alt }: { slug: PhotoSlug; alt: string }) {
  const photo = getPhoto(slug);
  if (!photo) return null;

  return (
    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full bg-paper-sunk">
      <Image
        src={photo.file}
        alt={alt}
        width={112}
        height={112}
        sizes="112px"
        className="h-full w-full object-cover"
        style={{ objectPosition: photo.position }}
      />
      <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-[color:var(--rule)]" />
    </div>
  );
}

export const metadata: Metadata = {
  title: "Elections",
  description:
    "The UK election calendar: the next general election deadline, scheduled local and devolved contests, and the by-elections that have already reshaped this Parliament.",
};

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

export default function ElectionsPage() {
  const pollingDays = byPollingDay(upcomingElections);

  return (
    <>
      <PageHero
        photo="election-count"
        alt="Sealed ballot boxes waiting to be opened at a general election count"
        eyebrow="Elections"
        title="Upcoming elections"
        standfirst="What is scheduled, what is only a deadline, and what is merely expected. The difference matters, so it is stated on every entry."
        actions={
          <>
            <Link href="/elections/by-elections" className="pill pill-light">
              Council by-elections
            </Link>
            <Link href="/constituencies" className="pill pill-ghost">
              Find your constituency
            </Link>
          </>
        }
      />

      <div className="shell py-14 sm:py-16">
        <p className="kicker">
          {pollingDays.length === 1
            ? "One polling day left in this Parliament"
            : `${pollingDays.length} polling days left in this Parliament`}
          , nearest first
        </p>

        <ol className="mt-5 border-t border-rule-strong">
          {pollingDays.map(({ date, events }) => {
            const when = parts(date);
            const away = daysUntil(date);

            return (
              <li
                key={date}
                /* Narrow: date and countdown share the top row, detail underneath.
                   Wide: all three sit on one line. */
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-6 border-b border-rule py-9 lg:grid-cols-[9rem_minmax(0,1fr)_12rem] lg:gap-x-12"
              >
                {/* The date, set large in Times rather than boxed. */}
                <div className="col-start-1 row-start-1 self-start">
                  <span className="block font-display text-[4rem] font-bold leading-[0.85] tracking-[-0.02em] tabular sm:text-[4.5rem]">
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
                  <span className="block font-display text-[3.25rem] font-bold leading-[0.85] tracking-[-0.02em] tabular sm:text-[4rem]">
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

        <section className="mt-16">
          <SectionHeading
            title="Contests that shaped this Parliament"
            standfirst="By-elections and scheduled contests since 2024: the only real-world tests of the polling picture."
          />

          <Reveal>
            <ol className="mt-4 divide-y divide-[color:var(--rule)]">
              {recentResults.map((result) => (
                <li
                  key={result.name}
                  className="reveal-item flex flex-col gap-5 py-8 sm:flex-row sm:gap-8"
                >
                  <figure className="m-0 shrink-0 sm:w-32">
                    {result.image.kind === "portrait" ? (
                      <Portrait slug={result.image.slug} name={result.image.name} size="lg" />
                    ) : (
                      <ResultPhoto slug={result.image.slug} alt={result.image.alt} />
                    )}
                    <figcaption className="mt-2 max-w-32 text-[0.72rem] leading-snug text-ink-faint">
                      {result.image.caption}
                    </figcaption>
                  </figure>

                  <div className="min-w-0">
                    <p className="text-[0.78rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
                      {formatDate(result.date)}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl leading-snug tracking-[-0.01em] sm:text-[1.9rem]">
                      {result.headline}
                    </h3>
                    <p className="mt-1 text-[0.85rem] font-semibold uppercase tracking-[0.06em] text-ink-soft">
                      {result.name}
                    </p>
                    <p className="mt-3 max-w-3xl text-[1rem] leading-relaxed text-ink-soft sm:text-[1.05rem]">
                      {result.detail}
                    </p>
                    <p className="mt-3 text-[0.8rem]">
                      <Cite source={result.source} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>

          <EmailCapture
            className="mt-12"
            reason="Elections and polling"
            heading="Know the moment the numbers move"
            blurb="The rolling poll average, by-elections as they are called, and what the results mean locally and nationally, in one email each morning."
          />
        </section>
      </div>
    </>
  );
}
