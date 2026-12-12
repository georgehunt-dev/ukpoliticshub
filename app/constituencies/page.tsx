import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import AreaPanel from "@/components/AreaPanel";
import AreaSearch from "@/components/AreaSearch";
import { partyOptions } from "@/components/party-options";
import { SectionHeading } from "@/components/ui";
import { CONSTITUENCIES, CONSTITUENCY_SOURCE, seatLetters } from "@/lib/constituencies";
import { PLACE_SOURCE } from "@/lib/places";
import { nationalScale } from "@/lib/seat-compare";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Who is my MP? Find your MP by postcode",
  description:
    "Enter a postcode or town to find your MP, the 2024 result, turnout and how safe the seat is. All 650 UK constituencies, from Parliament's own records.",
  path: "/constituencies",
});

const fmt = new Intl.NumberFormat("en-GB");

const NATION_ORDER = ["England", "Scotland", "Wales", "Northern Ireland"] as const;

/** Labour and Labour (Co-op) sit together; the long names are cut to fit. */
const SHORT: Record<string, string> = {
  "Liberal Democrat": "Lib Dem",
  "Scottish National Party": "SNP",
  "Democratic Unionist Party": "DUP",
  "Social Democratic & Labour Party": "SDLP",
  "Traditional Unionist Voice": "TUV",
  "Ulster Unionist Party": "UUP",
};
const groupOf = (party: string) => (party.startsWith("Labour") ? "Labour" : party);

/** Sitting MPs in each nation, largest party first, for the four nations row. */
const NATIONS = NATION_ORDER.map((name) => {
  const seats = CONSTITUENCIES.filter((seat) => seat.nation === name);
  const tally = new Map<string, { seats: number; colour: string | null }>();
  for (const seat of seats) {
    const party = groupOf(seat.mp?.party ?? "Vacant");
    const entry = tally.get(party) ?? { seats: 0, colour: seat.mp?.partyColour ?? null };
    entry.seats += 1;
    tally.set(party, entry);
  }
  const parties = [...tally.entries()]
    .map(([party, entry]) => ({ party, ...entry }))
    .sort((a, b) => b.seats - a.seats || a.party.localeCompare(b.party));
  return {
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
    count: seats.length,
    parties,
  };
});

export default function ConstituenciesPage() {
  return (
    <>
      {/* The box is on the photograph, so the first thing a reader sees is
          the place to type. A seat found there fills in the page below. */}
      <PageHero
        photo="england"
        alt="Cottages and a bridge in a village in the Cotswolds"
        eyebrow="Your area"
        title="Who represents you?"
        standfirst="Your MP and how your seat voted, from a postcode."
        meta={
          <div className="max-w-xl">
            <AreaSearch />
          </div>
        }
      />

      <div className="shell py-12 sm:py-14">
        <AreaPanel parties={partyOptions("xs")} scale={nationalScale()} />

        {/* Every seat within two clicks of here, for anyone browsing. */}
        <section className="mt-12 border-b border-rule-strong pb-12">
          <SectionHeading eyebrow="Sitting MPs" title="The four nations" />
          <Reveal>
            <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4 lg:gap-x-10">
              {NATIONS.map((nation) => (
                <li key={nation.name} className="reveal-item min-w-0">
                  <p className="kicker">{nation.name}</p>
                  <p className="mt-2 font-display text-[2.6rem] font-bold leading-none tabular sm:text-[3rem]">
                    {fmt.format(nation.count)}
                    <span className="ml-1.5 font-body text-[1rem] font-normal text-ink-soft">seats</span>
                  </p>
                  <div aria-hidden="true" className="mt-3 flex h-2 gap-[2px] overflow-hidden rounded-full">
                    {nation.parties.map((p) => (
                      <span
                        key={p.party}
                        className="bar-grow block h-full"
                        style={{ width: `${(p.seats / nation.count) * 100}%`, background: p.colour ?? "var(--rule-strong)" }}
                      />
                    ))}
                  </div>
                  <p className="mt-2.5 text-[0.9rem] leading-snug text-ink-soft">
                    {nation.parties
                      .slice(0, 3)
                      .map((p) => `${SHORT[p.party] ?? p.party} ${p.seats}`)
                      .join(" · ")}
                  </p>
                  <Link
                    href={`/constituencies/all#${nation.slug}`}
                    className="link-underline mt-3 inline-block text-[0.95rem] font-semibold"
                  >
                    Every seat in {nation.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        <section className="mt-10">
          <p className="kicker">Every seat, A to Z</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {seatLetters().map(({ letter, count }) => (
              <li key={letter}>
                <Link
                  href={`/constituencies/all/${letter.toLowerCase()}`}
                  aria-label={`Seats beginning with ${letter}: ${count}`}
                  className="tap grid h-11 w-11 place-items-center rounded-full border border-rule-strong font-display text-[1.15rem] font-bold transition-colors hover:border-ink hover:bg-ink hover:text-white"
                >
                  {letter}
                </Link>
              </li>
            ))}
          </ul>
          <p className="measure mt-6 text-[0.98rem] leading-relaxed text-ink-soft">
            Boundaries were redrawn for the 2024 general election, so a seat may not be called
            what it was in 2019: around two-thirds of constituencies changed shape, and many
            changed name with them. A postcode is the surest way in.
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
            . Vote shares, margins, the comparisons with the other seats and the national figures are worked out from those published vote counts. Postcodes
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
