import { seatCompare } from "@/lib/seat-compare";

/**
 * One seat against the other 649, for the Your area page once the reader's
 * seat is known. Only a constituency slug comes in, never a postcode: the
 * postcode is looked up in the browser (components/SeatSearch.tsx).
 */
export const runtime = "nodejs";

export function GET(request: Request) {
  const slug = (new URL(request.url).searchParams.get("slug") ?? "").trim().slice(0, 80);
  const compare = seatCompare(slug);
  if (!compare) return Response.json({ ok: false }, { status: 404 });
  return Response.json(
    { ok: true, compare },
    { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } }
  );
}
