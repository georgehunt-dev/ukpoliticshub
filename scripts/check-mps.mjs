/**
 * Keeps the site's list of MPs the same as Parliament's.
 *
 * Parliament's list of sitting MPs is read in full (33 requests) and laid over
 * data/generated/constituency-detail.json. A seat is touched only where the two
 * differ: an MP who has changed party or name, a seat that has fallen vacant,
 * or a new MP, whose result is fetched with them. Nothing else in the file
 * moves, so most days it changes nothing and nothing is committed.
 *
 * It also writes mp-counts.json, the number of MPs each party has, which is
 * what the party pages print.
 *
 * It would rather stop than guess. A short list means Parliament is dissolved
 * or the API is unwell, and a long run of changes means a general election;
 * both need a person, and in neither case is anything written.
 *
 * Run: node scripts/check-mps.mjs            (or with --dry-run, to only say)
 */
import fs from "node:fs/promises";
import path from "node:path";
import { API, get, shapeMp, shapeResult } from "./parliament.mjs";

const DIR = path.join(process.cwd(), "data", "generated");
const DETAIL = path.join(DIR, "constituency-detail.json");
const DRY = process.argv.includes("--dry-run");
const FEWEST = 600;
const MOST_CHANGES = 25;

const data = JSON.parse(await fs.readFile(DETAIL, "utf8"));

const sitting = new Map();
let total = Infinity;
for (let skip = 0; skip < total; skip += 20) {
  const page = await get(`${API}/Members/Search?House=1&IsCurrentMember=true&skip=${skip}&take=20`);
  total = page.totalResults ?? 0;
  for (const { value } of page.items ?? []) sitting.set(value.latestHouseMembership.membershipFromId, value);
}
if (total < FEWEST) {
  console.log(`Parliament lists ${total} sitting MPs, so it is dissolved or the list is not whole. Nothing changed.`);
  process.exit(0);
}
if (sitting.size !== total) throw new Error(`Parliament says ${total} MPs but sent ${sitting.size} seats`);
const unknown = [...sitting.keys()].filter((id) => !data.constituencies.some((seat) => seat.id === id));
if (unknown.length) throw new Error(`seats the site does not have: ${unknown.join(", ")}`);

const described = (mp) => (mp ? `${mp.name} (${mp.party ?? "no party"})` : "vacant");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const today = new Date().toISOString().slice(0, 10);
const changes = [];

for (const seat of data.constituencies) {
  const member = sitting.get(seat.id);
  const mp = member ? shapeMp(member) : null;
  if (same(mp, seat.mp)) continue;

  // A new MP comes with the result that elected them, or not yet: the page
  // would otherwise print the last MP's majority beside the new one's name.
  const result = seat.byElection ?? seat.election;
  if (mp && mp.memberId !== seat.mp?.memberId && member.latestHouseMembership.membershipStartDate.slice(0, 10) > result.date) {
    const latest = shapeResult((await get(`${API}/Location/Constituency/${seat.id}/ElectionResult/latest`)).value);
    if (!latest?.candidates.length || latest.date <= result.date) {
      console.log(`::warning::${seat.name}: ${described(mp)} has arrived but Parliament has not published the result. Shown as vacant until it does.`);
      if (!seat.mp) continue;
      changes.push(`${seat.name}: ${described(seat.mp)} to vacant`);
      Object.assign(seat, { mp: null, changed: today });
      continue;
    }
    seat.byElection = latest;
  }
  changes.push(`${seat.name}: ${described(seat.mp)} to ${described(mp)}`);
  Object.assign(seat, { mp, changed: today });
}

if (changes.length > MOST_CHANGES) {
  throw new Error(`${changes.length} seats have changed at once, which needs a person to look at. Nothing written. First: ${changes.slice(0, 5).join("; ")}`);
}
changes.forEach((change) => console.log(`- ${change}`));
if (!changes.length) console.log(`All ${total} MPs are as Parliament lists them.`);

// Labour and Labour (Co-op) are one party on the site.
const parties = {};
for (const { mp } of data.constituencies) {
  if (!mp) continue;
  const party = (mp.party ?? "None").replace(/ \(Co-op\)$/, "");
  parties[party] = (parties[party] ?? 0) + 1;
}
const counts = Object.fromEntries(Object.entries(parties).sort(([a], [b]) => a.localeCompare(b, "en-GB")));

if (!DRY) {
  if (changes.length) await fs.writeFile(DETAIL, JSON.stringify(data, null, 2) + "\n");
  await fs.writeFile(
    path.join(DIR, "mp-counts.json"),
    JSON.stringify({ source: data.source, sourceUrl: data.sourceUrl, sitting: Object.values(counts).reduce((a, b) => a + b, 0), parties: counts }, null, 2) + "\n"
  );
}
