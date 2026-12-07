import Link from "next/link";
import { seatLetters } from "@/lib/constituencies";

/**
 * A to Z across the seat list.
 *
 * This is navigation for a reader scanning 650 names, and it is also the point
 * of the letter pages: the full list is one page carrying 650 outbound links,
 * which a crawler follows only partially, and it was the sole route to 637 of
 * the 650 seats. Twenty-four pages of about twenty-seven links each are cheap
 * to crawl and link to each other, so the seats behind them are reachable in
 * the same number of clicks from a page that is not a wall.
 *
 * X and Z are absent because no constituency begins with either. Showing them
 * greyed out would be tidier and would also be two dead ends.
 */
export default function SeatLetterNav({ current }: { current?: string }) {
  return (
    <nav aria-label="Constituencies by first letter">
      <ul className="flex flex-wrap gap-1.5">
        {seatLetters().map(({ letter, count }) => {
          const active = current === letter;
          return (
            <li key={letter}>
              <Link
                href={`/constituencies/all/${letter.toLowerCase()}`}
                aria-current={active ? "page" : undefined}
                title={`${count} ${count === 1 ? "seat" : "seats"}`}
                /* Round, and 44px across: a row of 24 targets has to be
                   comfortable for a thumb, not merely above the floor. */
                className={`flex h-11 w-11 items-center justify-center rounded-full font-display text-[1.05rem] font-bold leading-none transition-colors ${
                  active
                    ? "bg-ink text-[color:var(--paper)]"
                    : "shadow-[inset_0_0_0_1px_var(--rule-strong)] hover:bg-ink hover:text-[color:var(--paper)]"
                }`}
              >
                {letter}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
