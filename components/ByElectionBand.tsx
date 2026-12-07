import Link from "next/link";
import FaintFlag from "@/components/FaintFlag";
import Reveal from "@/components/Reveal";
import ElectionCountdown from "@/components/ElectionCountdown";
import { type BandState, bandState, candidateCount, londonToday } from "@/lib/byelections";

/**
 * The by-election band on the front page.
 *
 * It appears only when there is something live: a poll still to close, or one
 * that closed inside the last few days. The rest of the time it renders
 * nothing at all rather than leaving a dead strip on the page.
 *
 * Server-rendered apart from the clock, so the councils, the wards and the
 * candidate counts are all in the HTML.
 */

const DAY = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

function Flag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-oxblood px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[color:var(--paper)]">
      {children}
    </span>
  );
}

/** "Voting today" on the day itself, "Voting Thursday" while it is this week,
 *  otherwise "Polls open soon". The day is the UK's, not the server's. */
function flagFor(state: Extract<BandState, { kind: "counting-down" }>, now: Date): string {
  if (londonToday(now) === state.day.date) return "Voting today";
  const days = Math.ceil(
    (new Date(state.closesAt).getTime() - now.getTime()) / 86_400_000
  );
  if (days <= 7) {
    return `Voting ${new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      timeZone: "UTC",
    }).format(new Date(`${state.day.date}T12:00:00Z`))}`;
  }
  return "Polls open soon";
}

export default function ByElectionBand() {
  const now = new Date();
  const state = bandState(now);
  if (state.kind === "none") return null;

  const day = state.day;
  const date = new Date(`${day.date}T12:00:00Z`);
  const seats = day.ballots.reduce((sum, ballot) => sum + ballot.seats, 0);
  const candidates = candidateCount(day);
  const index = `/elections/by-elections`;

  return (
    <section className="frame pt-2 lg:pt-8">
      <div className="sheet bg-ink px-6 py-10 text-[color:var(--paper)] sm:px-10 sm:py-12 lg:px-12">
        <FaintFlag />
        <Reveal className="reveal-kids grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-12">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <Flag>
                {state.kind === "counting-down"
                  ? flagFor(state, now)
                  : state.kind === "counting"
                    ? "Counting under way"
                    : "Results"}
              </Flag>
              <h2 className="font-display text-[2rem] leading-none tracking-[-0.02em] sm:text-[2.4rem]">
                Election countdown
              </h2>
            </div>

            <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-[color:var(--paper)]/88 sm:text-[1.15rem]">
              {seats === 1 ? "One council seat is" : `${seats} council seats are`} being contested
              on {DAY.format(date)}, with {candidates} candidates standing across{" "}
              {day.ballots.length === 1 ? "one ward" : `${day.ballots.length} wards`}.
            </p>

            <ul className="mt-5 grid gap-x-10 gap-y-2.5 sm:grid-cols-2">
              {day.ballots.map((ballot) => (
                <li key={ballot.slug} className="border-t border-white/20 pt-2">
                  <Link
                    href={`/elections/${ballot.slug}`}
                    className="group flex items-baseline justify-between gap-3"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-display text-[1.35rem] leading-tight underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-[color:var(--paper)]/60 sm:text-[1.5rem]">
                        {ballot.ward}
                      </span>
                      <span className="block truncate text-[0.78rem] text-[color:var(--paper)]/60">
                        {ballot.council}
                        {ballot.result ? ` · ${ballot.result.party} hold or gain` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-[0.78rem] tabular text-[color:var(--paper)]/60">
                      {ballot.candidates.length}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mt-5">
              <Link href={index} className="pill pill-ghost pill-sm">
                Every candidate, ward by ward <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>

          <div className="lg:pt-1">
            {state.kind === "counting-down" ? (
              <ElectionCountdown closesAt={state.closesAt} href={index} />
            ) : state.kind === "counting" ? (
              <p className="max-w-xs font-display text-xl leading-snug">
                Polls closed at 10pm. We will publish each result here once the councils declare
                them.
              </p>
            ) : (
              <p className="max-w-xs font-display text-xl leading-snug">
                Results are in. Every ward, with the full candidate list, is on the by-elections
                page.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
