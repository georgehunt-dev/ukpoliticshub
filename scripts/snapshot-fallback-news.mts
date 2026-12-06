/**
 * Writes data/generated/fallback-news.json: the stories the news table shows
 * if every live feed fails at once.
 * Run: npx tsx scripts/snapshot-fallback-news.mts
 *
 * The list used to be typed by hand, and five of its six stories were
 * credited to outlets that had not published them: a CNN piece shown as the
 * BBC's, New Statesman pieces as the Guardian's and the Spectator's. On a
 * page whose point is who said what, a fallback has to meet the same bar as
 * the live table, so it is now a snapshot of the live feeds themselves: the
 * newest story from each carried masthead, with its own link and date.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { carriedOutlets } from "@/data/news";
import { getNews } from "@/lib/news";

const { items, usingFallback } = await getNews();
if (usingFallback) {
  throw new Error("Live feeds are down, so there is nothing real to snapshot. Try again later.");
}

const picked = carriedOutlets
  .map((outlet) =>
    items
      .filter((item) => item.outlet === outlet.id)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0]
  )
  .filter((item): item is NonNullable<typeof item> => Boolean(item))
  .map(({ title, url, outlet, publishedAt, summary }) => ({ title, url, outlet, publishedAt, summary }));

const out = path.join(process.cwd(), "data", "generated", "fallback-news.json");
await fs.writeFile(out, JSON.stringify({ snapshotAt: new Date().toISOString(), items: picked }, null, 2) + "\n");
console.log(`${picked.length} stories from ${carriedOutlets.length} carried outlets -> ${out}`);
for (const item of picked) console.log(`  ${item.outlet.padEnd(12)} ${item.publishedAt.slice(0, 10)}  ${item.title.slice(0, 70)}`);
