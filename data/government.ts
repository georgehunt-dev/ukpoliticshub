import type { Source } from "@/lib/types";

/** The sitting Prime Minister and how the country rates him and his government. */

export const primeMinister = {
  slug: "andy-burnham",
  name: "Andy Burnham",
  party: "labour" as const,
  office: "Prime Minister of the United Kingdom",
  seat: "MP for Makerfield",
  since: "2026-07-20",
  sinceLabel: "20 July 2026",
  precis:
    "Mayor of Greater Manchester for nine years, and before that a cabinet minister under Gordon Brown, Burnham became the UK's seventh Prime Minister in a decade after Keir Starmer resigned in June 2026. He returned to the Commons through the Makerfield by-election in order to be eligible, then took the Labour leadership unopposed on 379 nominations, more than 94% of the parliamentary party.",
  sources: [
    {
      label: "GOV.UK, The Rt Hon Andy Burnham MP",
      url: "https://www.gov.uk/government/people/andy-burnham",
      date: "2026-12-06",
    },
    {
      label: "NPR, Andy Burnham succeeds Keir Starmer as the UK's 7th prime minister in 10 years",
      url: "https://www.npr.org/2026/07/19/nx-s1-5895993/andy-burnham-prime-minister-keir-starmer",
      date: "2026-07-19",
    },
  ] satisfies Source[],
};

export type Rating = {
  label: string;
  /**
   * Pollsters measure different things. Opinium asks whether people approve of
   * how the PM is doing the job; Ipsos asks whether they are satisfied. The
   * figures are not interchangeable, so each row names its own measure rather
   * than the page calling everything approval.
   */
  positiveTerm?: string;
  negativeTerm?: string;
  approve: number;
  disapprove?: number;
  net?: number;
  pollster: string;
  fieldwork: string;
  note?: string;
  source: Source;
};

export const primeMinisterRatings: Rating[] = [
  {
    label: "Approval of Burnham as Prime Minister",
    approve: 35,
    disapprove: 39,
    net: -4,
    pollster: "Opinium",
    fieldwork: "9-11 December 2026",
    note: "Down eight points, and below zero for the first time since Burnham took office. No major party leader has a positive rating: Kemi Badenoch is on -5.",
    source: {
      label: "Opinium, Voting intention 9th December 2026",
      url: "https://www.opinium.com/resource-center/voting-intention-9th-december-2026/",
      date: "2026-12-12",
    },
  },
  {
    label: "Satisfaction with Burnham as Prime Minister",
    positiveTerm: "satisfied",
    negativeTerm: "dissatisfied",
    approve: 36,
    disapprove: 52,
    net: -16,
    pollster: "Ipsos Political Monitor",
    fieldwork: "3-10 December 2026",
    note: "Dissatisfied up seven points since October, satisfied up one. Ipsos measures satisfaction with the job, which is a different question from Opinium's approval.",
    source: {
      label: "Ipsos, Labour maintains steady lead but dissatisfaction with Burnham rises",
      url: "https://www.ipsos.com/en-uk/labour-maintains-steady-lead-vote-intention-dissatisfaction-burnham-rises",
      date: "2026-12-13",
    },
  },
];


/** "Best Prime Minister" head-to-head: the clearest read on the leadership contest. */
export const bestPrimeMinister = {
  question: "Who would make the most capable Prime Minister",
  pollster: "Ipsos Political Monitor",
  fieldwork: "10-15 September 2026",
  options: [
    { name: "Andy Burnham", party: "labour" as const, pct: 35 },
    { name: "Kemi Badenoch", party: "conservative" as const, pct: 15 },
    { name: "Nigel Farage", party: "reform" as const, pct: 14 },
  ],
  /* The most recent three-way version of this question: Ipsos did not repeat
     it in October, published no November Monitor and did not
     report it in December. Newer polls ask it in
     pairs instead (YouGov, 1-2 November: Burnham 40 to Badenoch's 28, and 50
     to Farage's 22), which cannot be shown on the same bars. */
  source: {
    label: "Ipsos, Labour four points ahead approaching party conference",
    url: "https://www.ipsos.com/en-uk/ipsos-polling-shows-labour-4-points-ahead-approaching-party-conference",
    date: "2026-09-20",
  } satisfies Source,
};


/**
 * How the Labour government as a whole is faring. Kept deliberately
 * qualitative where no clean published number exists. We would rather print
 * a sourced sentence than invent a percentage.
 */
export const governmentStanding = {
  party: "labour" as const,
  label: "The Labour government",
  inOfficeSince: "5 July 2024",
  assessment:
    "In December, 25% told Ipsos they were satisfied with how the government is running the country, up two points since October, and 66% dissatisfied, unchanged.",
  source: {
    label: "Ipsos Political Monitor, December 2026",
    url: "https://www.ipsos.com/en-uk/labour-maintains-steady-lead-vote-intention-dissatisfaction-burnham-rises",
    date: "2026-12-13",
  } satisfies Source,
};

