import { getConstituency, safetyOf } from "@/lib/constituencies";
import type { SeatSummary } from "@/lib/profile";

/**
 * One seat, summarised for the reader's profile: the MP, their party and how
 * safely the seat is held. The profile lives on the reader's device, so the
 * page cannot know their seat when it is built; this is what it asks for.
 *
 * Only a constituency slug comes in, never a postcode or a voting intention.
 */
export const runtime = "nodejs";

export function GET(request: Request) {
  const slug = (new URL(request.url).searchParams.get("slug") ?? "").trim().slice(0, 80);
  const seat = getConstituency(slug);
  if (!seat) return Response.json({ ok: false }, { status: 404 });

  /* A by-election since 2024 is the latest word on how safe the seat is. */
  const latest = seat.byElection ?? seat.election;
  const summary: SeatSummary = {
    slug: seat.slug,
    name: seat.name,
    nation: seat.nation,
    mp: seat.mp
      ? { name: seat.mp.name, party: seat.mp.party, colour: seat.mp.partyColour }
      : null,
    majorityPct: latest?.majorityPct ?? null,
    majority: latest?.majority ?? null,
    safety: safetyOf(latest?.majorityPct ?? null).label,
    heldSince: latest?.date ?? null,
  };

  return Response.json(
    { ok: true, seat: summary },
    { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } }
  );
}
