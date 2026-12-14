/**
 * UK council by-elections and who is standing in them: upcoming ones fetched
 * fresh, past ones kept as they were last written.
 * Run: node scripts/fetch-byelections.mjs
 * To fill a gap in the past: --from=2026-09-18 starts at that day instead.
 *
 * Source is Democracy Club's open election database, which is the only free
 * register of UK local by-elections and their candidates. Candidates are only
 * recorded here once Democracy Club has locked the ballot against the
 * council's published statement of persons nominated, before that the list is
 * provisional, and a provisional candidate list is exactly the kind of figure
 * this site does not print.
 *
 * Results come from the same export, which carries `elected` and `votes_cast`
 * once Democracy Club has recorded the count. A result is written only when it
 * is whole: as many candidates marked elected as there are seats, and the
 * votes, where given, agreeing with who was elected. Anything less leaves
 * `result` null and the page says it has not recorded the result. A blank is
 * honest; a half-entered count is not.
 * Results typed in by hand (no `origin`) are never touched.
 */
import fs from "node:fs/promises";
import path from "node:path";

const UA = "ukpolitics.hub/1.0 (by-election index; contact: hello@ukpolitics.hub)";
const ELECTIONS = "https://elections.democracyclub.org.uk/api/elections/";
/**
 * Candidates come from the public CSV export, not the ballots API. In late
 * 2026 the API began answering 401 to unauthenticated requests, which killed
 * this script silently from the outside: the page kept serving August's
 * ballots as though they were upcoming. The export needs no key, carries the
 * same `candidates_locked` flag the API did, and takes one request per polling
 * day instead of one per ballot.
 */
const CANDIDATES_CSV = "https://candidates.democracyclub.org.uk/data/export_csv/";
const OUT = path.join(process.cwd(), "data", "generated", "byelections.json");

/** How far ahead to look. Beyond this, nominations are usually not closed. */
const HORIZON_DAYS = 60;
/** How far back to look for results still to be recorded. */
const RESULTS_LOOKBACK_DAYS = 120;
/**
 * How long a result with a winner but no vote counts is asked about again.
 * Scottish wards count in rounds and often never get one figure each, so
 * without a limit every run would re-read months of settled polling days.
 */
const COUNTS_LOOKBACK_DAYS = 30;

/** Democracy Club's party names to our own party pages. */
const PARTY_SLUGS = new Map([
  ["labour party", "labour"],
  ["labour and co-operative party", "labour"],
  ["conservative and unionist party", "conservative"],
  ["liberal democrats", "liberal-democrats"],
  ["green party", "green"],
  ["reform uk", "reform"],
  ["restore britain", "restore-britain"],
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** A candidacy's party as we print it, and our page for it where we have one. */
function partyOf(row) {
  const name = (row.party_name ?? "").trim();
  const independent = !name || /^independent$/i.test(name);
  return {
    party: independent ? "Independent" : name,
    partySlug: PARTY_SLUGS.get(name.toLowerCase()) ?? null,
  };
}

/**
 * Democracy Club rate-limits harder than the request count suggests, so this
 * waits generously rather than giving up: a partial candidate list would be
 * worse than a slow build.
 */
async function getJson(url, tries = 7) {
  for (let attempt = 0; ; attempt++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (!r.ok) {
        if (r.status === 404) return null;
        if ((r.status === 429 || r.status >= 500) && attempt < tries) {
          const wait = Number(r.headers.get("retry-after")) * 1000 || 5000 * (attempt + 1);
          console.log(`    ${r.status}, waiting ${Math.round(wait / 1000)}s`);
          await sleep(wait);
          continue;
        }
        throw new Error(`HTTP ${r.status} for ${url}`);
      }
      return await r.json();
    } catch (err) {
      if (attempt >= tries) throw err;
      await sleep(5000 * (attempt + 1));
    }
  }
}

async function getText(url, tries = 7) {
  for (let attempt = 0; ; attempt++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (!r.ok) {
        if ((r.status === 429 || r.status >= 500) && attempt < tries) {
          const wait = Number(r.headers.get("retry-after")) * 1000 || 5000 * (attempt + 1);
          console.log(`    ${r.status}, waiting ${Math.round(wait / 1000)}s`);
          await sleep(wait);
          continue;
        }
        throw new Error(`HTTP ${r.status} for ${url}`);
      }
      return await r.text();
    } catch (err) {
      if (attempt >= tries) throw err;
      await sleep(5000 * (attempt + 1));
    }
  }
}

/** Parses the export. Quoted fields can hold commas, quotes and newlines. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows;
  return body
    .filter((r) => r.length === header.length)
    .map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

function isoDay(date) {
  return date.toISOString().slice(0, 10);
}

/** "local.sheffield.southey.by.2026-08-27" -> "sheffield-southey-2026-08-27" */
function slugFor(ballotId) {
  return ballotId
    .replace(/^[a-z]+\./, "")
    .replace(/\.by\./, ".")
    .replace(/\./g, "-");
}

const today = new Date();
/** Where to start: today, unless a gap in the past is being filled. */
const start = new Date(process.argv.find((arg) => arg.startsWith("--from="))?.slice(7) ?? today);
const horizon = new Date(today.getTime() + HORIZON_DAYS * 86_400_000);

console.log(`Looking for polls between ${isoDay(start)} and ${isoDay(horizon)}…`);

/**
 * One request per day in range, asking for that day's ballots exactly. Paging
 * through `current=1` instead (about 5,000 records, most of them next May's)
 * came back short in December 2026: it reported every record, yet only one
 * ballot in the next 60 days, and tomorrow's ten were missing. The exact
 * `poll_open_date` filter returns a day's ballots in one small page.
 */
const to = isoDay(horizon);
const ballots = [];
for (let t = start.getTime(); isoDay(new Date(t)) <= to; t += 86_400_000) {
  const day = isoDay(new Date(t));
  let next = `${ELECTIONS}?poll_open_date=${day}&identifier_type=ballot&limit=100`;
  while (next) {
    const page = await getJson(next);
    if (!page) break;
    ballots.push(
      ...(page.results ?? []).filter(
        (e) =>
          e.identifier_type === "ballot" && !e.cancelled && !e.deleted && e.poll_open_date === day &&
          // Council wards only: a mayor or a police commissioner has no ward,
          // and the pages would print a blank where its name should be.
          e.organisation?.common_name && e.division?.name
      )
    );
    next = page.next ? page.next.replace(/^http:/, "https:") : null;
    if (next) await sleep(300);
  }
  await sleep(250);
}

console.log(`  ${ballots.length} ballot(s) in range`);

const polls = new Map();

/** Every candidacy on each polling day in range, keyed by ballot. */
const candidaciesByBallot = new Map();
for (const date of [...new Set(ballots.map((b) => b.poll_open_date))].sort()) {
  const url =
    `${CANDIDATES_CSV}?election_date=${date}` +
    "&extra_fields=candidates_locked&format=csv";
  const rows = parseCsv(await getText(url));
  for (const row of rows) {
    const list = candidaciesByBallot.get(row.ballot_paper_id) ?? [];
    list.push(row);
    candidaciesByBallot.set(row.ballot_paper_id, list);
  }
  console.log(`  ${date}: ${rows.length} candidacies`);
  await sleep(1400);
}

for (const ballot of ballots) {
  const rows = candidaciesByBallot.get(ballot.election_id) ?? [];

  // An unlocked ballot means nominations are not confirmed against the
  // council's own notice yet. We would rather show nothing than a list that
  // changes under a reader. No rows at all is the same: nothing confirmed.
  if (!rows.length || rows.some((row) => row.candidates_locked !== "t")) {
    console.log(`  skip (not locked) ${ballot.election_id}`);
    continue;
  }

  const candidates = rows
    .map((row) => ({ name: row.person_name || null, ...partyOf(row) }))
    .filter((candidate) => candidate.name)
    .sort((a, b) => a.name.localeCompare(b.name));

  const date = ballot.poll_open_date;
  const entry = polls.get(date) ?? { date, ballots: [] };
  entry.ballots.push({
    id: ballot.election_id,
    slug: slugFor(ballot.election_id),
    council: ballot.organisation?.common_name ?? null,
    ward: ballot.division?.name ?? null,
    seats: ballot.seats_contested ?? 1,
    candidates,
    /** Filled in from the recorded count below. Null until then, never guessed. */
    result: null,
    source: {
      label: "Democracy Club, candidates and elections database",
      url: `https://whocanivotefor.co.uk/elections/${ballot.election_id}/`,
    },
  });
  polls.set(date, entry);
  console.log(`  ok ${ballot.election_id}: ${candidates.length} candidates`);
}

const fetched = [...polls.values()]
  .map((day) => ({ ...day, ballots: day.ballots.sort((a, b) => (a.council ?? "").localeCompare(b.council ?? "")) }));

// Preserve any results already typed in, so re-running never wipes them, and
// keep every polling day that has passed. Each ballot has its own page, and
// Google keeps showing a by-election page for months after the poll: the
// August pages were still in results in December, answering 404, because
// this script used to write only what was current. A past poll is never
// fetched again, so the copy here is the only one.
let existing = {};
let kept = [];
try {
  const previous = JSON.parse(await fs.readFile(OUT, "utf8"));
  for (const day of previous.days ?? []) {
    for (const ballot of day.ballots ?? []) {
      if (ballot.result) existing[ballot.id] = ballot.result;
    }
  }
  const fresh = new Set(fetched.map((day) => day.date));
  // Past days are never fetched again, so they are always kept. An upcoming
  // day that comes back empty is kept too: a day whose every ballot is
  // cancelled is vanishingly rare, and a fetch that fails quietly is not, as
  // December 2026 showed. A single cancelled ballot on a day that still has
  // others does drop out, which is right.
  kept = (previous.days ?? []).filter((day) => !fresh.has(day.date));
  const heldOver = kept.filter((day) => day.date > isoDay(today));
  if (heldOver.length) {
    console.log(`  kept ${heldOver.length} upcoming day(s) the fetch did not return: ${heldOver.map((d) => d.date).join(", ")}`);
  }
} catch {
  /* First run. */
}
const days = [...kept, ...fetched].sort((a, b) => a.date.localeCompare(b.date));
let restored = 0;
for (const day of days) {
  for (const ballot of day.ballots) {
    if (existing[ballot.id]) {
      ballot.result = existing[ballot.id];
      restored += 1;
    }
  }
}

/**
 * The result of one ballot from its rows in the export, or null with a reason.
 * Every candidate is listed, most votes first; a vote count is printed only if
 * every candidate has one, so the list never mixes counted and blank rows.
 */
function resultFrom(ballot, rows) {
  if (!rows.length) return { reason: "no rows" };
  const elected = rows.filter((row) => row.elected === "t");
  if (!elected.length) return { reason: "not recorded yet" };
  if (elected.length !== ballot.seats) {
    return { reason: `${elected.length} marked elected for ${ballot.seats} seat(s)` };
  }
  const parsed = rows.map((row) => (/^\d+$/.test(row.votes_cast ?? "") ? Number(row.votes_cast) : null));
  const counted = parsed.every((votes) => votes != null);
  if (counted) {
    // Everyone elected must have at least as many votes as everyone not. A
    // tie settled by lot still passes; anything else is a typing slip.
    const lowestIn = Math.min(...rows.map((row, i) => (row.elected === "t" ? parsed[i] : Infinity)));
    const highestOut = Math.max(...rows.map((row, i) => (row.elected === "t" ? -Infinity : parsed[i])));
    if (highestOut > lowestIn) return { reason: "votes disagree with who was elected" };
  }
  const counts = rows
    .map((row, i) => ({
      name: row.person_name,
      ...partyOf(row),
      votes: counted ? parsed[i] : null,
      elected: row.elected === "t",
    }))
    .sort((a, b) =>
      counted ? b.votes - a.votes || a.name.localeCompare(b.name) : Number(b.elected) - Number(a.elected) || a.name.localeCompare(b.name)
    );
  const [first, second] = counts;
  return {
    result: {
      winner: first.name,
      party: first.party,
      partySlug: first.partySlug,
      // Arithmetic on the recorded count, and only where one seat makes it
      // mean something: the winner's lead over the runner-up.
      majority: counted && ballot.seats === 1 && second ? first.votes - second.votes : null,
      turnoutPct: null,
      counts,
      origin: "democracy-club",
      source: { label: "Democracy Club, recorded result", url: ballot.source.url },
    },
  };
}

const lookback = isoDay(new Date(Math.min(start.getTime(), today.getTime() - RESULTS_LOOKBACK_DAYS * 86_400_000)));
const countsLookback = isoDay(new Date(Math.min(start.getTime(), today.getTime() - COUNTS_LOOKBACK_DAYS * 86_400_000)));
const pending = days.filter(
  (day) =>
    day.date >= lookback &&
    day.date <= isoDay(today) &&
    day.ballots.some(
      (ballot) =>
        !ballot.result ||
        (day.date >= countsLookback &&
          ballot.result.origin === "democracy-club" &&
          ballot.result.counts?.some((c) => c.votes == null))
    )
);
let recorded = 0;
if (pending.length) console.log(`\nChecking ${pending.length} past polling day(s) for results…`);
for (const day of pending) {
  const rows = parseCsv(
    await getText(
      `${CANDIDATES_CSV}?election_date=${day.date}&extra_fields=elected&extra_fields=votes_cast&format=csv`
    )
  );
  const byBallot = new Map();
  for (const row of rows) byBallot.set(row.ballot_paper_id, [...(byBallot.get(row.ballot_paper_id) ?? []), row]);
  for (const ballot of day.ballots) {
    if (ballot.result && ballot.result.origin !== "democracy-club") continue;
    const { result, reason } = resultFrom(ballot, byBallot.get(ballot.id) ?? []);
    if (result) {
      const before = JSON.stringify(ballot.result);
      ballot.result = result;
      if (JSON.stringify(result) !== before) recorded += 1;
      console.log(`  ok ${ballot.id}: ${result.winner} (${result.party})${result.counts[0].votes == null ? ", no vote counts yet" : ""}`);
    } else {
      console.log(`  no result ${ballot.id}: ${reason}`);
    }
  }
  await sleep(1400);
}

// Leave the file alone when nothing in it has changed, so a scheduled run
// commits (and redeploys) only when there is something new to publish.
let previousDays = null;
let previousFetchedAt = null;
try {
  const previous = JSON.parse(await fs.readFile(OUT, "utf8"));
  previousDays = JSON.stringify(previous.days);
  previousFetchedAt = previous.fetchedAt;
} catch {
  /* First run. */
}
const unchanged = previousDays === JSON.stringify(days);
await fs.writeFile(
  OUT,
  JSON.stringify({ fetchedAt: unchanged ? previousFetchedAt : new Date().toISOString(), days }, null, 2)
);

const total = days.reduce((sum, day) => sum + day.ballots.length, 0);
const candidates = days.reduce(
  (sum, day) => sum + day.ballots.reduce((n, b) => n + b.candidates.length, 0),
  0
);
console.log(
  `\n${total} ballot(s) across ${days.length} polling day(s), ${candidates} candidates.` +
    (restored ? ` ${restored} existing result(s) preserved.` : "") +
    (recorded ? ` ${recorded} result(s) recorded.` : "") +
    (kept.length ? ` ${kept.length} polling day(s) kept from the last run.` : "")
);
console.log(unchanged ? "Nothing new: file left as it was." : `Written to ${path.relative(process.cwd(), OUT)}`);
