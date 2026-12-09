import data from "@/data/generated/byelections.json";

/**
 * Upcoming by-elections, and the rules for when the front page carries them.
 *
 * The countdown band is only worth its place while something is actually
 * happening, so this file owns the decision about when it appears and when it
 * takes itself down. Nothing on the front page should ever be counting towards
 * a date that has passed.
 */

export type Candidate = {
  name: string;
  party: string;
  /** Our own page for that party, where we publish one. */
  partySlug: string | null;
};

export type BallotResult = {
  winner: string;
  party: string;
  partySlug: string | null;
  majority: number | null;
  turnoutPct: number | null;
  source: { label: string; url: string };
};

export type Ballot = {
  id: string;
  slug: string;
  council: string;
  ward: string;
  seats: number;
  candidates: Candidate[];
  /** Null until a human enters it. Never scraped, never estimated. */
  result: BallotResult | null;
  source: { label: string; url: string };
};

export type PollingDay = { date: string; ballots: Ballot[] };

export const POLLING_DAYS = data.days as PollingDay[];
export const BYELECTIONS_FETCHED_AT = data.fetchedAt as string;

export const BYELECTION_SOURCE = {
  label: "Democracy Club, candidates and elections database",
  url: "https://democracyclub.org.uk/",
};

/**
 * Polls close at 22:00 UK time on polling day: 21:00 UTC in British Summer
 * Time, 22:00 UTC in winter. By-elections are held in both, so the offset is
 * read for the day itself rather than assumed.
 */
export function pollsCloseAt(date: string): Date {
  const noon = new Date(`${date}T12:00:00Z`);
  const londonHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(noon)
  );
  const offset = londonHour - 12;
  return new Date(`${date}T${String(22 - offset).padStart(2, "0")}:00:00Z`);
}

/** Today's date in the UK, as YYYY-MM-DD. */
export function londonToday(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(now);
}

/** How long a finished contest stays on the front page before it comes down. */
const RESULTS_WINDOW_DAYS = 5;

export type BandState =
  | { kind: "none" }
  /** Polls are still to close: show the clock. */
  | { kind: "counting-down"; day: PollingDay; closesAt: string }
  /** Polls have closed and no result has been entered yet. */
  | { kind: "counting"; day: PollingDay }
  /** At least one result is in. */
  | { kind: "results"; day: PollingDay };

/**
 * Which polling day, if any, the front page should carry.
 *
 * Takes the time as an argument rather than reading the clock, so a page can
 * decide this on the server and a component can re-decide it in the browser
 * without the two disagreeing.
 */
export function bandState(now: Date = new Date()): BandState {
  const upcoming = POLLING_DAYS.filter((day) => pollsCloseAt(day.date) > now).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  if (upcoming.length) {
    const day = upcoming[0];
    return { kind: "counting-down", day, closesAt: pollsCloseAt(day.date).toISOString() };
  }

  // Nothing ahead: look back for a poll still inside its results window.
  const recent = POLLING_DAYS.filter((day) => {
    const closed = pollsCloseAt(day.date).getTime();
    return closed <= now.getTime() && now.getTime() - closed < RESULTS_WINDOW_DAYS * 86_400_000;
  }).sort((a, b) => b.date.localeCompare(a.date));

  if (!recent.length) return { kind: "none" };

  const day = recent[0];
  const hasResult = day.ballots.some((ballot) => ballot.result);
  return hasResult ? { kind: "results", day } : { kind: "counting", day };
}

const bySlug = new Map<string, { ballot: Ballot; date: string }>();
for (const day of POLLING_DAYS) {
  for (const ballot of day.ballots) bySlug.set(ballot.slug, { ballot, date: day.date });
}

export function getBallot(slug: string): { ballot: Ballot; date: string } | undefined {
  return bySlug.get(slug);
}

export function allBallots(): { ballot: Ballot; date: string }[] {
  return [...bySlug.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.ballot.council.localeCompare(b.ballot.council)
  );
}

/** Contests still to be held, soonest first. */
export function upcomingBallots(now: Date = new Date()): { ballot: Ballot; date: string }[] {
  return allBallots().filter((entry) => pollsCloseAt(entry.date) > now);
}

/** How many distinct parties are standing across a polling day. */
export function partiesStanding(day: PollingDay): string[] {
  const seen = new Set<string>();
  for (const ballot of day.ballots) {
    for (const candidate of ballot.candidates) seen.add(candidate.party);
  }
  return [...seen].sort();
}

export function candidateCount(day: PollingDay): number {
  return day.ballots.reduce((sum, ballot) => sum + ballot.candidates.length, 0);
}

/** Where a reader finds their polling station: Democracy Club's own finder. */
export const POLLING_STATION_FINDER = {
  label: "Where Do I Vote?",
  url: "https://wheredoivote.co.uk/",
};

/**
 * Where one contest stands. After two days with nothing entered, "the count is
 * under way" would be false, so the page says instead that we have not
 * recorded the result and points to where it is published.
 */
export type BallotStatus = "upcoming" | "polling" | "counting" | "declared" | "unrecorded";

export function ballotStatus(date: string, hasResult: boolean, now: Date = new Date()): BallotStatus {
  if (hasResult) return "declared";
  const closes = pollsCloseAt(date).getTime();
  if (now.getTime() < closes) return londonToday(now) === date ? "polling" : "upcoming";
  return now.getTime() - closes < 2 * 86_400_000 ? "counting" : "unrecorded";
}

/** The other contests held the same day, for "also on 10 December". */
export function sameDay(date: string, slug: string): Ballot[] {
  return POLLING_DAYS.find((day) => day.date === date)?.ballots.filter((ballot) => ballot.slug !== slug) ?? [];
}

/** Whole days from today (UK) to polling day: 0 on the day itself. */
export function daysUntil(date: string, now: Date = new Date()): number {
  const today = new Date(`${londonToday(now)}T12:00:00Z`).getTime();
  return Math.round((new Date(`${date}T12:00:00Z`).getTime() - today) / 86_400_000);
}
