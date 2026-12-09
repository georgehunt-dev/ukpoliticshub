import placeData from "@/data/generated/places.json";
import { allBallots, type Ballot, pollsCloseAt } from "@/lib/byelections";
import { CONSTITUENCIES, type Constituency, getConstituency } from "@/lib/constituencies";
import { type CouncilPhoto, councilPhoto } from "@/lib/council-photos";
import { type SeatPhoto, seatPhoto } from "@/lib/seat-photos";

/**
 * Where a seat is, worked out from the places in it.
 *
 * `places.json` holds about 34,000 named settlements, each with its
 * coordinates, its council (the ONS local authority district) and the 2024
 * constituency it falls in. That is enough to say which seats are actually
 * next to each other and which councils a seat overlaps, without a boundary
 * file. Server-only: the file is far too big to send to a browser.
 *
 * Both answers are approximations of geography, and the pages say so where it
 * matters: a seat's centre here is the average position of its named places,
 * not a surveyed centroid, and "overlaps" means at least one named place of
 * the seat lies in that council.
 */

type Place = {
  name: string;
  type: string;
  lat: number;
  lon: number;
  population: number | null;
  district: string;
  country: string;
  slug: string;
};

const PLACES = (placeData as { places: Place[] }).places;

/** Council names as Democracy Club and the ONS write them differ only in small ways. */
export function councilKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/,\s*county of$/, "")
    .replace(/,\s*city of$/, "")
    .replace(/^city of /, "")
    .replace(/ city$/, "")
    .replace(/&/g, "and")
    .replace(/[^a-z ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type SeatGeo = { lat: number; lon: number; councils: { name: string; places: number }[] };

const GEO = new Map<string, SeatGeo>();
/** Council key to the seats that have places in it, most places first. */
const SEATS_BY_COUNCIL = new Map<string, { slug: string; places: number }[]>();

{
  const sums = new Map<string, { lat: number; lon: number; n: number; councils: Map<string, number> }>();
  for (const place of PLACES) {
    const entry = sums.get(place.slug) ?? { lat: 0, lon: 0, n: 0, councils: new Map() };
    entry.lat += place.lat;
    entry.lon += place.lon;
    entry.n += 1;
    entry.councils.set(place.district, (entry.councils.get(place.district) ?? 0) + 1);
    sums.set(place.slug, entry);
  }
  for (const [slug, entry] of sums) {
    const councils = [...entry.councils.entries()]
      .map(([name, places]) => ({ name, places }))
      .sort((a, b) => b.places - a.places);
    GEO.set(slug, { lat: entry.lat / entry.n, lon: entry.lon / entry.n, councils });
    for (const council of councils) {
      const key = councilKey(council.name);
      const list = SEATS_BY_COUNCIL.get(key) ?? [];
      list.push({ slug, places: council.places });
      SEATS_BY_COUNCIL.set(key, list);
    }
  }
  for (const list of SEATS_BY_COUNCIL.values()) list.sort((a, b) => b.places - a.places);
}

/** Distance in km, near enough for ranking neighbours. */
function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.sqrt(x * x + y * y) * 6371;
}

/**
 * The seats whose centres are closest to this one's, nearest first. Replaces
 * the alphabetical "nearby in the list", which put Aberdeen South beside
 * Aldershot.
 */
export function nearbySeats(slug: string, count = 6): Constituency[] {
  const here = GEO.get(slug);
  if (!here) return [];
  return CONSTITUENCIES.filter((seat) => seat.slug !== slug && GEO.has(seat.slug))
    .map((seat) => ({ seat, d: km(here, GEO.get(seat.slug)!) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, count)
    .map(({ seat }) => seat);
}

/** The councils this seat's named places fall in, the one with most places first. */
export function councilsForSeat(slug: string): string[] {
  return GEO.get(slug)?.councils.map((council) => council.name) ?? [];
}

/**
 * The constituencies that overlap a council, as Democracy Club names it.
 * County councils (Staffordshire, say) are not ONS districts and match
 * nothing, so they get no list rather than a wrong one.
 */
export function seatsForCouncil(council: string): Constituency[] {
  return (SEATS_BY_COUNCIL.get(councilKey(council)) ?? [])
    .map(({ slug }) => getConstituency(slug))
    .filter((seat): seat is Constituency => Boolean(seat));
}

/** Whether a by-election's council is one of this seat's. */
export function councilInSeat(council: string, slug: string): boolean {
  const key = councilKey(council);
  return councilsForSeat(slug).some((name) => councilKey(name) === key);
}

const DIRECTIONS = /\s+(north|south|east|west|central|rural|town|north east|north west|south east|south west|and district|with [a-z ]+)$/i;

/**
 * The named place a council ward is called after, and the constituency that
 * place lies in. "Westhoughton South" in Bolton is named after Westhoughton,
 * which is in Bolton West. Only a place in the same council counts, so Leigh
 * in Southend is never confused with Leigh in Wigan.
 *
 * This places the town, not the ward: a ward can straddle a seat boundary,
 * and the page words it that way round. Null where no place matches.
 */
export function placeForWard(ward: string, council: string): { place: string; seat: Constituency } | null {
  const key = councilKey(council);
  const names = new Set<string>();
  for (const part of [ward, ...ward.split(/\s*[:,\-–&/]\s*|\s+and\s+/i)]) {
    const name = part.trim();
    if (!name) continue;
    names.add(name.toLowerCase());
    names.add(name.replace(DIRECTIONS, "").trim().toLowerCase());
  }
  /* Bigger places first, so "Leigh" finds the town before a hamlet of the name. */
  const rank = ["City", "Town", "Suburb", "Village", "Hamlet"];
  const hits = PLACES.filter(
    (place) => names.has(place.name.toLowerCase()) && councilKey(place.district) === key
  ).sort((a, b) => rank.indexOf(a.type) - rank.indexOf(b.type));
  for (const hit of hits) {
    const seat = getConstituency(hit.slug);
    if (seat) return { place: hit.name, seat };
  }
  return null;
}

/**
 * Council by-elections in this seat's councils, from a fortnight ago onwards:
 * the ones a reader of the seat page might vote in, or want the result of.
 * A ward named after a place in another seat is left out; a ward that names
 * no place we know is kept, since its council does overlap this seat.
 */
export function ballotsForSeat(slug: string, now: Date = new Date()): { ballot: Ballot; date: string }[] {
  const councils = new Set(councilsForSeat(slug).map(councilKey));
  const since = now.getTime() - 14 * 86_400_000;
  return allBallots().filter(({ ballot, date }) => {
    if (!councils.has(councilKey(ballot.council))) return false;
    if (pollsCloseAt(date).getTime() < since) return false;
    const placed = placeForWard(ballot.ward, ballot.council);
    return !placed || placed.seat.slug === slug;
  });
}

export type BallotPhoto =
  | { kind: "council"; photo: CouncilPhoto }
  | { kind: "town"; photo: SeatPhoto }
  | null;

/**
 * The picture for a by-election page. A hand-picked photograph of the council
 * area where we hold one; otherwise the town photograph we already hold for
 * the constituency the ward is in (or another seat in the council), but only
 * where that town is in the same council, so the caption "a town in the
 * Bolton council area" is true. Null leaves the page to its fallback.
 */
export function photoForBallot(ballot: Ballot): BallotPhoto {
  const council = councilPhoto(ballot.council);
  if (council) return { kind: "council", photo: council };
  const key = councilKey(ballot.council);
  const where = placeForWard(ballot.ward, ballot.council);
  const seats = [...(where ? [where.seat] : []), ...seatsForCouncil(ballot.council)];
  for (const seat of seats) {
    const photo = seatPhoto(seat.slug);
    if (photo?.district && councilKey(photo.district) === key) return { kind: "town", photo };
  }
  return null;
}
