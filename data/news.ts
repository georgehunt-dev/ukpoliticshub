import fallbackSnapshot from "@/data/generated/fallback-news.json";
import type { NewsItem, NewsOutlet } from "@/lib/types";

/**
 * Outlet lean, fixed per masthead on a −10 (left) to +10 (right) scale.
 *
 * We rate the outlet, not the individual article, and the rating is stable:
 * a reader can learn where each masthead sits and read accordingly. The
 * reasoning and its limits are set out in full at /how-we-work.
 *
 * Positions draw on Ofcom news-consumption research, the Reuters Institute
 * Digital News Report's audience left–right placement, and published YouGov
 * perception surveys. Where those disagree we take the midpoint.
 */
/**
 * Crude but explicit politics test, used only where an outlet publishes a
 * general news feed rather than a politics one. Better to under-include than
 * to fill a politics table with showbusiness.
 */
const POLITICS =
  /\b(politic|parliament|westminster|downing street|no\.?\s?10|prime minister|minister|mp|mps|labour|tory|tories|conservative|reform uk|farage|burnham|badenoch|davey|polanski|lowe|budget|chancellor|by-election|election|commons|lords|whitehall|home office|immigration|asylum|nhs|starmer)\b/i;

export const outlets: NewsOutlet[] = [
  {
    id: "novara",
    name: "Novara Media",
    bias: -9,
    feed: "https://novaramedia.com/feed/",
    homepage: "https://novaramedia.com",
  },
  {
    id: "guardian",
    name: "The Guardian",
    bias: -6,
    feed: "https://www.theguardian.com/politics/rss",
    homepage: "https://www.theguardian.com/politics",
  },
  {
    id: "mirror",
    name: "Daily Mirror",
    bias: -6,
    feed: "https://www.mirror.co.uk/news/politics/?service=rss",
    homepage: "https://www.mirror.co.uk/news/politics/",
  },
  {
    id: "independent",
    name: "The Independent",
    bias: -4,
    feed: "https://www.independent.co.uk/news/uk/politics/rss",
    homepage: "https://www.independent.co.uk/news/uk/politics",
  },
  {
    id: "channel4",
    name: "Channel 4 News",
    bias: -3,
    feed: "https://www.channel4.com/news/feed",
    homepage: "https://www.channel4.com/news/",
  },
  {
    id: "bbc",
    name: "BBC News",
    bias: -1,
    feed: "https://feeds.bbci.co.uk/news/politics/rss.xml",
    homepage: "https://www.bbc.co.uk/news/politics",
  },
  {
    id: "sky",
    name: "Sky News",
    bias: -1,
    feed: "https://feeds.skynews.com/feeds/rss/politics.xml",
    homepage: "https://news.sky.com/politics",
  },
  {
    id: "ft",
    name: "Financial Times",
    bias: 1,
    feed: "https://www.ft.com/world/uk?format=rss",
    homepage: "https://www.ft.com/world/uk",
  },
  {
    id: "times",
    name: "The Times",
    bias: 3,
    notCarried: "publishes no open RSS feed",
    homepage: "https://www.thetimes.com/politics",
  },
  {
    id: "spectator",
    name: "The Spectator",
    bias: 6,
    notCarried: "publishes no open RSS feed",
    homepage: "https://www.spectator.co.uk",
  },
  {
    id: "telegraph",
    name: "The Daily Telegraph",
    bias: 6,
    /* The politics feed (https://www.telegraph.co.uk/politics/rss.xml) has
       answered automated requests with a 402 "unusual activity" page since
       5 November 2026, from this machine and from the GitHub runners that
       record coverage nightly. That is the publisher choosing not to serve
       bots, and we do not dress requests up as a browser to get round it.
       Restore the feed line if it starts answering again. */
    notCarried: "has refused automated requests to its RSS feed since November 2026",
    homepage: "https://www.telegraph.co.uk/politics/",
  },
  {
    id: "sun",
    name: "The Sun",
    bias: 6,
    feed: "https://www.thesun.co.uk/news/politics/feed/",
    homepage: "https://www.thesun.co.uk/news/politics/",
  },
  {
    id: "mail",
    name: "Daily Mail",
    bias: 7,
    feed: "https://www.dailymail.co.uk/news/index.rss",
    politicsFilter: POLITICS,
    homepage: "https://www.dailymail.co.uk/news/politics/index.html",
  },
  {
    id: "express",
    name: "Daily Express",
    bias: 7,
    feed: "https://www.express.co.uk/posts/rss/139/politics",
    homepage: "https://www.express.co.uk/news/politics",
  },
  {
    id: "gbnews",
    name: "GB News",
    bias: 8,
    feed: "https://www.gbnews.com/feeds/politics.rss",
    homepage: "https://www.gbnews.com/politics",
  },
];

export const outletById = Object.fromEntries(outlets.map((o) => [o.id, o]));

/** The mastheads in the news table, and the rated ones that are not. */
export const carriedOutlets = outlets.filter((o) => o.feed);
export const uncarriedOutlets = outlets.filter((o) => !o.feed);

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
  "eighteen", "nineteen", "twenty"];

/**
 * A count for running copy, in words up to twenty. Copy used to say "thirteen
 * feeds" in four places as a literal, and went on saying it after a feed was
 * dropped. Counted from the list instead, it cannot drift.
 */
export function countInWords(n: number): string {
  return WORDS[n] ?? String(n);
}

export const FEED_COUNT = carriedOutlets.length;

/**
 * Shown only if every live feed fails at once. A dated snapshot of the live
 * feeds, regenerated with scripts/snapshot-fallback-news.mts, so each story is
 * credited to the outlet that actually published it.
 */
export const fallbackNews: NewsItem[] = fallbackSnapshot.items;

