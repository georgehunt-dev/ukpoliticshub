/**
 * Records the day's top stories for the weekly email, in
 * data/generated/week-stories.json.
 *
 * The feeds hold only the last day or two, so on a Sunday they cannot say what
 * the week's big story was. This keeps each evening's six biggest events, with
 * the headline from each side, for eight days. A day nobody records is gone
 * for good, which is why it runs from a schedule
 * (.github/workflows/record-week-stories.yml).
 *
 * Idempotent: running twice in a day replaces that day.
 * Run: npx tsx scripts/record-week-stories.mts
 */
import fs from "node:fs/promises";
import path from "node:path";
import { londonToday } from "@/lib/byelections";
import { buildDesk } from "@/lib/events";
import { getNews } from "@/lib/news";
import { weekStories, type StoryNight } from "@/lib/week-stories";

const FILE = path.join(process.cwd(), "data", "generated", "week-stories.json");
const KEEP = 8;

const { items, usingFallback } = await getNews();
const stories = usingFallback ? [] : weekStories(buildDesk(items), 6);
if (!stories.length) {
  console.log("  nothing on both sides in the live feeds, recording nothing");
  process.exit(0);
}

// GitHub often starts the evening job after midnight, and that is still the evening before.
const date = londonToday(new Date(Date.now() - 6 * 3_600_000));
const saved = JSON.parse(await fs.readFile(FILE, "utf8").catch(() => '{"nights":[]}')) as { nights: StoryNight[] };
const nights = [...saved.nights.filter((n) => n.date !== date), { date, stories }].sort((a, b) => a.date.localeCompare(b.date)).slice(-KEEP);
await fs.writeFile(FILE, JSON.stringify({ updatedAt: new Date().toISOString(), nights }, null, 2) + "\n");
console.log(`${date}: ${stories.length} stories, ${nights.length} nights kept`);
for (const s of stories) console.log(`  ${String(s.reports).padStart(3)}  ${s.title?.title ?? s.left.title}`);
