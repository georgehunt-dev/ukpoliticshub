import cropData from "@/data/generated/portrait-crops.json";
import { CONSTITUENCIES, getConstituency, type Constituency } from "@/lib/constituencies";
import { getPortrait, personSlug } from "@/lib/portraits";
import { NATIONAL, seatContext } from "@/lib/seat-context";

/**
 * What the Your area page shows beside a reader's seat: how it compares with
 * the other 649, and the seats most like it. Everything is arithmetic over the
 * 2024 results the site already holds (lib/seat-context.ts), so every figure
 * can be checked against the seats' own pages. No projection, no polling.
 *
 * The page cannot know the reader's seat when it is built (it lives in their
 * browser), so this is served by /api/seat-compare, which takes only a slug.
 */

type Crop = { x: number; y: number; w: number; h: number };
const crops = cropData.crops as Record<string, Crop>;

/** Labour and Labour (Co-op) are one party for the purpose of "like yours". */
function partyGroup(party: string | null | undefined): string {
  if (!party) return "";
  return party.startsWith("Labour") ? "Labour" : party;
}

const SPEAKER_SEAT = "chorley";

export type SeatCompare = {
  slug: string;
  name: string;
  nation: string;
  mp: {
    name: string;
    party: string | null;
    colour: string | null;
    portrait: { file: string; crop: Crop | null } | null;
  } | null;
  /** The latest result: a by-election where there has been one since 2024. */
  latest: {
    label: string;
    majority: number | null;
    turnoutPct: number | null;
    second: string | null;
  } | null;
  /** Against the other seats, at the 2024 general election. */
  compare: {
    saferThan: number;
    total: number;
    winner: string;
    challenger: string | null;
    swingToLose: number;
    turnoutPct: number | null;
    nationalTurnoutPct: number;
    rows: { party: string; colour: string | null; here: number; uk: number }[];
  } | null;
  /** Seats won by the same party over the same runner-up by a similar margin. */
  like: { slug: string; name: string; majority: number }[];
  likeCount: number;
};

/** How close a margin must be, in points, to count as "a similar margin". */
const LIKE_WITHIN = 2.5;

export function seatCompare(slug: string): SeatCompare | null {
  const seat = getConstituency(slug);
  if (!seat) return null;

  const general = seat.election;
  const latest = seat.byElection ?? general;
  const context = general ? seatContext(general) : null;

  const portraitSlug = seat.mp ? personSlug(seat.mp.name) : null;
  const portrait = portraitSlug ? getPortrait(portraitSlug) : undefined;

  let like: Constituency[] = [];
  if (general?.majorityPct != null && general.candidates.length > 1) {
    const winner = partyGroup(general.candidates[0].party);
    const second = partyGroup(general.candidates[1].party);
    const pct = general.majorityPct;
    like = CONSTITUENCIES.filter((other) => {
      const result = other.election;
      if (other.slug === seat.slug || !result || result.majorityPct == null) return false;
      if (result.candidates.length < 2) return false;
      return (
        partyGroup(result.candidates[0].party) === winner &&
        partyGroup(result.candidates[1].party) === second &&
        Math.abs(result.majorityPct - pct) <= LIKE_WITHIN
      );
    }).sort(
      (a, b) =>
        Math.abs(a.election!.majorityPct! - pct) - Math.abs(b.election!.majorityPct! - pct)
    );
  }

  return {
    slug: seat.slug,
    name: seat.name,
    nation: seat.nation,
    mp: seat.mp
      ? {
          name: seat.mp.name,
          party: seat.mp.party,
          colour: seat.mp.partyColour,
          portrait: portrait
            ? { file: portrait.file, crop: (portraitSlug && crops[portraitSlug]) || null }
            : null,
        }
      : null,
    latest: latest
      ? {
          label: seat.byElection && latest.date
            ? `at the ${new Date(latest.date).getFullYear()} by-election`
            : "at the 2024 general election",
          majority: latest.majority,
          turnoutPct: latest.turnoutPct,
          second: latest.candidates[1]?.party ?? null,
        }
      : null,
    compare: context
      ? {
          saferThan: context.saferThan,
          total: context.totalRanked,
          winner: context.winner,
          challenger: context.challenger,
          swingToLose: context.swingToLose,
          turnoutPct: context.turnoutPct,
          nationalTurnoutPct: NATIONAL.turnoutPct,
          rows: context.shares
            .slice(0, 2)
            .filter((share) => share.nationalPct != null)
            .map((share) => ({
              party: share.party,
              colour: share.colour,
              here: share.sharePct,
              uk: share.nationalPct!,
            })),
        }
      : null,
    like: like.slice(0, 3).map((other) => ({
      slug: other.slug,
      name: other.name,
      majority: other.election!.majority ?? 0,
    })),
    likeCount: like.length,
  };
}

export type NationalScale = {
  stops: { label: string; slug: string; name: string; majority: number }[];
  turnout: {
    low: { slug: string; name: string; pct: number };
    high: { slug: string; name: string; pct: number };
    uk: number;
  };
};

/**
 * The same scale for the whole country, for a reader who has not told us
 * their seat yet: the closest, the middle and the safest seat by share of the
 * vote. The Speaker's seat is left out, as the main parties do not stand
 * there, and its margin would stretch the scale.
 */
export function nationalScale(): NationalScale {
  const ranked = CONSTITUENCIES.filter(
    (seat) => seat.slug !== SPEAKER_SEAT && seat.election?.majorityPct != null
  ).sort(
    (a, b) =>
      a.election!.majorityPct! - b.election!.majorityPct! ||
      (a.election!.majority ?? 0) - (b.election!.majority ?? 0)
  );
  const stop = (label: string, seat: Constituency) => ({
    label,
    slug: seat.slug,
    name: seat.name,
    majority: seat.election!.majority ?? 0,
  });

  const byTurnout = CONSTITUENCIES.filter((seat) => seat.election?.turnoutPct != null).sort(
    (a, b) => a.election!.turnoutPct! - b.election!.turnoutPct!
  );
  const end = (seat: Constituency) => ({
    slug: seat.slug,
    name: seat.name,
    pct: seat.election!.turnoutPct!,
  });

  return {
    stops: [
      stop("Closest", ranked[0]),
      stop("The middle seat", ranked[Math.floor(ranked.length / 2)]),
      stop("Safest", ranked[ranked.length - 1]),
    ],
    turnout: {
      low: end(byTurnout[0]),
      high: end(byTurnout[byTurnout.length - 1]),
      uk: NATIONAL.turnoutPct,
    },
  };
}
