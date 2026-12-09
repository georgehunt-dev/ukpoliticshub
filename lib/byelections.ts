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

/** One candidate's line in a recorded count. */
export type BallotCount = {
  name: string;
  party: string;
  partySlug: string | null;
  /** Null for every candidate, or for none: a count is printed whole or not at all. */
  votes: number | null;
  elected: boolean;
};

export type BallotResult = {
  /** The elected candidate with the most votes (the only one, for one seat). */
  winner: string;
  party: string;
  partySlug: string | null;
  /** The winner's lead over the runner-up, for a one-seat count with votes. */
  majority: number | null;
  turnoutPct: number | null;
  /** Every candidate, most votes first. Absent on a result typed in by hand. */
  counts?: BallotCount[];
  /** Set when the result came from Democracy Club's export, so a rerun may refresh it. */
  origin?: "democracy-club";
  source: { label: string; url: string };
};

export type Ballot = {
  id: string;
  slug: string;
  council: string;
  ward: string;
  seats: number;
  candidates: Candidate[];
  /** Null until the count is recorded whole. Never estimated. */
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

/** "Conservative and Unionist Party" reads as "Conservative" in a sentence. */
export function shortParty(party: string): string {
  return party
    .replace(/^Conservative and Unionist Party$/, "Conservative")
    .replace(/^Labour Party$/, "Labour")
    .replace(/^Labour and Co-operative Party$/, "Labour Co-op")
    .replace(/^Liberal Democrats$/, "Lib Dem")
    .replace(/^Green Party$/, "Green")
    .replace(/^Scottish National Party \(SNP\)$/, "SNP");
}

/** "won by Labour", "won by an independent": for one-line lists. */
export function wonBy(result: BallotResult): string {
  return /^independent$/i.test(result.party) ? "won by an independent" : `won by ${shortParty(result.party)}`;
}

/** True when the count carries every candidate's votes. */
export function hasVotes(result: BallotResult): boolean {
  return Boolean(result.counts?.length) && result.counts!.every((count) => count.votes != null);
}

/** One candidate nominated for one seat: elected without a poll. */
export function wasUnopposed(ballot: Ballot): boolean {
  return Boolean(ballot.result) && ballot.seats === 1 && (ballot.result!.counts?.length ?? ballot.candidates.length) === 1;
}

const votesFmt = new Intl.NumberFormat("en-GB");

/**
 * The result in one sentence, for the page's standfirst, its description and
 * the text that goes with a share. Only says what the recorded count says.
 */
export function resultLine(ballot: Ballot): string | null {
  const result = ballot.result;
  if (!result) return null;
  const named = (name: string, party: string) => `${name} (${shortParty(party)})`;
  if (wasUnopposed(ballot)) {
    return `${named(result.winner, result.party)} was the only candidate nominated, so was elected without a poll.`;
  }
  const elected = result.counts?.filter((count) => count.elected) ?? [];
  if (elected.length > 1) {
    const names = elected.map((count) => named(count.name, count.party));
    return `${names.slice(0, -1).join(", ")} and ${names.at(-1)} won the ${["", "", "two", "three", "four"][ballot.seats] ?? ballot.seats} seats.`;
  }
  const runnerUp = result.counts?.find((count) => !count.elected);
  if (result.majority != null && runnerUp) {
    const votes = `${votesFmt.format(result.majority)} ${result.majority === 1 ? "vote" : "votes"}`;
    return `${named(result.winner, result.party)} won by ${votes} over ${named(runnerUp.name, runnerUp.party)}.`;
  }
  return `${named(result.winner, result.party)} won.`;
}
