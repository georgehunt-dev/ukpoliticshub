import Link from "next/link";
import type { Metadata } from "next";
import PartyEmblem from "@/components/PartyEmblem";
import PageHero from "@/components/PageHero";
import PairPicker from "@/components/PairPicker";
import { SectionHeading } from "@/components/ui";
import { POLICY_AREAS } from "@/data/policy-areas";
import { pollAverage } from "@/data/polls";
import { allPairs, coverageFor, partiesBySpectrum, vsName } from "@/lib/compare";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Compare UK party policies side by side",
  description:
    "Every major UK party on the same ten questions, side by side and sourced, or any two parties compared across all of them.",
  path: "/compare",
});

export default function CompareIndex() {
  const pairs = allPairs();
  const options = partiesBySpectrum.map((p) => ({
    slug: p.slug,
    name: p.shortName,
    colour: p.colour,
    spectrum: p.spectrum,
  }));
  // Start on the two parties leading the polls: the contest most readers
  // come to see, and a choice the numbers make rather than us.
  const [lead, second] = [...pollAverage].sort((x, y) => y.pct - x.pct);
  const initial: [string, string] = [lead.party, second.party];

  return (
    <>
      <PageHero
        photo="london"
        alt="The Thames and the London skyline at dusk, looking east to Tower Bridge"
        eyebrow="Side by side"
        title="Compare the parties"
        standfirst="All six answer the same ten questions, so their answers can be read against each other rather than one at a time. Pick an issue, or put two parties head to head."
      />

    <div className="shell py-14 sm:py-16">
      {/* Head to head: two pickers rather than fifteen buttons. */}
      <section>
        <SectionHeading
          title="Head to head"
          standfirst="Any two parties across all ten areas, one line each."
        />
        <PairPicker options={options} initial={initial} />

        {/* Every pairing is still a real link in the page, for readers
            without JavaScript and for search engines, just folded away. */}
        <details className="group mt-6">
          <summary className="tap inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[0.95rem] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
            All fifteen pairings
            <svg aria-hidden="true" viewBox="0 0 12 8" className="h-2 w-3 fill-none stroke-current stroke-[1.6] transition-transform group-open:rotate-180">
              <path d="M1 1.5l5 5 5-5" />
            </svg>
          </summary>
          <ul className="mt-2 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((pair) => (
              <li key={pair.slug} className="border-b border-rule">
                <Link
                  href={`/compare/${pair.slug}`}
                  className="tap flex min-h-11 items-center gap-2.5 py-2 text-[1rem] transition-colors hover:text-oxblood"
                >
                  <PartyEmblem slug={pair.left.slug} colour={pair.left.colour} size={18} />
                  {vsName(pair.left)} <span className="text-[0.85rem] text-ink-faint">vs</span> {vsName(pair.right)}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </section>

      {/* By issue */}
      <section className="mt-12">
        <SectionHeading
          title="By issue"
          standfirst="All six on one question, ordered left to right by where we place them."
        />

        {/* Hairlines are borders on the cells rather than a gap over a ruled
            background, so ten issues in rows of three leave no grey block.
            On a phone each issue is one line; the question it asks is on the
            issue's own page. */}
        <ul className="mt-6 grid border-t border-rule-strong sm:grid-cols-2 lg:grid-cols-3">
          {POLICY_AREAS.map((area, i) => {
            const { stated, total } = coverageFor(area.id);
            return (
              <li
                key={area.id}
                className={`border-b border-rule ${i % 2 === 0 ? "sm:border-r" : ""} ${
                  i % 3 === 2 ? "lg:border-r-0" : "lg:border-r"
                }`}
              >
                <Link
                  href={`/compare/${area.id}`}
                  className="tap group flex h-full flex-col px-1 py-3.5 transition-colors hover:bg-[color:var(--paper-sunk)]/60 sm:px-5 sm:py-6"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-[1.3rem] leading-tight group-hover:text-oxblood sm:text-[1.6rem]">
                      {area.name}
                    </h3>
                    {/* Only worth saying when a party is missing. */}
                    {stated < total ? (
                      <span className="shrink-0 text-[0.85rem] text-ink-faint tabular">
                        {stated} of {total} sourced
                      </span>
                    ) : (
                      <span aria-hidden="true" className="text-ink-faint sm:hidden">›</span>
                    )}
                  </div>
                  <p className="measure mt-1.5 hidden line-clamp-2 text-[0.95rem] leading-snug text-ink-soft sm:block">
                    {area.question}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
    </>
  );
}
