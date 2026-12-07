import Link from "next/link";
import Reveal from "@/components/Reveal";
import { primeMinisterRatings } from "@/data/government";
import { upcomingElections } from "@/data/elections";
import { officialTerrorismThreat, russiaBand, russiaScore } from "@/data/threat";
import { pollAverage } from "@/data/polls";
import { crossingsYearToDate, IMMIGRATION_AS_OF } from "@/data/immigration";
import { partyBySlug } from "@/data/parties";

/**
 * At a glance: the six numbers a reader came for, set large in Times on one
 * raised sheet that overlaps the foot of the opening photograph: six across
 * on a wide screen, three on a tablet, two on a phone.
 *
 * Six, not five. Two columns of five leave a hole in the bottom row; the
 * sixth (how long until the next general election) closes it and is the only
 * one of the six that never goes stale.
 *
 * No thumbnails. Each cell used to carry a 44px photograph; at that size they
 * read as noise, and the number is the picture.
 */
export default function KeyIndicators({ today }: { today: string }) {
  const generalElection = upcomingElections.find((e) => e.certainty === "deadline");
  const days = generalElection
    ? Math.max(
        0,
        Math.round(
          (new Date(`${generalElection.date}T00:00:00Z`).getTime() -
            new Date(`${today}T00:00:00Z`).getTime()) /
            86_400_000
        )
      )
    : null;

  const rating = primeMinisterRatings[0];
  /* The lead is between whoever is first and second in the average, so the
     label names them from the data. It used to say "Labour lead over Reform"
     in a string while subtracting whoever happened to be second: correct
     until the Conservatives moved into second, and wrong from that day. */
  const [first, second] = pollAverage;
  const gap = Number((first.pct - second.pct).toFixed(1));
  const firstName = partyBySlug[first.party]?.shortName ?? first.party;
  const secondName = partyBySlug[second.party]?.shortName ?? second.party;
  const sameTime = crossingsYearToDate.comparisons[0];
  const crossingsYear = IMMIGRATION_AS_OF.slice(0, 4);

  const cells: {
    href: string;
    label: string;
    value: string;
    suffix?: string;
    note: string;
    tag: string;
    accent?: boolean;
  }[] = [
    {
      href: "/threat",
      label: "Terrorism threat level",
      value: officialTerrorismThreat.level,
      // The meaning travels with the level, so a change of level cannot
      // leave the old meaning printed underneath it.
      note: officialTerrorismThreat.meaning.replace(/^./, (c) => c.toUpperCase()),
      tag: "Official",
      accent: true,
    },
    {
      href: "/threat",
      label: "Russia pressure on the UK",
      value: `${russiaScore}`,
      suffix: "/100",
      note: russiaBand.label,
      tag: "Our assessment",
    },
    {
      href: "/prime-minister",
      label: "PM approval",
      value: `${rating.net != null && rating.net > 0 ? "+" : ""}${rating.net}`,
      note: `${rating.approve}% approve, ${rating.disapprove}% disapprove`,
      tag: rating.pollster,
    },
    {
      href: "/immigration",
      label: `Channel crossings, ${crossingsYear}`,
      value: crossingsYearToDate.total.toLocaleString("en-GB"),
      note:
        sameTime.change === 0
          ? `Level with this point in ${Number(crossingsYear) - 1}`
          : `${Math.abs(sameTime.change)}% ${sameTime.change < 0 ? "lower" : "higher"} than this point in ${Number(crossingsYear) - 1}`,
      tag: "Home Office",
    },
    {
      href: "/polls",
      label: `${firstName} lead over ${secondName}`,
      value: `${gap > 0 ? "+" : ""}${gap}`,
      suffix: "pts",
      note: "Rolling average of BPC polls",
      tag: "PollCheck",
    },
    {
      href: "/elections",
      label: "Next general election",
      value: days != null ? days.toLocaleString("en-GB") : "—",
      suffix: days != null ? "days" : undefined,
      note: "By 15 August 2029 at the latest",
      tag: "Fixed-term rules",
    },
  ];

  return (
    <section
      aria-labelledby="key-indicators"
      className="frame relative z-10 -mt-12 pb-10 sm:-mt-14 sm:pb-12 lg:-mt-[6.25rem] lg:pb-6"
    >
      <h2 id="key-indicators" className="sr-only">
        At a glance
      </h2>
      {/* One raised sheet. Below a wide screen the rule colour shows through
          1px gaps, drawing the hairlines between cells; on a wide screen the
          cells sit in one row divided by rules. Either way every headline
          number is on or just past the first screen. */}
      <Reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] bg-[color:var(--rule)] shadow-[0_1px_0_rgba(15,31,56,0.04),0_24px_50px_-26px_rgba(15,31,56,0.45)] md:grid-cols-3 lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-[color:var(--rule)] lg:rounded-[2rem] lg:bg-[color:var(--paper-raised)] lg:px-2 lg:py-2 lg:shadow-[0_1px_0_rgba(15,31,56,0.04),0_28px_60px_-28px_rgba(15,31,56,0.45)]">
        {cells.map((cell) => (
          <div key={cell.label} className="reveal-item bg-[color:var(--paper-raised)] lg:bg-transparent">
            <Link
              href={cell.href}
              className="tap group flex h-full flex-col gap-1.5 px-4 pb-4 pt-4 hover:bg-[color:var(--paper-sunk)]/60 sm:gap-2 sm:px-6 sm:pb-6 sm:pt-6 lg:gap-1.5 lg:rounded-[1.5rem] lg:px-5 lg:pb-5 lg:pt-5"
            >
              <span className="kicker kicker-muted min-h-[2rem] text-[0.62rem] leading-snug sm:text-[0.74rem] lg:min-h-[2.1rem] lg:text-[0.68rem]">{cell.label}</span>
              <span className="flex items-baseline gap-1.5">
                <span
                  className={`font-display text-[2.15rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[3rem] lg:text-[2.6rem] ${
                    cell.accent ? "text-oxblood" : ""
                  }`}
                >
                  {cell.value}
                </span>
                {cell.suffix ? (
                  <span className="font-display text-[0.9rem] font-bold text-ink-faint sm:text-lg lg:text-base">{cell.suffix}</span>
                ) : null}
              </span>
              <span className="text-[0.84rem] leading-snug text-ink-soft sm:text-[1rem] lg:text-[0.88rem]">{cell.note}</span>
              <span className="mt-auto pt-1 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-faint sm:pt-2 sm:text-[0.7rem] lg:text-[0.62rem]">
                {cell.tag}
              </span>
            </Link>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
