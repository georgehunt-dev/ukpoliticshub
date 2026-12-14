/**
 * Saturday night's choice for the weekly email.
 *
 * With no numbers it lists the week's biggest stories told by both sides, the
 * first three being what goes out if nobody picks. With numbers it saves those
 * as Sunday's stories, in that order, in data/weekly-picks.json; the email
 * reads that file (app/api/weekly/route.ts) once it is on `main`.
 *
 * The list is kept beside the picks while choosing, so number 4 is still the
 * same story after the feeds have moved on.
 *
 * Run: npx tsx scripts/pick-week.mts          list them
 *      npx tsx scripts/pick-week.mts 1 4 2    pick three, biggest first
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { emailWeek } from "@/lib/email-week";
import { buildDesk } from "@/lib/events";
import { getNews } from "@/lib/news";
import { topOfWeek, weekStories, type StoryNight, type WeekStory } from "@/lib/week-stories";

const PICKS = path.join(process.cwd(), "data", "weekly-picks.json");
const NIGHTS = path.join(process.cwd(), "data", "generated", "week-stories.json");
const KEEP = 8;

const { to: sunday, label } = emailWeek(new Date());
const LIST = path.join(os.tmpdir(), `ukph-week-${sunday}.json`);
const numbers = process.argv.slice(2).map(Number);

if (!numbers.length) {
  const { nights } = JSON.parse(await fs.readFile(NIGHTS, "utf8")) as { nights: StoryNight[] };
  const { items, usingFallback } = await getNews();
  const stories = topOfWeek(nights, usingFallback ? [] : weekStories(buildDesk(items), 6), new Date(), 8);
  await fs.writeFile(LIST, JSON.stringify(stories));
  console.log(`${label}, goes out ${sunday}. Nights on file: ${nights.map((n) => n.date).join(", ")}${usingFallback ? ". The live feeds did not answer." : ""}\n`);
  stories.forEach((s, i) => {
    console.log(`${i + 1}. ${s.title?.title ?? "(no centre headline)"}  [${s.outlets} outlets, ${s.reports} reports]`);
    console.log(`   ${s.left.outletName}: ${s.left.title}\n   ${s.right.outletName}: ${s.right.title}\n   picture: ${s.picture.file}`);
  });
  process.exit(0);
}

const stories = JSON.parse(await fs.readFile(LIST, "utf8").catch(() => "[]")) as WeekStory[];
if (numbers.length !== 3 || new Set(numbers).size !== 3 || numbers.some((n) => !stories[n - 1])) {
  console.error(`Give three different numbers from the list${stories.length ? `, 1 to ${stories.length}` : ": run it without numbers first"}.`);
  process.exit(1);
}
const saved = JSON.parse(await fs.readFile(PICKS, "utf8")) as Record<string, WeekStory[]>;
saved[sunday] = numbers.map((n) => stories[n - 1]);
const kept = Object.fromEntries(Object.entries(saved).sort(([a], [b]) => a.localeCompare(b)).slice(-KEEP));
await fs.writeFile(PICKS, JSON.stringify(kept, null, 2) + "\n");
console.log(`Saved for ${sunday}:`);
for (const s of saved[sunday]) console.log(`  ${s.title?.title ?? s.left.title}`);
