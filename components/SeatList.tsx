import Link from "next/link";
import type { Constituency } from "@/lib/constituencies";

/**
 * The list of seats with their sitting MP, shared by the full A to Z and the
 * per-letter pages so the two cannot drift apart. Hairline rows, the seat in
 * Times, the party in a quieter line beside it.
 */
export default function SeatList({ seats }: { seats: Constituency[] }) {
  return (
    <ul className="mt-2 grid gap-x-10 sm:grid-cols-2 xl:grid-cols-3">
      {seats.map((seat) => (
        <li key={seat.slug} className="border-b border-rule">
          <Link
            href={`/constituencies/${seat.slug}`}
            className="group flex items-baseline justify-between gap-3 py-3"
          >
            <span className="min-w-0 truncate font-display text-[1.1rem] leading-tight transition-colors group-hover:text-oxblood">
              {seat.name}
            </span>
            <span className="flex shrink-0 items-center gap-1.5 text-[0.8rem] text-ink-faint">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full"
                style={{ background: seat.mp?.partyColour ?? "transparent" }}
              />
              {seat.mp?.party ?? "—"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
