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

/* Shared type for the small labels around the gauges. */
const SMALL = "text-[0.7rem] font-semibold text-ink-soft sm:text-[0.8rem] lg:text-[0.74rem]";

/** A track the gauges draw in: the sunk parchment, rounded. */
function Track({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={`relative flex h-2.5 overflow-hidden rounded-full bg-[color:var(--paper-sunk)] ${className}`}>
      {children}
    </span>
  );
}

/** Two labelled bars, longest first, scaled to the longer of the two. */
function PairBars({ rows }: { rows: { label: string; value: number; colour: string; strong?: boolean }[] }) {
  const max = Math.max(...rows.map((row) => row.value));
  return (
    <span aria-hidden="true" className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 gap-y-1.5">
      {rows.map((row) => (
        <span key={row.label} className="contents">
          <span
            className={`text-[0.66rem] font-bold uppercase tracking-[0.08em] tabular sm:text-[0.72rem] ${
              row.strong ? "text-ink" : "text-ink-faint"
            }`}
          >
            {row.label}
          </span>
          <span className="flex h-2 rounded-full bg-[color:var(--paper-sunk)]">
            <span
              className="bar-grow block h-full rounded-full"
              style={{ width: `${(row.value / max) * 100}%`, background: row.colour, animationDelay: "1.1s" }}
            />
          </span>
        </span>
      ))}
    </span>
  );
}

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
  /* Whatever is neither approve nor disapprove is left as an unmarked gap. */
  const disapprove = rating.disapprove ?? null;
  const unsure = Math.max(0, 100 - rating.approve - (disapprove ?? 0));

  const cells: {
    href: string;
    label: string;
    value: string;
    suffix?: string;
    /** What the gauge shows, in words, for screen readers. */
    spoken: string;
    gauge: React.ReactNode;
    tag: string;
    accent?: boolean;
  }[] = [
    {
      href: "/threat",
      label: "Terror threat",
      value: officialTerrorismThreat.level,
      // The meaning travels with the level, so a change of level cannot
      // leave the old meaning printed underneath it.
      spoken: `Level ${level + 1} of ${OFFICIAL_LEVELS.length}: ${officialTerrorismThreat.meaning}.`,
      gauge: (
        <>
          <span aria-hidden="true" className="flex h-2.5 gap-[3px]">
            {OFFICIAL_LEVELS.map((step, i) => (
              <span
                key={step.level}
                className="h-full flex-1 first:rounded-l-full last:rounded-r-full"
                style={{
                  background:
                    i === level ? "var(--oxblood)" : i < level ? "rgba(122, 28, 43, 0.32)" : "var(--paper-sunk)",
                }}
              />
            ))}
          </span>
          <span aria-hidden="true" className={SMALL}>
            Level {level + 1} of {OFFICIAL_LEVELS.length}
          </span>
        </>
      ),
      tag: "Official",
      accent: true,
    },
    {
      href: "/threat",
      label: "Russia pressure",
      value: `${russiaScore}`,
      suffix: "/100",
      spoken: `${russiaBand.label}: band ${bandIndex + 1} of ${RUSSIA_BANDS.length} on our 0 to 100 scale.`,
      gauge: (
        <>
          <span aria-hidden="true" className="relative flex h-2.5 gap-[3px]">
            {RUSSIA_BANDS.map((band, i) => (
              <span
                key={band.label}
                className="h-full flex-1 first:rounded-l-full last:rounded-r-full"
                style={{ background: `rgba(15, 31, 56, ${0.07 + i * 0.12})` }}
              />
            ))}
            <span
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[color:var(--paper-raised)] bg-ink shadow-[0_1px_3px_rgba(15,31,56,0.35)]"
              style={{ left: `${russiaScore}%` }}
            />
          </span>
          <span aria-hidden="true" className={SMALL}>
            {russiaBand.label}
          </span>
        </>
      ),
      tag: "Our assessment",
    },
    {
      href: "/prime-minister",
      label: "PM approval",
      value: `${rating.net != null && rating.net > 0 ? "+" : ""}${rating.net}`,
      suffix: "net",
      spoken: `${rating.approve}% approve${disapprove != null ? `, ${disapprove}% disapprove` : ""}.`,
      gauge: (
        <>
          <Track className="gap-[2px]">
            <span className="bar-grow h-full" style={{ width: `${rating.approve}%`, background: "var(--ink)", animationDelay: "1.1s" }} />
            {unsure > 0 ? <span className="h-full" style={{ width: `${unsure}%` }} /> : null}
            {disapprove != null ? (
              <span className="h-full" style={{ width: `${disapprove}%`, background: "var(--oxblood)", opacity: 0.7 }} />
            ) : null}
          </Track>
          {/* Each figure stays whole; in a narrow cell the second drops to its own line, still on the right. */}
          <span aria-hidden="true" className={`${SMALL} flex flex-wrap gap-x-2`}>
            <span className="whitespace-nowrap">{rating.approve}% approve</span>
            {disapprove != null ? <span className="ml-auto whitespace-nowrap">{disapprove}% disapprove</span> : null}
          </span>
        </>
      ),
      tag: rating.pollster,
    },
    {
      href: "/immigration",
      // The year is on the bars, beside last year's, so the label stays on one line.
      label: "Small boats",
      value: crossingsYearToDate.total.toLocaleString("en-GB"),
      spoken:
        sameTime.change === 0
          ? `Level with this point in ${lastYear}.`
          : `${Math.abs(sameTime.change)}% ${sameTime.change < 0 ? "lower" : "higher"} than this point in ${lastYear}, when it was ${sameTime.value.toLocaleString("en-GB")}.`,
      gauge: (
        <PairBars
          rows={[
            { label: crossingsYear, value: crossingsYearToDate.total, colour: "var(--ink)", strong: true },
            { label: String(lastYear), value: sameTime.value, colour: "rgba(15, 31, 56, 0.28)" },
          ]}
        />
      ),
      tag: "Home Office, to date",
    },
    {
      href: "/polls",
      label: `${firstName} lead`,
      value: `${gap > 0 ? "+" : ""}${gap}`,
      suffix: "pts",
      spoken: `${firstName} ${first.pct.toFixed(1)}%, ${secondName} ${second.pct.toFixed(1)}%, in the rolling average of BPC polls.`,
      gauge: (
        <PairBars
          rows={[
            {
              label: POLL_ABBREVIATION[first.party] ?? firstName.slice(0, 3),
              value: first.pct,
              colour: firstParty ? onLight(firstParty.colour) : "var(--ink)",
              strong: true,
            },
            {
              label: POLL_ABBREVIATION[second.party] ?? secondName.slice(0, 3),
              value: second.pct,
              colour: secondParty ? onLight(secondParty.colour) : "var(--ink-faint)",
            },
          ]}
        />
      ),
      tag: "PollCheck",
    },
    {
      href: "/elections",
      label: "Next election",
      value: days != null ? days.toLocaleString("en-GB") : "—",
      suffix: days != null ? "days" : undefined,
      spoken: generalElection ? `By ${longDate(generalElection.date)} at the latest.` : "",
      gauge:
        termGone != null ? (
          <>
            <span aria-hidden="true" className="relative flex h-2.5 rounded-full bg-[color:var(--paper-sunk)]">
              <span className="bar-grow block h-full rounded-full bg-ink" style={{ width: `${termGone}%`, animationDelay: "1.1s" }} />
              <span
                className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[color:var(--paper-raised)] bg-ink shadow-[0_1px_3px_rgba(15,31,56,0.35)]"
                style={{ left: `${termGone}%` }}
              />
            </span>
            <span aria-hidden="true" className={`${SMALL} flex justify-between gap-2`}>
              <span>{LAST_GENERAL_ELECTION.slice(0, 4)}</span>
              <span>{deadlineLabel}</span>
            </span>
          </>
        ) : null,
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
          <div key={cell.href + cell.label} className="reveal-item bg-[color:var(--paper-raised)] lg:bg-transparent">
            <Link
              href={cell.href}
              className="tap group flex h-full flex-col gap-2.5 px-4 pb-4 pt-4 hover:bg-[color:var(--paper-sunk)]/60 sm:px-6 sm:pb-6 sm:pt-6 lg:rounded-[1.5rem] lg:px-5 lg:pb-5 lg:pt-5"
            >
              <span className="flex min-h-[2rem] items-start justify-between gap-2 xl:min-h-0">
                <span className="kicker kicker-muted text-[0.62rem] leading-snug sm:text-[0.72rem] lg:text-[0.66rem]">{cell.label}</span>
                <span
                  aria-hidden="true"
                  className="text-[0.9rem] leading-none text-ink-faint transition-transform group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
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
              <span className="sr-only">{cell.spoken}</span>
              <span className="mt-auto flex flex-col gap-1.5 pt-1">{cell.gauge}</span>
              <span className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-faint sm:text-[0.68rem] lg:text-[0.6rem]">
                {cell.tag}
              </span>
            </Link>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
