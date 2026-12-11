import type { MetadataRoute } from "next";

/**
 * Who may crawl the site.
 *
 * The rule is not "search good, AI bad". It is whether a crawler sends
 * readers back. Google, Bing and DuckDuckGo list us; ChatGPT search and
 * Perplexity cite us by name and link. All of those are welcome, and the
 * December 2026 work on canonicals, share cards and the sitemap was done
 * to bring exactly that traffic in.
 *
 * The ones turned away below only harvest for model training. They return
 * no readers, no citation and no link, and between them they were about
 * 60% of the crawler traffic that misses the CDN cache and has to be
 * served from compute. That is what pushed Fast Origin Transfer to
 * 5.5 GB of the Hobby plan's 10 GB in December 2026.
 *
 * Seat pages are the expensive case: 650 addresses, each one fetched from
 * compute the first time any edge region is asked for it, so a crawler
 * walking the whole sitemap pays that cost over and over.
 */

/** Crawlers that take the site for training and send nobody back. */
const TRAINING_ONLY = [
  "meta-externalagent", // Meta's AI training crawler: 871 requests in 12 hours, 23% of all traffic
  "meta-webindexer",
  "Amazonbot",
  "Applebot-Extended", // not a crawler: opts out of Apple Intelligence training. Plain Applebot still crawls for Siri and Spotlight
  "Bytespider",
  "CCBot", // Common Crawl, the corpus most other training sets are built from
  "ClaudeBot", // Anthropic's training crawler; Claude-SearchBot below still cites
  "Diffbot",
  "Omgilibot",
  "PanguBot",
  "Timpibot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      /*
       * Named before the wildcard on purpose. A crawler obeys the most
       * specific group that matches its name and ignores the rest, so these
       * have to carry their own Allow for the pages they may still read.
       */
      {
        userAgent: [
          "Googlebot",
          "Google-Extended", // not a crawler: whether Gemini may use our pages, including to ground answers with links. Googlebot does the crawling, and AI Overviews follow Googlebot.
          "Bingbot",
          "DuckDuckBot",
          "OAI-SearchBot", // ChatGPT search: cites and links
          "ChatGPT-User", // a person in ChatGPT following a link to us
          "PerplexityBot",
          "Perplexity-User",
          "Claude-SearchBot",
          "Claude-User",
          "Applebot",
        ],
        allow: "/",
      },
      { userAgent: TRAINING_ONLY, disallow: "/" },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: "https://ukpoliticshub.com/sitemap.xml",
  };
}
