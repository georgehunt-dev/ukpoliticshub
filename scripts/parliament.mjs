/**
 * What the scripts that read UK Parliament's Members API share: the request
 * itself, and the two shapes the seat dataset keeps (an MP and a result).
 */
export const API = "https://members-api.parliament.uk/api";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function get(url, attempt = 0) {
  const res = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "ukpoliticshub.com/1.0" },
  });
  if (res.ok) return res.json();
  if ((res.status === 429 || res.status >= 500) && attempt < 4) {
    await sleep(1500 * 2 ** attempt);
    return get(url, attempt + 1);
  }
  throw new Error(`HTTP ${res.status} for ${url}`);
}

/** The sitting MP, as the seat dataset keeps them. */
export function shapeMp(member) {
  return {
    name: member.nameDisplayAs,
    party: member.latestParty?.name ?? null,
    partyColour: member.latestParty?.backgroundColour ? `#${member.latestParty.backgroundColour}` : null,
    memberId: member.id ?? null,
  };
}

/**
 * Counts the Members API still has wrong, by date and candidate. Richmond
 * Park's Green vote was declared as 2,728 in July 2024 through a spreadsheet
 * error and corrected to 3,416, which is what the Commons Library publishes.
 */
const CORRECTED = { "2024-07-04 Chas Warlow 2728": 3416 };

/** Parliament sometimes files a count with names as "Surname, First". */
const firstNameFirst = (name) => name.replace(/^([^,]+), (.+)$/, "$2 $1");

/** Shapes one raw API election result into what the site renders. */
export function shapeResult(result) {
  if (!result) return null;

  let turnout = result.turnout ?? null;
  const candidates = (result.candidates ?? [])
    .map((c) => ({
      name: firstNameFirst(c.name),
      party: c.party?.name ?? "Unknown",
      // Parliament's own party colour, so our tables match the Commons.
      colour: c.party?.backgroundColour ? `#${c.party.backgroundColour}` : null,
      votes: c.votes ?? 0,
    }))
    .map((c) => {
      const right = CORRECTED[`${result.electionDate?.slice(0, 10)} ${c.name} ${c.votes}`];
      if (!right) return c;
      if (turnout) turnout += right - c.votes;
      return { ...c, votes: right };
    })
    .sort((a, b) => b.votes - a.votes);

  const totalVotes = candidates.reduce((sum, c) => sum + c.votes, 0);

  return {
    title: result.electionTitle ?? null,
    date: result.electionDate ? result.electionDate.slice(0, 10) : null,
    isGeneralElection: Boolean(result.isGeneralElection),
    electorate: result.electorate ?? null,
    turnout,
    // Parliament reports turnout as a count of votes cast, so the
    // percentage is derived rather than taken.
    turnoutPct:
      result.electorate && turnout
        ? Number(((turnout / result.electorate) * 100).toFixed(1))
        : null,
    majority: result.majority ?? null,
    majorityPct:
      totalVotes && result.majority
        ? Number(((result.majority / totalVotes) * 100).toFixed(1))
        : null,
    totalVotes,
    candidates,
  };
}

export const is2024GE = (r) => r?.isGeneralElection && r?.date?.startsWith("2024");
