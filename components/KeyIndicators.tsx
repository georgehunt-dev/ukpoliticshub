import Link from "next/link";
import Reveal from "@/components/Reveal";
import { primeMinisterRatings } from "@/data/government";
import { upcomingElections } from "@/data/elections";
import { OFFICIAL_LEVELS, officialTerrorismThreat, RUSSIA_BANDS, russiaBand, russiaScore } from "@/data/threat";
import { pollAverage } from "@/data/polls";
import { crossingsYearToDate, IMMIGRATION_AS_OF } from "@/data/immigration";
import { partyBySlug } from "@/data/parties";
import { onLight } from "@/lib/colour";

/**
 * At a glance: the six numbers a reader came for, set large in Times on one
 * raised sheet that overlaps the foot of the opening photograph: six across
 * on a wide screen, three on a tablet, two on a phone.
 *
 * Each number carries a small gauge of where it sits on its own scale, in
 * place of the sentence that used to explain it: the terrorism level on the
 * official five-step ladder, the Russia score on its five bands, approval
 * against disapproval, this year's crossings against the same point last
 * year, the leader against the runner-up, and how far through the Parliament
 * we are. Readers scan this row; a picture answers "is that a lot?" faster
 * than a line of text, and the whole cell still opens the full page. The
 * sentence is kept for screen readers, which cannot see the gauge.
 *
 * Every gauge draws only figures the site already publishes and sources; none
 * is an estimate. The colours stay neutral: ink, oxblood and the parties' own
 * colours where the gauge is about parties. Nothing is green for good or red
 * for bad, because readers disagree about which way is good.
 *
 * Six, not five. Two columns of five leave a hole in the bottom row; the
 * sixth (how long until the next general election) closes it and is the only
 * one of the six that never goes stale.
 */

/** The general election the current Parliament was elected at, the start of the term gauge. */
const LAST_GENERAL_ELECTION = "2024-07-04";

/** The pollsters' own short forms, for the two bars under the lead. */
const POLL_ABBREVIATION: Record<string, string> = {
  labour: "Lab",
  conservative: "Con",
  reform: "Ref",
  "liberal-democrats": "LD",
  green: "Grn",
  "restore-britain": "Res",
};

const DAY = 86_400_000;
const utc = (date: string) => new Date(`${date}T00:00:00Z`).getTime();
const longDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(utc(date));

export default function KeyIndicators({ today }: { today: string }) {
  const generalElection = upcomingElections.find((e) => e.certainty === "deadline");
  const days = generalElection
    ? Math.max(0, Math.round((utc(generalElection.date) - utc(today)) / DAY))
    : null;
  /* How far through the Parliament we are, from the last general election to
     the latest date the next one can be held. */
  const termGone = generalElection
    ? Math.min(
        100,
        Math.max(0, ((utc(today) - utc(LAST_GENERAL_ELECTION)) / (utc(generalElection.date) - utc(LAST_GENERAL_ELECTION))) * 100)
      )
    : null;
  const deadlineLabel = generalElection
    ? new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(utc(generalElection.date))
    : "";

  const rating = primeMinisterRatings[0];
  /* The lead is between whoever is first and second in the average, so the
     label names them from the data. It used to say "Labour lead over Reform"
     in a string while subtracting whoever happened to be second: correct
     until the Conservatives moved into second, and wrong from that day. */
  const [first, second] = pollAverage;
  const gap = Number((first.pct - second.pct).toFixed(1));
  const firstParty = partyBySlug[first.party];
  const secondParty = partyBySlug[second.party];
  const firstName = firstParty?.shortName ?? first.party;
  const secondName = secondParty?.shortName ?? second.party;
  const sameTime = crossingsYearToDate.comparisons[0];
  const crossingsYear = IMMIGRATION_AS_OF.slice(0, 4);
  const lastYear = Number(crossingsYear) - 1;
  const level = OFFICIAL_LEVELS.findIndex((l) => l.level === officialTerrorismThreat.level);
  const bandIndex = RUSSIA_BANDS.findIndex((b) => b.label === russiaBand.label);
  const disapprove = rating.disapprove ?? null;

  /* Prototype v2: every figure is drawn with the same gauge, a thin track with
     a fill and, where there is something to compare with, one tick. Six
     different gauges (steps, bands, splits, paired bars) made the row read as
     six different widgets; one gauge used six ways reads as one instrument,
     and every label, number, track and caption sits on the same line across
     the row. */
  const scaleTop = Math.ceil(first.pct / 10) * 10;
  const crossingsTop = Math.max(crossingsYearToDate.total, sameTime.value);
  const firstColour = firstParty ? onLight(firstParty.colour) : "var(--ink)";
  const secondColour = secondParty ? onLight(secondParty.colour) : "var(--ink-faint)";
  const abbreviation = (slug: string, name: string) => POLL_ABBREVIATION[slug] ?? name.slice(0, 3);

  const cells: Cell[] = [
    {
      href: "/threat",
      label: "Terror threat",
      value: officialTerrorismThreat.level,
      // The meaning travels with the level, so a change of level cannot
      // leave the old meaning printed underneath it.
      spoken: `Level ${level + 1} of ${OFFICIAL_LEVELS.length}: ${officialTerrorismThreat.meaning}.`,
      gauge: { fill: ((level + 1) / OFFICIAL_LEVELS.length) * 100, steps: OFFICIAL_LEVELS.length },
      left: `Level ${level + 1} of ${OFFICIAL_LEVELS.length}`,
      right: OFFICIAL_LEVELS[OFFICIAL_LEVELS.length - 1].level,
      source: "Official",
    },
    {
      href: "/threat",
      label: "Russia pressure",
      value: `${russiaScore}`,
      suffix: "/100",
      spoken: `${russiaBand.label}: band ${bandIndex + 1} of ${RUSSIA_BANDS.length} on our 0 to 100 scale.`,
      gauge: { fill: russiaScore, steps: RUSSIA_BANDS.length },
      left: russiaBand.label,
      right: `Band ${bandIndex + 1} of ${RUSSIA_BANDS.length}`,
      source: "Our assessment",
    },
    {
      href: "/prime-minister",
      label: "PM approval",
      value: `${rating.net != null && rating.net > 0 ? "+" : ""}${rating.net}`,
      suffix: "net",
      spoken: `${rating.approve}% approve${disapprove != null ? `, ${disapprove}% disapprove` : ""}.`,
      // Approve fills from the left, disapprove from the right; whatever is
      // neither is the gap between them.
      gauge: { fill: rating.approve, against: disapprove ?? undefined },
      left: `${rating.approve}% approve`,
      right: disapprove != null ? `${disapprove}% disapprove` : undefined,
      source: rating.pollster,
    },
    {
      href: "/immigration",
      label: "Small boats",
      value: crossingsYearToDate.total.toLocaleString("en-GB"),
      spoken:
        sameTime.change === 0
          ? `Level with this point in ${lastYear}.`
          : `${Math.abs(sameTime.change)}% ${sameTime.change < 0 ? "lower" : "higher"} than this point in ${lastYear}, when it was ${sameTime.value.toLocaleString("en-GB")}.`,
      gauge: { fill: (crossingsYearToDate.total / crossingsTop) * 100, tick: (sameTime.value / crossingsTop) * 100 },
      left: `${crossingsYear} so far`,
      right: `${lastYear}: ${sameTime.value.toLocaleString("en-GB")}`,
      tickLegend: true,
      source: "Home Office",
    },
    {
      href: "/polls",
      label: `${firstName} lead`,
      value: `${gap > 0 ? "+" : ""}${gap}`,
      suffix: "pts",
      spoken: `${firstName} ${first.pct.toFixed(1)}%, ${secondName} ${second.pct.toFixed(1)}%, in the rolling average of BPC polls.`,
      gauge: {
        fill: (first.pct / scaleTop) * 100,
        tick: (second.pct / scaleTop) * 100,
        fillColour: firstColour,
        tickColour: secondColour,
      },
      left: `${abbreviation(first.party, firstName)} ${first.pct.toFixed(1)}`,
      right: `${abbreviation(second.party, secondName)} ${second.pct.toFixed(1)}`,
      tickLegend: true,
      tickLegendColour: secondColour,
      source: "PollCheck",
    },
    {
      href: "/elections",
      label: "Next election",
      value: days != null ? days.toLocaleString("en-GB") : "—",
      suffix: days != null ? "days" : undefined,
      spoken: generalElection ? `By ${longDate(generalElection.date)} at the latest.` : "",
      gauge: { fill: termGone ?? 0 },
      left: new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(utc(LAST_GENERAL_ELECTION)),
      right: deadlineLabel,
      source: "Fixed-term rules",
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
      {/* One solid sheet (content, so not glass): a hairline ring and one soft
          shadow for lift. Dividers are inset, so no line touches the sheet's
          edge, and a cell's hover shape is concentric with the sheet: its
          radius is the sheet's less the sheet's padding. */}
      <Reveal className="glance grid grid-cols-2 rounded-[1.75rem] bg-[color:var(--paper-raised)] p-2 md:grid-cols-3 lg:grid-cols-6 lg:rounded-[2rem]">
        {cells.map((cell, index) => (
          <div key={cell.href + cell.label} className="glance-cell reveal-item" data-index={index}>
            <Link href={cell.href} className="tap group flex h-full flex-col rounded-[1.25rem] px-3.5 py-4 transition-colors hover:bg-[color:var(--paper-sunk)]/60 sm:px-5 sm:py-5 lg:rounded-[1.5rem]">
              <span className="flex items-center gap-1 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-ink-soft sm:text-[0.7rem]">
                {cell.label}
                <span aria-hidden="true" className="text-[0.95rem] leading-none text-ink-faint opacity-0 transition-opacity group-hover:opacity-100">
                  ›
                </span>
              </span>

              <span className="mt-2.5 flex items-baseline gap-1.5">
                <span className="font-display text-[2.2rem] font-bold leading-none tracking-[-0.025em] tabular sm:text-[2.75rem]">
                  {cell.value}
                </span>
                {cell.suffix ? (
                  <span className="text-[0.8rem] font-semibold text-ink-faint sm:text-[0.88rem]">{cell.suffix}</span>
                ) : null}
              </span>
              <span className="sr-only">{cell.spoken}</span>

              <span className="mt-auto pt-5" aria-hidden="true">
                <Gauge {...cell.gauge} />
                <span className="mt-2 flex flex-wrap justify-between gap-x-2 text-[0.7rem] font-medium leading-tight text-ink-soft tabular sm:text-[0.76rem]">
                  <span className="whitespace-nowrap">{cell.left}</span>
                  {cell.right ? (
                    <span className="ml-auto inline-flex items-center gap-1 whitespace-nowrap text-ink-faint">
                      {cell.tickLegend ? (
                        <span className="inline-block h-2.5 w-[2px] rounded-full" style={{ background: cell.tickLegendColour ?? "var(--ink-soft)" }} />
                      ) : null}
                      {cell.right}
                    </span>
                  ) : null}
                </span>
              </span>

              <span className="mt-3 text-[0.66rem] text-ink-faint sm:text-[0.7rem]">{cell.source}</span>
            </Link>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

type GaugeProps = {
  /** How far along its own scale the figure sits, 0 to 100. */
  fill: number;
  /** A comparison on the same scale, drawn as one tick. */
  tick?: number;
  /** A second share filling in from the right end (disapprove, against approve). */
  against?: number;
  /** Notches marking a scale made of steps (the five threat levels, the five bands). */
  steps?: number;
  fillColour?: string;
  tickColour?: string;
};

type Cell = {
  href: string;
  label: string;
  value: string;
  suffix?: string;
  /** What the gauge shows, in words, for screen readers. */
  spoken: string;
  gauge: GaugeProps;
  left: string;
  right?: string;
  /** The right-hand caption names the tick. */
  tickLegend?: boolean;
  tickLegendColour?: string;
  source: string;
};

/** The one gauge: a 6px track, a fill, and optionally a tick, a second fill or notches. */
function Gauge({ fill, tick, against, steps, fillColour = "var(--ink)", tickColour = "var(--ink-soft)" }: GaugeProps) {
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  return (
    <span className="relative block h-1.5 rounded-full bg-[color:var(--paper-sunk)]">
      <span
        className="bar-grow absolute inset-y-0 left-0 rounded-full"
        style={{ width: `${clamp(fill)}%`, background: fillColour, animationDelay: "1.1s" }}
      />
      {against != null ? (
        <span
          className="absolute inset-y-0 right-0 rounded-full"
          style={{ width: `${clamp(against)}%`, background: "var(--oxblood)", opacity: 0.55 }}
        />
      ) : null}
      {steps
        ? Array.from({ length: steps - 1 }, (_, i) => (
            <span
              key={i}
              className="absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[color:var(--paper-raised)]"
              style={{ left: `${((i + 1) / steps) * 100}%` }}
            />
          ))
        : null}
      {tick != null ? (
        <span
          className="absolute top-1/2 h-3.5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[color:var(--paper-raised)]"
          style={{ left: `${clamp(tick)}%`, background: tickColour }}
        />
      ) : null}
    </span>
  );
}
