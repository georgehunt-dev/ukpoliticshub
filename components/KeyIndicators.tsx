import Link from "next/link";
import Reveal from "@/components/Reveal";
import { primeMinisterRatings } from "@/data/government";
import { upcomingElections } from "@/data/elections";
import { officialTerrorismThreat, russiaBand, russiaScore } from "@/data/threat";
import { pollAverage } from "@/data/polls";
import { crossingsYearToDate, IMMIGRATION_AS_OF } from "@/data/immigration";
import { partyBySlug } from "@/data/parties";

/**
 * At a glance: the six numbers a reader came for, set large in Times on
 * hairlines, three across on a wide screen and two on a phone.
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
    <section aria-labelledby="key-indicators" className="shell py-14 sm:py-16">
      <h2 id="key-indicators" className="kicker">
        At a glance
      </h2>
      {/* The rule colour shows through the 1px gaps, drawing the hairlines
          between cells without a box round any of them. On a phone each
          figure is a row, its label on the left and the figure on the right:
          two columns of long labels at that width wrapped into a crush. */}
      <Reveal className="mt-5 grid grid-cols-1 gap-px border-y border-rule-strong bg-[color:var(--rule)] sm:grid-cols-2 lg:grid-cols-3">
        {cells.map((cell) => (
          <div key={cell.label} className="reveal-item bg-[color:var(--paper)]">
            <Link
              href={cell.href}
              className="tap group grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 px-1 py-5 hover:bg-[color:var(--paper-sunk)]/60 sm:flex sm:flex-col sm:items-stretch sm:gap-2 sm:px-6 sm:pb-7 sm:pt-7 lg:px-8"
            >
              <span className="kicker kicker-muted col-start-1 row-start-1 text-[0.74rem] leading-snug sm:text-[0.8rem]">{cell.label}</span>
              <span className="col-start-2 row-span-3 row-start-1 flex items-baseline gap-1.5 justify-self-end sm:mt-1 sm:justify-self-auto">
                <span
                  className={`font-display text-[2.5rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[3.4rem] lg:text-[4rem] ${
                    cell.accent ? "text-oxblood" : ""
                  }`}
                >
                  {cell.value}
                </span>
                {cell.suffix ? (
                  <span className="font-display text-base font-bold text-ink-faint sm:text-xl">{cell.suffix}</span>
                ) : null}
              </span>
              <span className="col-start-1 text-[0.98rem] leading-snug text-ink-soft sm:text-[1.08rem]">{cell.note}</span>
              <span className="col-start-1 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-faint sm:mt-auto sm:pt-2.5 sm:text-[0.75rem]">
                {cell.tag}
              </span>
            </Link>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
