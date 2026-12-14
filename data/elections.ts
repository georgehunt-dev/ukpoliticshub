import type { PhotoSlug } from "@/lib/photos";
import type { ElectionEvent, PartySlug, Source } from "@/lib/types";

export const upcomingElections: ElectionEvent[] = [
  {
    name: "Local elections",
    date: "2027-05-06",
    certainty: "scheduled",
    // The Assembly election used to be noted here too. It is now its own entry
    // on the same polling-day card, so saying it twice reads as an error.
    detail:
      "All local authorities in Northern Ireland, Scotland and Wales, a tranche of English councils, and several directly elected English mayoralties.",
    source: {
      label: "Wikipedia, 2027 United Kingdom local elections",
      url: "https://en.wikipedia.org/wiki/2027_United_Kingdom_local_elections",
    },
  },
  {
    name: "Northern Ireland Assembly election",
    date: "2027-05-06",
    certainty: "scheduled",
    detail:
      "Set in law for the first Thursday in May, five years after the 2022 election. The Secretary of State can move it by up to two months either way, and an earlier collapse of the Assembly would bring it forward.",
    source: {
      label: "Northern Ireland Act 1998, section 31",
      url: "https://www.legislation.gov.uk/ukpga/1998/47/section/31",
      date: "2026-12-06",
    },
  },
  {
    name: "United Kingdom general election",
    date: "2029-08-15",
    certainty: "deadline",
    detail:
      "The latest possible date under the Dissolution and Calling of Parliament Act 2022. A Prime Minister may call one at any point before this.",
    source: {
      label: "BritPolls, When is the next UK election?",
      url: "https://britpolls.co.uk/news/uk-2029-election-date/",
    },
  },
];

/**
 * What to show beside a past contest. A portrait is of the person, not of the
 * night: captioned as a portrait so it is never read as press photography of
 * the count itself. Where no one figure carries the story, a photograph does.
 */
export type ResultImage =
  | { kind: "portrait"; slug: string; name: string; caption: string }
  | { kind: "photo"; slug: PhotoSlug; alt: string; caption: string };

/**
 * Who won a single-seat contest, for the one-line row on the elections page.
 * Every figure here is already printed in that entry's sourced `detail`; keep
 * the two in step. A contest with no single winner (a day of local and
 * devolved elections) has none.
 */
export type ResultWinner = {
  name: string;
  /** One of our six, or a party we have no page for, as Parliament names and colours it. */
  party: PartySlug | { shortName: string; colour: string };
  share: number;
};

/** Contests already held in this Parliament that tell you something. */
export const recentResults: {
  name: string;
  date: string;
  headline: string;
  detail: string;
  winner?: ResultWinner;
  /** Left out where no one picture carries the contest. */
  image?: ResultImage;
  source: Source;
}[] = [
  {
    name: "Holborn and St Pancras by-election",
    date: "2026-10-08",
    headline: "Labour holds Holborn and St Pancras as the Greens take second",
    detail:
      "Called when Sir Keir Starmer stood down from the Commons on 1 September. Sagal Abdi-Wali held the seat for Labour on 45.2%, down 3.7 points; Green leader Zack Polanski came second on 32.8%, up 22.4 points. Majority 3,364, down from Starmer's 11,572 in 2024; turnout fell 15.5 points to 38.6%.",
    winner: { name: "Sagal Abdi-Wali", party: "labour", share: 45.2 },
    image: {
      kind: "portrait",
      slug: "sagal-abdi-wali",
      name: "Sagal Abdi-Wali",
      caption: "Sagal Abdi-Wali, returned for Holborn and St Pancras",
    },
    // Turnout is on Parliament's basis (valid votes over electorate) for both
    // years, so the fall is like for like. Camden's declaration says 38.76%
    // because it also counts the 108 rejected ballots.
    source: {
      label: "UK Parliament, By-election for Holborn and St Pancras on 8 October 2026",
      url: "https://electionresults.parliament.uk/elections/4557",
      date: "2026-10-08",
    },
  },
  {
    name: "Clacton by-election",
    date: "2026-08-13",
    headline: "Farage holds Clacton on 63.3%",
    detail:
      "Nigel Farage resigned his seat on 8 July amid scrutiny of his personal finances and undeclared gifts, then re-contested it. Labour, the Conservatives, the Liberal Democrats, the Greens and Restore Britain all stood aside, leaving the novelty candidate Count Binface as runner-up on 26.9%. Turnout fell 14.7 points to 44.0%; majority 12,784.",
    winner: { name: "Nigel Farage", party: "reform", share: 63.3 },
    image: {
      kind: "portrait",
      slug: "nigel-farage",
      name: "Nigel Farage",
      caption: "Nigel Farage, returned for Clacton",
    },
    // Figures from Parliament. Its turnout is valid votes over electorate, in
    // 2024 (58.7%) as in 2026; the 44.4% this used to say counted rejected
    // ballots against a different 2024 base. The reasons for the resignation
    // are from the Wikipedia article on the by-election.
    source: {
      label: "UK Parliament, By-election for Clacton on 13 August 2026",
      url: "https://electionresults.parliament.uk/elections/4556",
      date: "2026-08-13",
    },
  },
  {
    name: "Makerfield by-election",
    date: "2026-06-18",
    headline: "Burnham returns to the Commons",
    detail:
      "Held so Andy Burnham could re-enter Parliament and stand for the Labour leadership, party rules requiring any candidate to be an MP. He won on 54.8% with a majority of 9,231, and became Prime Minister on 20 July. Restore Britain took 6.8% and third place, ahead of the Conservatives.",
    winner: { name: "Andy Burnham", party: "labour", share: 54.8 },
    image: {
      kind: "portrait",
      slug: "andy-burnham",
      name: "Andy Burnham",
      caption: "Andy Burnham, returned for Makerfield",
    },
    source: {
      label: "UK Parliament, By-election for Makerfield on 18 June 2026",
      url: "https://electionresults.parliament.uk/elections/4555",
      date: "2026-06-18",
    },
  },
  {
    name: "Aberdeen South by-election",
    date: "2026-06-18",
    headline: "Conservatives take Aberdeen South from the SNP",
    detail:
      "Douglas Lumsden won the seat with 49.5% and a majority of 6,050 over the SNP, who had held it by 3,758 in 2024. Reform UK came third on 8.6% and Labour fourth on 5.4%, down from second. Turnout fell from 59.9% to 38.0%.",
    winner: { name: "Douglas Lumsden", party: "conservative", share: 49.5 },
    image: {
      kind: "portrait",
      slug: "douglas-lumsden",
      name: "Douglas Lumsden",
      caption: "Douglas Lumsden, returned for Aberdeen South",
    },
    source: {
      label: "UK Parliament, By-election for Aberdeen South on 18 June 2026",
      url: "https://electionresults.parliament.uk/elections/4553",
      date: "2026-06-18",
    },
  },
  {
    name: "Arbroath and Broughty Ferry by-election",
    date: "2026-06-18",
    headline: "SNP hold Arbroath and Broughty Ferry",
    // Parliament's page prints the majority as 5,178; its own vote counts
    // (9,802 and 4,524), and its Members API, make it 5,278.
    detail:
      "Lara Bird held the seat for the SNP on 41.2%, with a majority of 5,278 over the Conservatives, up from 859 over Labour in 2024. Reform UK came third on 18.3% and Labour fourth on 15.4%. Turnout fell from 57.9% to 31.3%.",
    winner: { name: "Lara Bird", party: { shortName: "SNP", colour: "#fff685" }, share: 41.2 },
    image: {
      kind: "portrait",
      slug: "lara-bird",
      name: "Lara Bird",
      caption: "Lara Bird, returned for Arbroath and Broughty Ferry",
    },
    source: {
      label: "UK Parliament, By-election for Arbroath and Broughty Ferry on 18 June 2026",
      url: "https://electionresults.parliament.uk/elections/4554",
      date: "2026-06-18",
    },
  },
  {
    name: "Gorton and Denton by-election",
    date: "2026-02-26",
    headline: "Greens win their first ever Westminster by-election",
    detail:
      "Hannah Spencer took the seat from Labour on 40.7%, with a majority of 4,402: the party's best by-election share before it was 10.2%, in Somerton and Frome in 2023. Reform UK second, Labour third. Green membership passed 200,000 within days.",
    winner: { name: "Hannah Spencer", party: "green", share: 40.7 },
    image: {
      kind: "portrait",
      slug: "hannah-spencer",
      name: "Hannah Spencer",
      caption: "Hannah Spencer, the Greens' by-election winner",
    },
    source: {
      label: "UK Parliament, By-election for Gorton and Denton on 26 February 2026",
      url: "https://electionresults.parliament.uk/elections/4531",
      date: "2026-02-26",
    },
  },
  {
    name: "Local, Scottish Parliament and Senedd elections",
    date: "2026-05-07",
    headline: "Three sets of elections on one day",
    detail:
      "UK local elections were held alongside the Scottish Parliament and Welsh Senedd elections: the first nationwide test of the post-2024 party landscape.",
    // No single figure carries a three-nation polling day, so this one has no
    // picture. It used to carry the polling-station sign, which the house
    // rules keep off the site as a weak picture.
    source: {
      label: "Wikipedia, 2026 United Kingdom local elections",
      url: "https://en.wikipedia.org/wiki/2026_United_Kingdom_local_elections",
      date: "2026-05-07",
    },
  },
  {
    name: "Runcorn and Helsby by-election",
    date: "2025-05-01",
    headline: "Reform UK take Runcorn and Helsby from Labour by six votes",
    detail:
      "Sarah Pochin won by six votes, 12,645 to Labour's 12,639, in a seat Labour had held by 14,696 in 2024. Each took 38.7%. The Conservatives came third on 7.2%. Turnout fell from 59.7% to 46.2%.",
    winner: { name: "Sarah Pochin", party: "reform", share: 38.7 },
    image: {
      kind: "portrait",
      slug: "sarah-pochin",
      name: "Sarah Pochin",
      caption: "Sarah Pochin, returned for Runcorn and Helsby",
    },
    source: {
      label: "UK Parliament, By-election for Runcorn and Helsby on 1 May 2025",
      url: "https://electionresults.parliament.uk/elections/3929",
      date: "2025-05-01",
    },
  },
];
