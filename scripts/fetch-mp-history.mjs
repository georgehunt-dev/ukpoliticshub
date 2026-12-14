/**
 * What the "When your MP changes" email needs and the seat pages do not hold:
 * each party's share at the election before last, and each MP's own history.
 *
 *  - Shares come from the House of Commons Library's results files. The 2024
 *    file carries Parliament's own "vote change" against its 2019 estimates for
 *    today's boundaries, so the earlier share is this one less that change.
 *    Nothing is matched or estimated here. A party with no change given had no
 *    candidate to compare with, and is stored as null. Its "gain from" says
 *    which party the seat was taken from, where it changed hands.
 *  - MPs come from Parliament's Members API: where they sat before, the year
 *    they were first elected, and the last time they changed party.
 *
 * It reads the seats from constituency-detail.json, so run that script first
 * and this one after it whenever an MP or a party changes.
 *
 * Run: node scripts/fetch-mp-history.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";

const API = "https://members-api.parliament.uk/api";
const RESULTS = "https://electionresults.parliament.uk/general-elections/6/candidacies.csv";
const DIR = path.join(process.cwd(), "data", "generated");
const CONCURRENCY = 5;
const SHOWN = 5;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const headers = { "User-Agent": "ukpoliticshub.com/1.0" };

async function get(url, attempt = 0) {
  const res = await fetch(url, { headers });
  if (res.ok) return res;
  if ((res.status === 429 || res.status >= 500) && attempt < 4) {
    await sleep(1500 * 2 ** attempt);
    return get(url, attempt + 1);
  }
  throw new Error(`HTTP ${res.status} for ${url}`);
}

/** Quoted fields may hold commas, never line breaks. */
const cells = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].slice(0, -1).map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"'));

const [head, ...lines] = (await (await get(RESULTS)).text()).replace(/^﻿/, "").trim().split(/\r?\n/);
const names = cells(head);
const rows = lines.map((line) => Object.fromEntries(cells(line).map((value, i) => [names[i], value])));

const { constituencies } = JSON.parse(await fs.readFile(path.join(DIR, "constituency-detail.json"), "utf8"));
const sameParty = (a, b) => (a ?? "").replace(/ \(Co-op\)$/, "") === (b ?? "").replace(/ \(Co-op\)$/, "");

const partyNamed = new Map(rows.map((r) => [r["Main party abbreviation"], r["Main party name"]]));
const differ = [];

async function one(seat) {
  const stood = rows.filter((r) => r["Constituency name"] === seat.name);
  const was = seat.election.candidates.slice(0, SHOWN).map((candidate) => {
    const votes = (r) => Number(r["Candidate vote count"]) === candidate.votes;
    const party = (r) => sameParty(r["Main party name"] || "Independent", candidate.party);
    const row = stood.find((r) => votes(r) && party(r)) ?? stood.find(party);
    if (!row) throw new Error(`${seat.name}: no ${candidate.party} candidate in the Library's file`);
    // The share and the change come from the same file, so the earlier share holds even where the two counts differ.
    if (!votes(row)) differ.push(`${seat.name}, ${candidate.party}: ${candidate.votes} here, ${row["Candidate vote count"]} in the Library's file`);
    const change = row["Candidate vote change"];
    return change === "" ? null : Number(((row["Candidate vote share"] - change) * 100).toFixed(1));
  });

  const taken = / gain from (.+)$/.exec(stood[0]["Election result summary"])?.[1];
  const gainFrom = taken && partyNamed.get(taken);
  if (taken && !gainFrom) throw new Error(`${seat.name}: no party is shortened to ${taken}`);

  const { value } = await (await get(`${API}/Members/${seat.mp.memberId}/Biography`)).json();
  const sat = value.representations.map((r) => ({ name: r.name, from: r.startDate.slice(0, 10), to: r.endDate?.slice(0, 10) ?? null }));
  const latest = seat.byElection ?? seat.election;
  const before = sat.filter((r) => r.from < latest.date);
  // An MP who sat for another seat until the election is new here without being a new MP.
  const until = before.map((r) => r.to ?? latest.date).sort().at(-1);
  const sitting = until && Date.parse(latest.date) - Date.parse(until) < 200 * 86_400_000;
  const standing = !sitting ? "new" : before.some((r) => r.name === seat.name && (r.to ?? latest.date) === until) ? "same" : "moved";

  const parties = value.partyAffiliations.filter((p) => p.house === 1).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const now = parties.at(-1);
  const elected = latest.candidates[0].party;
  const switched =
    now && parties.length > 1 && now.name !== "Speaker" && now.startDate.slice(0, 10) > latest.date && !sameParty(now.name, elected)
      ? { from: parties.at(-2).name, to: now.name, date: now.startDate.slice(0, 10) }
      : undefined;

  return [seat.slug, { memberId: seat.mp.memberId, was, gainFrom, standing, since: Number(sat.map((r) => r.from).sort()[0].slice(0, 4)), switched }];
}

const seats = [];
for (let i = 0; i < constituencies.length; i += CONCURRENCY) {
  seats.push(...(await Promise.all(constituencies.slice(i, i + CONCURRENCY).filter((s) => s.mp).map(one))));
  process.stdout.write(`\r  ${seats.length}/${constituencies.length}`);
  await sleep(120);
}
console.log();

const count = (key) => seats.filter(([, s]) => s.standing === key).length;
console.log(`new ${count("new")}, same ${count("same")}, moved seat ${count("moved")}, changed party ${seats.filter(([, s]) => s.switched).length}`);
differ.forEach((line) => console.log(`counts differ: ${line}`));

await fs.writeFile(
  path.join(DIR, "mp-history.json"),
  `{\n"fetchedAt": ${JSON.stringify(new Date().toISOString())},\n"source": "House of Commons Library, general election 2024 candidacies; UK Parliament Members API",\n"sourceUrl": ${JSON.stringify(RESULTS)},\n"seats": {\n${seats.map(([slug, s]) => `${JSON.stringify(slug)}: ${JSON.stringify(s)}`).join(",\n")}\n}\n}\n`
);
