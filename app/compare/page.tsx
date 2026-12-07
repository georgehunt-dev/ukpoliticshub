import Link from "next/link";
import type { Metadata } from "next";
import PartyEmblem from "@/components/PartyEmblem";
import PageHero from "@/components/PageHero";
import { SectionHeading } from "@/components/ui";
import { POLICY_AREAS } from "@/data/policy-areas";
import { allPairs, coverageFor, partiesBySpectrum } from "@/lib/compare";

export const metadata: Metadata = {
  title: "Compare the parties",
  description:
    "Every major UK party on the same ten questions, side by side and sourced, or any two parties compared across all of them.",
};

export default function CompareIndex() {
  const pairs = allPairs();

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
      {/* By issue */}
      <section>
        <SectionHeading
          title="By issue"
          standfirst="Every party on one question, ordered left to right by where we place them."
        />

        {/* Hairlines are borders on the cells rather than a gap over a ruled
            background, so ten issues in rows of three leave no grey block. */}
        <ul className="mt-8 grid border-t border-rule-strong sm:grid-cols-2 lg:grid-cols-3">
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
                  className="group flex h-full flex-col px-1 py-5 transition-colors hover:bg-[color:var(--paper-sunk)]/60 sm:px-5 sm:py-6"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-[1.45rem] leading-tight group-hover:text-oxblood sm:text-[1.6rem]">
                      {area.name}
                    </h3>
                    <span className="shrink-0 text-[0.85rem] text-ink-faint tabular">
                      {stated}/{total}
                    </span>
                  </div>
                  <p className="measure mt-1.5 line-clamp-2 text-[0.95rem] leading-snug text-ink-soft">
                    {area.question}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-[0.88rem] text-ink-faint">
          The fraction is how many of the six have a position we could source on that subject.
        </p>
      </section>

      {/* Head to head */}
      <section className="mt-20">
        <SectionHeading
          title="Head to head"
          standfirst="Two parties across all ten areas. Fifteen pairings."
        />

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pairs.map((pair) => (
            <li key={pair.slug}>
              <Link
                href={`/compare/${pair.slug}`}
                className="group flex min-h-14 items-center gap-3 rounded-full px-5 py-2.5 shadow-[inset_0_0_0_1.5px_var(--rule-strong)] transition-colors hover:bg-ink hover:text-[color:var(--paper)]"
              >
                <PartyEmblem slug={pair.left.slug} colour={pair.left.colour} size={20} />
                <span className="min-w-0 flex-1 truncate font-display text-[1.15rem] font-bold">
                  {pair.left.shortName} <span className="font-body text-[0.85rem] font-semibold opacity-60">vs</span>{" "}
                  {pair.right.shortName}
                </span>
                <PartyEmblem slug={pair.right.slug} colour={pair.right.colour} size={20} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* The spectrum, as a legend */}
      <section className="mt-20 border-t border-rule-strong pt-6">
        <p className="kicker mb-4">The order used throughout</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {partiesBySpectrum.map((party) => (
            <li key={party.slug}>
              <Link
                href={`/parties/${party.slug}`}
                className="flex min-h-11 items-center gap-2 text-[1rem] transition-colors hover:text-oxblood"
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: party.colour }}
                />
                {party.shortName}
                <span className="text-ink-faint tabular">
                  {party.spectrum > 0 ? "+" : ""}
                  {party.spectrum}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[0.88rem] leading-relaxed text-ink-faint">
          Spectrum positions are editorial judgements, not measurements.{" "}
          <Link href="/how-we-work#spectrum" className="link-underline">
            How we place parties
          </Link>
          .
        </p>
      </section>
    </div>
    </>
  );
}
