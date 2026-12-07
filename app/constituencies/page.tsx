import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import SeatSearch from "@/components/SeatSearch";
import { SectionHeading } from "@/components/ui";
import { CONSTITUENCIES, CONSTITUENCY_SOURCE } from "@/lib/constituencies";
import { PLACE_COUNT, PLACE_SOURCE } from "@/lib/places";

export const metadata: Metadata = {
  title: "Find your MP and your constituency",
  description:
    "Enter a postcode or your town to find your MP, the full 2024 general election result, turnout and how safe the seat is. All 650 UK constituencies, sourced from Parliament's own records.",
};

const fmt = new Intl.NumberFormat("en-GB");

const NATION_ORDER = ["England", "Scotland", "Wales", "Northern Ireland"] as const;

const NATION_COUNTS = NATION_ORDER.map((name) => ({
  name,
  slug: name.toLowerCase().replace(/\s+/g, "-"),
  count: CONSTITUENCIES.filter((seat) => seat.nation === name).length,
}));

/** The closest and the widest seats in the country: a way in for browsers. */
const withMargin = CONSTITUENCIES.filter((c) => c.election?.majorityPct != null);
const closest = [...withMargin]
  .sort((a, b) => a.election!.majorityPct! - b.election!.majorityPct!)
  .slice(0, 6);
const safest = [...withMargin]
  .sort((a, b) => b.election!.majorityPct! - a.election!.majorityPct!)
  .slice(0, 6);

function SeatList({ seats, note }: { seats: typeof closest; note: string }) {
  return (
    <ol className="mt-3 border-t border-rule">
      {seats.map((seat) => (
        <li key={seat.slug} className="border-b border-rule">
          <Link
            href={`/constituencies/${seat.slug}`}
            className="group flex items-baseline justify-between gap-4 py-3.5"
          >
            <span className="min-w-0">
              <span className="font-display text-[1.25rem] leading-tight transition-colors group-hover:text-oxblood">
                {seat.name}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[0.85rem] text-ink-faint">
                {seat.mp?.partyColour ? (
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                    style={{ background: seat.mp.partyColour }}
                  />
                ) : null}
                {seat.mp?.party ?? "—"}
              </span>
            </span>
            <span className="shrink-0 font-display text-[1.35rem] font-bold tabular-nums">
              {seat.election!.majorityPct!.toFixed(1)}
              <span className="ml-1 font-body text-[0.8rem] font-semibold text-ink-faint">pts</span>
            </span>
          </Link>
        </li>
      ))}
      <li className="pt-3 text-[0.82rem] leading-snug text-ink-faint">{note}</li>
    </ol>
  );
}

export default function ConstituenciesPage() {
  return (
    <>
      <PageHero
        photo="england"
        alt="Cottages and a bridge in a village in the Cotswolds"
        eyebrow="Your area"
        title="Your constituency"
        standfirst="All 650 seats: who your MP is, how they won, and how safely."
      />

      <div className="shell py-14 sm:py-16">
        <section className="max-w-3xl">
          <h2 className="font-display text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.6rem]">
            Find your seat
          </h2>
          <p className="mt-2 text-[1.05rem] leading-relaxed text-ink-soft sm:text-[1.15rem]">
            Enter a postcode, the town you live in, or the name of a constituency.
          </p>
          <div className="mt-5">
            <SeatSearch autoFocus />
          </div>
          <p className="mt-3 text-[0.85rem] leading-snug text-ink-faint">
            {fmt.format(PLACE_COUNT)} towns, villages and suburbs mapped to the 2024 boundaries.
          </p>
        </section>

        {/* Browsing by nation: a way in for anyone who does not have a specific
            seat in mind, and it puts every seat within two clicks of here. */}
        <section className="mt-16">
          <p className="kicker">Or browse by nation</p>
          <Reveal>
            <ul className="mt-4 grid grid-cols-2 border-t border-rule-strong lg:grid-cols-4">
              {NATION_COUNTS.map((nation) => (
                <li
                  key={nation.name}
                  className="reveal-item border-b border-rule [&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0"
                >
                  <Link
                    href={`/constituencies/all#${nation.slug}`}
                    className="group block px-4 py-6 transition-colors sm:px-6"
                  >
                    <span className="block font-display text-[3rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[3.5rem]">
                      {fmt.format(nation.count)}
                    </span>
                    <span className="mt-2 block text-[0.95rem] font-semibold text-ink-soft transition-colors group-hover:text-oxblood">
                      {nation.name} seats
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <p className="measure mt-6 text-[1.05rem] leading-relaxed text-ink-soft">
            Boundaries were redrawn for the 2024 general election, so a seat may not be called
            what it was in 2019: around two-thirds of constituencies changed shape, and many
            changed name with them. A postcode is the surest way in.
          </p>
        </section>

        <section className="mt-16">
          <SectionHeading
            eyebrow="Where it was close"
            title="The narrowest seats"
            standfirst="Margins from the 2024 general election, as a share of votes cast in that seat."
          />
          <div className="mt-8 grid gap-12 md:grid-cols-2">
            <div>
              <p className="eyebrow">Closest results</p>
              <SeatList
                seats={closest}
                note="Won by the smallest share-of-vote margins in the country."
              />
            </div>
            <div>
              <p className="eyebrow">Widest margins</p>
              <SeatList seats={safest} note="The most one-sided results of the 2024 election." />
            </div>
          </div>
        </section>

        <section className="mt-16 border-t border-rule-strong pt-6">
          <p className="kicker">Browse</p>
          <p className="mt-2 text-[1.05rem] leading-relaxed text-ink-soft">
            Rather scroll than type? Every seat is listed alphabetically, grouped by nation.
          </p>
          <p className="mt-5">
            <Link href="/constituencies/all" className="pill pill-ink">
              All {fmt.format(CONSTITUENCIES.length)} constituencies
            </Link>
          </p>
        </section>

        <footer className="mt-16 border-t border-rule pt-6">
          <p className="eyebrow mb-2">Source</p>
          <p className="measure text-[0.95rem] leading-relaxed text-ink-soft">
            Sitting members and full 2024 general election results come from the{" "}
            <a
              href={CONSTITUENCY_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-medium"
            >
              {CONSTITUENCY_SOURCE.label}
            </a>
            . Vote shares and margins are worked out from those published vote counts. Postcodes
            and place names are matched to the 2024 boundaries using{" "}
            <a
              href={PLACE_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-medium"
            >
              {PLACE_SOURCE.label}
            </a>
            . There is no reliable seat-by-seat polling in this country, so nothing on these
            pages is a projection of what would happen now.
          </p>
        </footer>
      </div>
    </>
  );
}
