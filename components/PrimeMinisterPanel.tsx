import Link from "next/link";
import PartyEmblem from "@/components/PartyEmblem";
import Portrait from "@/components/Portrait";
import Reveal from "@/components/Reveal";
import { SectionHeading, formatDate } from "@/components/ui";
import { partyBySlug } from "@/data/parties";
import { pollAverage } from "@/data/polls";
import {
  bestPrimeMinister,
  governmentStanding,
  primeMinister,
  primeMinisterRatings,
} from "@/data/government";

/**
 * The body of /prime-minister. The Prime Minister's name, portrait and seat
 * sit on the page's photograph; this carries the figures: how the public
 * rates them, how the government is standing, and the head-to-head.
 */
export default function PrimeMinisterPanel() {
  const labour = partyBySlug.labour;
  /* Read from the poll average rather than stored here. This was a literal
     25.4 that stayed on the page from August while the average moved under
     it, which is the kind of quietly wrong number this site exists not to
     print. */
  const governmentShare = pollAverage.find((entry) => entry.party === governmentStanding.party)?.pct;

  return (
    <section id="prime-minister" className="scroll-mt-24">
      <p className="measure text-[1.15rem] leading-relaxed text-ink-soft sm:text-[1.25rem]">
        {primeMinister.precis}
      </p>

      {/* Approval */}
      <section className="mt-14">
        <SectionHeading eyebrow="Approval" title={`How the public rates ${primeMinister.name.split(" ").pop()}`} />
        <Reveal className="mt-8 grid gap-10 sm:grid-cols-2 sm:gap-0">
          {primeMinisterRatings.map((rating, index) => (
            <div
              key={rating.pollster}
              className={`reveal-item ${index > 0 ? "sm:border-l sm:border-rule sm:pl-10" : ""} sm:pr-10`}
            >
              <p className="kicker">{rating.label}</p>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-display text-[4.5rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[5.5rem]">
                  {rating.approve}%
                </span>
                <span className="text-[1.05rem] text-ink-soft">{rating.positiveTerm ?? "approve"}</span>
              </div>
              {rating.disapprove != null ? (
                <p className="mt-2 text-[1.05rem] text-ink-soft tabular">
                  {rating.disapprove}% {rating.negativeTerm ?? "disapprove"} ·{" "}
                  <span className="font-semibold text-ink">
                    net {rating.net != null && rating.net > 0 ? "+" : ""}
                    {rating.net}
                  </span>
                </p>
              ) : null}
              {rating.note ? (
                <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">{rating.note}</p>
              ) : null}
              <a
                href={rating.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline mt-3 inline-block text-[0.88rem] text-ink-faint"
              >
                {rating.pollster}, {rating.fieldwork}
              </a>
            </div>
          ))}
        </Reveal>
      </section>

      <div className="mt-16 grid gap-16 lg:grid-cols-2 lg:gap-20">
        {/* The government */}
        <section>
          <SectionHeading eyebrow="The government" title={governmentStanding.label} />

          <div className="mt-6 flex items-center gap-3">
            <PartyEmblem slug="labour" colour={labour.colour} size={40} />
            <p className="text-[1rem] text-ink-soft">
              In office since {formatDate(governmentStanding.inOfficeSince)}
            </p>
          </div>

          <div className="mt-6 flex items-baseline gap-3 border-t border-rule pt-5">
            <span
              className="font-display text-[4rem] font-bold leading-none tracking-[-0.02em] tabular"
              style={{ color: labour.colour }}
            >
              {governmentShare}%
            </span>
            <span className="text-[1rem] text-ink-soft">in the rolling voting-intention average</span>
          </div>

          <p className="mt-5 text-[1.02rem] leading-relaxed text-ink-soft">
            {governmentStanding.assessment}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/parties/labour" className="pill pill-ink pill-sm">
              The Labour Party in full
            </Link>
            <a
              href={governmentStanding.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline text-[0.88rem] text-ink-faint"
            >
              {governmentStanding.source.label}
            </a>
          </div>
        </section>

        {/* Best PM head-to-head */}
        <section>
          <SectionHeading eyebrow="Head to head" title={bestPrimeMinister.question} />
          <Reveal className="mt-6">
            <ul>
              {bestPrimeMinister.options.map((option) => {
                const party = partyBySlug[option.party];
                return (
                  <li key={option.name} className="reveal-item flex items-center gap-4 border-t border-rule py-4">
                    <Portrait
                      slug={slugFor(option.name)}
                      name={option.name}
                      size="sm"
                      party={option.party}
                      accent={party.colour}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[1.25rem] leading-tight">{option.name}</p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[color:var(--paper-sunk)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(option.pct / bestPrimeMinister.options[0].pct) * 100}%`,
                            backgroundColor: party.colour,
                          }}
                        />
                      </div>
                    </div>
                    <span className="font-display text-[2rem] font-bold tabular">{option.pct}%</span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
          <a
            href={bestPrimeMinister.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline mt-3 inline-block text-[0.88rem] text-ink-faint"
          >
            {bestPrimeMinister.pollster}, {bestPrimeMinister.fieldwork}
          </a>
        </section>
      </div>
    </section>
  );
}

/** The three leaders tested map onto portrait slugs we already hold. */
function slugFor(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-");
}
