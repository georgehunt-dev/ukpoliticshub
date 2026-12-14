import type { Source } from "@/lib/types";

/**
 * Irregular migration tracker.
 *
 * Terminology note, because it matters here more than anywhere else on the
 * site. Until February 2026 the Home Office's statistical term was "irregular
 * migration". From the year-ending-December-2025 release (published 26
 * February 2026) it became "illegal entry routes", and the page used to say
 * the former was still the official term. This page keeps "irregular" in its
 * own words and quotes whichever term a source used; whether to keep it now
 * the statistics have changed is an open editorial decision, not settled
 * here. Claiming asylum is lawful however someone arrived, though entering
 * without permission can be a separate offence.
 *
 * Every figure below is a published Home Office or Commons Library statistic.
 * We do not model, project or estimate anything on this page.
 */

export const IMMIGRATION_AS_OF = "2026-12-10";

/**
 * People arriving by small boat, 1 January to 10 December 2026: the sum of the
 * Home Office's own published daily figures (sheet SB_01 of the time series
 * published 11 December). The Home Office prints no calendar year-to-date
 * total, so this is plain addition of its figures, as the August total was.
 *
 * The same-point figures below are summed from the same sheet to the same
 * date. Until this refresh they were not: 2026 was counted to 9 August while
 * 2025 and 2024 were January-to-July totals, which made the fall look larger
 * than it was.
 */
const YEAR_TO_DATE_TOTAL = 25636;

/**
 * Percentage change from a published same-point figure to this year's, in
 * whole points. Derived rather than stored: all three numbers are printed
 * side by side, so a reader can check the arithmetic in their head, and a
 * hand-written percentage silently stops matching the totals it describes the
 * first time one of them is refreshed without the other. This is arithmetic on
 * two published figures, not a figure of our own.
 */
function changeOnSamePoint(previous: number): number {
  return Math.round(((YEAR_TO_DATE_TOTAL - previous) / previous) * 100);
}

export const crossingsYearToDate = {
  total: YEAR_TO_DATE_TOTAL,
  label: "People arriving by small boat in 2026 so far",
  provisional: true,
  comparisons: [
    { label: "Same point in 2025", value: 39292, change: changeOnSamePoint(39292) },
    { label: "Same point in 2024", value: 33973, change: changeOnSamePoint(33973) },
  ],
  note: "In the year to September 2026, 395 small boats arrived, 49% fewer than the 775 in the previous year, while the number of people arriving fell by 42%. The average number of people per boat rose from 59 to 67.",
  /** The note is from the quarterly release, not the daily data above it. */
  noteSource: {
    label: "Home Office, How many people come to the UK via illegal entry routes? (year ending September 2026)",
    url: "https://www.gov.uk/government/statistics/immigration-system-statistics-year-ending-september-2026/how-many-people-come-to-the-uk-via-illegal-entry-routes",
    date: "2026-11-26",
  } satisfies Source,
  source: {
    label: "Home Office, small boat activity in the English Channel (daily figures to 10 December)",
    url: "https://www.gov.uk/government/publications/migrants-detected-crossing-the-english-channel-in-small-boats",
    date: "2026-12-11",
  } satisfies Source,
};

/** Final Home Office totals for each completed calendar year, as published.
 *  The type still allows null so a year can be left blank rather than guessed
 *  if a clean figure is ever genuinely unavailable. */
export const crossingsByYear: { year: number; total: number | null; note?: string }[] = [
  { year: 2022, total: 45774, note: "Record year" },
  { year: 2023, total: 29437, note: "Down 36% on 2022" },
  { year: 2024, total: 36816, note: "Up 25% on 2023" },
  { year: 2025, total: 41472, note: "Up 13% on 2024: second highest on record" },
  { year: 2026, total: YEAR_TO_DATE_TOTAL, note: "1 January to 10 December, provisional" },
];

export const crossingsByYearSource: Source = {
  label: "Home Office, Illegal entry routes to the UK summary tables, IER_01 (year ending September 2026)",
  url: "https://www.gov.uk/government/statistics/immigration-system-statistics-year-ending-september-2026",
  date: "2026-11-26",
};

export const crossingsYearNote =
  "Each completed year is the Home Office's final total for that calendar year. The 2026 row is a running year-to-date count and is not comparable with the full years above it: the two are easy to confuse, and a part-year tally read as an annual total is the mistake to watch for. The wider figure for all detected irregular arrivals is larger than the small-boat figure in every year: in the year to September 2026 small boats were 86% of them (26,581 of 31,077).";

/** The wider system, so the headline number is not read in isolation. */
export const asylumSystem: {
  label: string;
  value: string;
  change?: string;
  detail: string;
  source: Source;
}[] = [
  {
    label: "Awaiting an initial asylum decision",
    value: "40,887",
    change: "−49% year on year",
    detail:
      "People at the end of September 2026, down from 80,841 a year earlier and 77% below the June 2023 peak.",
    source: {
      label: "Home Office, How many people are in the UK asylum system? (year ending September 2026)",
      url: "https://www.gov.uk/government/statistics/immigration-system-statistics-year-ending-september-2026/how-many-people-are-in-the-uk-asylum-system",
      date: "2026-11-26",
    },
  },
  {
    label: "Housed in asylum hotels",
    value: "13,185",
    change: "−64% year on year",
    detail:
      "14% of the 93,453 people receiving asylum support at the end of September 2026, down from 36,273 a year earlier and 76% below the September 2023 peak of 56,018. Provisional.",
    source: {
      label: "Home Office, How many people are in the UK asylum system? (year ending September 2026)",
      url: "https://www.gov.uk/government/statistics/immigration-system-statistics-year-ending-september-2026/how-many-people-are-in-the-uk-asylum-system",
      date: "2026-11-26",
    },
  },
  {
    label: "Asylum-related returns",
    value: "13,039",
    change: "+10% year on year",
    detail:
      "In the year to September 2026, the most since the series began in 2010: 4,210 enforced and 8,829 voluntary. Provisional.",
    source: {
      label: "Home Office, How many people are returned from the UK? (year ending September 2026)",
      url: "https://www.gov.uk/government/statistics/immigration-system-statistics-year-ending-september-2026/how-many-people-are-returned-from-the-uk",
      date: "2026-11-26",
    },
  },
];


/** Context a newcomer needs before reading any of the numbers above. */
export const plainEnglish = [
  {
    q: "What counts as “irregular” arrival?",
    a: "Arriving without prior permission: overwhelmingly by small boat across the Channel, plus smaller numbers detected at ports or arriving by air without adequate documents. In the year to September 2026 small boats were 86% of all such detections.",
  },
  {
    q: "Is claiming asylum illegal?",
    a: "No. Claiming asylum is lawful under the Refugee Convention regardless of how someone entered. Entering without permission can be a separate offence, and whether it should be prosecuted is a live political argument. The Home Office's statistics called these arrivals “irregular migration” until February 2026 and now call them “illegal entry routes”.",
  },
  {
    q: "Why do the numbers jump around so much?",
    a: "Crossings are highly weather-dependent: a single calm week can produce more arrivals than a stormy month. Day-to-day figures are close to meaningless; the year-to-date comparison is the number worth watching.",
  },
];

/** How each of the six parties would handle it, in their own stated terms. */
export const partyPositions: { party: string; position: string }[] = [
  {
    party: "labour",
    position:
      "Enforcement co-operation with France and faster asylum processing to cut the backlog and hotel use. The UK-France returns pilot ended in October 2026; the government has since reopened a capped refugee resettlement scheme and is legislating to speed up appeals and removals. Points to the year-on-year fall shown above as evidence the approach is working.",
  },
  {
    party: "reform",
    position:
      "Treats crossings as the central issue in British politics and calls for sharply tougher deterrence and removals; argues falls are weather and French enforcement rather than government policy.",
  },
  {
    party: "conservative",
    position:
      "Argues the fall does not go far enough and that a removals-based deterrent is needed, having pursued that approach in government to 2024.",
  },
  {
    party: "liberal-democrats",
    position:
      "Emphasises safe and legal routes and faster decision-making, arguing that deterrence-first policy has repeatedly failed to reduce crossings. Since August 2026 it has called for the UK to join the EU's Migration and Asylum Pact, so that small-boat arrivals can be returned to the first EU country they entered.",
  },
  {
    party: "green",
    position:
      "Opposes deterrence-based policy outright, favouring expanded safe routes and an end to hotel-based accommodation.",
  },
  {
    party: "restore-britain",
    position:
      "The furthest-reaching position of the six: large-scale deportation of people in the UK without permission, a net-negative immigration target overall, and a \"red list\" of countries from which immigration would end, announced at its October 2026 conference.",
  },
];

export const trackerCaveat =
  "Figures are official Home Office and Commons Library statistics, reproduced as published. Daily small-boat data is provisional and revised. The running total for this year is our addition of its daily counts. We publish no estimate or projection of our own on this page.";
