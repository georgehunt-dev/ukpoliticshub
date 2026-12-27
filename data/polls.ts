import type { Poll, PollEntry, Source } from "@/lib/types";

/**
 * The Race for No.10.
 *
 * Headline figures are a rolling average of published British Polling Council
 * members' voting-intention polls. We report an existing published average
 * rather than computing our own, so the number on the front page is one a
 * reader can independently check.
 */

export const POLL_AVERAGE_AS_OF = "2026-12-24";

export const POLL_AVERAGE_SOURCE: Source = {
  label: "PollCheck, 7-poll moving average",
  url: "https://www.pollcheck.co.uk/gb-polls",
  date: "2026-12-24",
};

export const pollAverage: PollEntry[] = [
  { party: "labour", pct: 27.4, change: 0 },
  { party: "conservative", pct: 22.6, change: 0 },
  { party: "reform", pct: 20.7, change: 0 },
  { party: "liberal-democrats", pct: 10.4, change: 0 },
  { party: "green", pct: 9.4, change: 0 },
  /* Not on the same basis as the five above, and the source says so. It is a
     7-poll average of only the polls that report the party at all, and the
     figure depends heavily on how the question is put: in the 30 days to
     3 December the source had Restore on 5.4% where pollsters name it in the
     main list of parties, and 2.7% where it appears only on a second screen
     after "another party". It is listed because leaving the party off the
     front page would be the larger distortion, but any note about the gap
     between it and the others has to say this. */
  { party: "restore-britain", pct: 4.4, change: 0 },
];

/** Everything not accounted for by the six parties above. */
export const pollOther = Number(
  (100 - pollAverage.reduce((total, entry) => total + entry.pct, 0)).toFixed(1)
);

/**
 * Movement worth flagging, stated only where a pollster has published the
 * comparison themselves. We do not compute our own change figures.
 */
export const trendNotes: { text: string; source: Source }[] = [
  {
    text:
      "YouGov's 20-21 December poll compared its tracker average over the last month with the month before the Makerfield by-election in June: Labour up eight points and the Conservatives up three, with the Greens down five and Reform UK down four.",
    source: {
      label: "YouGov, Voting intention, 20-21 December 2026",
      url: "https://yougov.com/en-gb/articles/56219-voting-intention-20-21-december-2026-lab-27-con-22-ref-22-ld-12-grn-10",
      date: "2026-12-22",
    },
  },
  {
    text:
      "Opinium's poll of 9-11 December put Labour on 29%, down one point and seven ahead of Reform UK on 22%, unchanged, with the Conservatives down one to 20%.",
    source: {
      label: "Opinium, Voting intention: 9th December 2026",
      url: "https://www.opinium.com/resource-center/voting-intention-9th-december-2026/",
      date: "2026-12-12",
    },
  },
];

/**
 * Individual polls behind the average, each linked to the pollster's own
 * write-up so any figure here can be checked at source.
 *
 * Not all seven in the current average appear. The list only carries polls
 * whose figures we could read on the pollster's own site: several of the
 * pollsters the average draws on publish to clients and aggregators without
 * putting a public write-up out, and listing those from an aggregator's table
 * would be citing a source that is not the one the number came from. The page
 * says as much rather than implying the list is the whole average.
 *
 * Where a pollster published a headline but no figure for a party, the cell is
 * left empty and renders as an em dash. Opinium's and Ipsos's write-ups do not
 * name a Restore Britain figure, so that cell is empty rather than borrowed from an
 * aggregator.
 *
 * YouGov's 29-30 November headline reads "Con 22%, LD 12%" but the figures in
 * the body of the same write-up are Con 23% and LD 11%. The body is the
 * detailed result, so that is what is printed here.
 */
export const recentPolls: Poll[] = [
  {
    pollster: "YouGov",
    fieldwork: "20-21 December 2026",
    sampleSize: 2081,
    url: "https://yougov.com/en-gb/articles/56219-voting-intention-20-21-december-2026-lab-27-con-22-ref-22-ld-12-grn-10",
    results: {
      labour: 27,
      conservative: 22,
      reform: 22,
      "liberal-democrats": 12,
      green: 10,
      "restore-britain": 5,
    },
  },
  {
    pollster: "YouGov",
    fieldwork: "13-14 December 2026",
    sampleSize: 2262,
    url: "https://yougov.com/en-gb/articles/56161-voting-intention-13-14-december-2026-lab-27-ref-21-con-21-ld-12-grn-10",
    results: {
      labour: 27,
      conservative: 21,
      reform: 21,
      "liberal-democrats": 12,
      green: 10,
      "restore-britain": 3,
    },
  },
  {
    pollster: "Opinium",
    fieldwork: "9-11 December 2026",
    sampleSize: 2050,
    url: "https://www.opinium.com/resource-center/voting-intention-9th-december-2026/",
    results: {
      labour: 29,
      reform: 22,
      conservative: 20,
      green: 10,
      "liberal-democrats": 9,
    },
  },
  {
    pollster: "Ipsos",
    fieldwork: "3-10 December 2026",
    sampleSize: 1460,
    url: "https://www.ipsos.com/en-uk/labour-maintains-steady-lead-vote-intention-dissatisfaction-burnham-rises",
    results: {
      labour: 31,
      reform: 23,
      conservative: 21,
      green: 10,
      "liberal-democrats": 8,
    },
  },
  {
    pollster: "YouGov",
    fieldwork: "6-7 December 2026",
    sampleSize: 2221,
    url: "https://yougov.com/en-gb/articles/56128-voting-intention-6-7-december-2026-lab-26-con-22-ref-20-ld-13-grn-10",
    results: {
      labour: 26,
      conservative: 22,
      reform: 20,
      "liberal-democrats": 13,
      green: 10,
      "restore-britain": 3,
    },
  },
  {
    pollster: "YouGov",
    fieldwork: "29-30 November 2026",
    sampleSize: 2255,
    url: "https://yougov.com/en-gb/articles/56097-voting-intention-29-30-november-2026-lab-25-con-22-ref-22-ld-12-grn-10",
    results: {
      labour: 25,
      conservative: 23,
      reform: 22,
      "liberal-democrats": 11,
      green: 10,
      "restore-britain": 3,
    },
  },
  {
    pollster: "YouGov",
    fieldwork: "22-23 November 2026",
    sampleSize: 2246,
    url: "https://yougov.com/en-gb/articles/56028-voting-intention-22-23-november-2026-lab-25-con-22-ref-22-ld-12-grn-10",
    results: {
      labour: 25,
      conservative: 22,
      reform: 22,
      "liberal-democrats": 12,
      green: 10,
      "restore-britain": 4,
    },
  },
  {
    pollster: "Opinium",
    fieldwork: "18-20 November 2026",
    sampleSize: 2050,
    url: "https://www.opinium.com/resource-center/voting-intention-18th-november-2026/",
    results: {
      labour: 30,
      reform: 22,
      conservative: 21,
      green: 10,
      "liberal-democrats": 9,
    },
  },
];
