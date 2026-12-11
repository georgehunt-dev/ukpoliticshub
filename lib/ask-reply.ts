import cropData from "@/data/generated/portrait-crops.json";
import { partyBySlug } from "@/data/parties";
import { POLICY_AREAS } from "@/data/policy-areas";
import { primeMinister } from "@/data/government";
import { answer as answerFor, type Answer } from "@/lib/ask";
import { CONSTITUENCIES } from "@/lib/constituencies";
import { credit, getPhoto, type PhotoSlug } from "@/lib/photos";
import { getPortrait, personSlug } from "@/lib/portraits";

/**
 * How an answer is laid out in the Ask chat: the bottom line, then the facts
 * that matter, a picture where we hold a licensed one, and a question to go
 * on with.
 *
 * Everything here is decided in code from the answer lib/ask.ts found. The
 * picture is one of the site's own credited photographs or portraits, never
 * fetched or generated, and the follow-up is only ever a question the site is
 * checked, at the moment of asking, to answer.
 */

export type Reply = { lead: string; points: string[] };

type Crop = { w: number; h: number; x: number; y: number };
const crops = cropData.crops as Record<string, Crop>;

export type ReplyImage =
  | { kind: "portrait"; src: string; alt: string; credit: string; crop: Crop | null }
  | { kind: "photo"; src: string; alt: string; credit: string; position: string };

export type FollowUp = { prompt: string; question: string };

/* ── The bottom line and the points ─────────────────────────────────────── */

/** A full stop after one of these is not the end of a sentence: "No. 10", "Mr. Smith". */
const ABBREVIATION = /\b(?:No|Mr|Mrs|Ms|Dr|St|Rt|Hon|Gen|Lt|Col|Prof|vs|approx|e\.g|i\.e)\.$/i;

export function sentences(text: string): string[] {
  // A break only where a full stop is followed by a space and a capital or a
  // digit, so "27.9" and "No.10" are never split.
  const parts = text.split(/(?<=[.!?])\s+(?=["“‘(£A-Z0-9])/);
  const out: string[] = [];
  for (const part of parts) {
    const last = out[out.length - 1];
    if (last && ABBREVIATION.test(last)) out[out.length - 1] = `${last} ${part}`;
    else out.push(part);
  }
  return out.map((s) => s.trim()).filter(Boolean);
}

/**
 * The passage as it stands, laid out without a model: its first sentence is
 * the bottom line and the rest are the points. "Labour on housing: …" reads
 * better as a heading and a fact, so a short label before a colon is lifted
 * out as the line.
 */
export function structure(passage: string): Reply {
  const all = sentences(passage);
  let lead = all[0] ?? passage;
  // A fragment as short as "Left." reads as a stray bullet, so it joins the
  // point after it.
  const points: string[] = [];
  for (const sentence of all.slice(1)) {
    const last = points[points.length - 1];
    if (last && last.length < 16) points[points.length - 1] = `${last} ${sentence}`;
    else points.push(sentence);
  }
  const colon = lead.indexOf(": ");
  if (colon > 0 && colon <= 48 && lead.length - colon > 40) {
    const rest = lead.slice(colon + 2);
    points.unshift(rest[0].toUpperCase() + rest.slice(1));
    lead = lead.slice(0, colon);
  }
  return { lead, points };
}

/* ── The picture ────────────────────────────────────────────────────────── */

const PHOTO_ALT: Partial<Record<PhotoSlug, string>> = {
  dover: "The White Cliffs of Dover, seen from a Channel ferry",
  "royal-navy": "The Royal Navy frigate HMS Kent at sea",
  "election-count": "Ballot papers being counted at a general election count",
  "downing-street": "The door of 10 Downing Street",
  economy: "The Bank of England on Threadneedle Street",
  health: "St Thomas' Hospital in London",
  energy: "Offshore wind turbines in the Irish Sea",
  justice: "The Royal Courts of Justice in London",
  "europe-eu": "The European Commission's headquarters in Brussels",
  westminster: "The Palace of Westminster at night",
};

/** The subject photographs the site already uses, by policy area. */
const AREA_PHOTO: Record<string, PhotoSlug> = {
  immigration: "dover",
  economy: "economy",
  health: "health",
  energy: "energy",
  crime: "justice",
  defence: "royal-navy",
  europe: "europe-eu",
};

/** Each page's own hero photograph. */
const PAGE_PHOTO: Record<string, PhotoSlug> = {
  "/immigration": "dover",
  "/threat": "royal-navy",
  "/polls": "election-count",
  "/elections": "election-count",
  "/elections#results": "election-count",
  "/elections/by-elections": "election-count",
  "/prime-minister": "downing-street",
};

function photo(slug: PhotoSlug): ReplyImage | undefined {
  const found = getPhoto(slug);
  if (!found) return undefined;
  return {
    kind: "photo",
    src: found.file,
    alt: PHOTO_ALT[slug] ?? found.use,
    credit: credit(found),
    position: found.position,
  };
}

function portrait(slug: string, name: string): ReplyImage | undefined {
  const found = getPortrait(slug);
  if (!found) return undefined;
  return {
    kind: "portrait",
    src: found.file,
    alt: `${name}, portrait`,
    credit: [found.author, found.licence].filter(Boolean).join(" / "),
    crop: crops[slug] ?? null,
  };
}

const seatBySlug = new Map(CONSTITUENCIES.map((seat) => [seat.slug, seat]));

export function imageFor(found: Answer): ReplyImage | undefined {
  if (!found.covered) return undefined;
  const href = found.sources[0]?.href ?? "";

  const seat = href.match(/^\/constituencies\/([^/#?]+)/);
  if (seat) {
    const mp = seatBySlug.get(seat[1])?.mp;
    return mp ? portrait(personSlug(mp.name), mp.name) : undefined;
  }

  const party = href.match(/^\/parties\/([^/#?]+)/);
  if (party) {
    const leader = partyBySlug[party[1] as keyof typeof partyBySlug]?.leader;
    return leader ? portrait(leader.slug, leader.name) : undefined;
  }

  // Who the Prime Minister is shows the Prime Minister; the approval figures
  // show the door of No.10.
  if (href === "/prime-minister" && /has been Prime Minister/.test(found.answer)) {
    return portrait(primeMinister.slug, primeMinister.name) ?? photo("downing-street");
  }

  const area = href.match(/^\/compare\/([^/#?]+)/);
  if (area) return AREA_PHOTO[area[1]] ? photo(AREA_PHOTO[area[1]]) : undefined;

  return PAGE_PHOTO[href] ? photo(PAGE_PHOTO[href]) : undefined;
}

/* ── The question to go on with ─────────────────────────────────────────── */

const NEXT = {
  polls: { prompt: "Shall I show you who's ahead in the polls?", question: "Who is leading the polls?" },
  election: { prompt: "Want to know when the next general election is due?", question: "When is the next general election?" },
  crossings: { prompt: "Shall I show how many small boats have crossed this year?", question: "How many Channel crossings this year?" },
  approval: { prompt: "Want to see how the Prime Minister's approval stands?", question: "What is the Prime Minister's approval rating?" },
  pm: { prompt: "Want to know who the Prime Minister is, and how they got the job?", question: "Who is the Prime Minister?" },
  terror: { prompt: "Want the UK's official terrorism threat level?", question: "What is the UK terrorism threat level?" },
  russia: { prompt: "Shall I show our read on Russian pressure on the UK?", question: "How much pressure is Russia putting on the UK?" },
  immigration: { prompt: "Shall I compare where every party stands on immigration?", question: "Where do the parties stand on immigration?" },
  byelections: { prompt: "Want the latest by-election results?", question: "What were the latest by-elections?" },
} satisfies Record<string, FollowUp>;

const areaByName = new Map(POLICY_AREAS.map((area) => [area.name.toLowerCase(), area]));

/** "Tax & the economy" as it reads mid-sentence: "tax & the economy", "NHS & health". */
function subjectOf(name: string): string {
  const first = name.split(" ")[0];
  return first === first.toUpperCase() || first === "Europe" ? name : name.toLowerCase();
}

/** The subjects offered to someone deciding how to vote: the ones most asked about. */
const DECIDING = ["health", "immigration", "economy", "housing"];

function candidates(found: Answer, question: string): FollowUp[] {
  if (!found.covered) return [NEXT.polls, NEXT.election];
  if (found.advice) {
    return DECIDING.flatMap((id) => {
      const area = POLICY_AREAS.find((a) => a.id === id);
      if (!area) return [];
      const subject = subjectOf(area.name);
      return [{ prompt: `Shall I start with where every party stands on ${subject}?`, question: `Where do the parties stand on ${subject}?` }];
    });
  }
  if (found.govuk) {
    // From the rules as they stand to where the parties would take them.
    const broad = answerFor(question);
    const area = broad.broad ? areaByName.get(broad.sources[0]?.label.replace(/^Compare: /, "").toLowerCase() ?? "") : undefined;
    if (area) {
      const subject = subjectOf(area.name);
      return [
        { prompt: `Want to see where every party stands on ${subject}?`, question: `Where do the parties stand on ${subject}?` },
        NEXT.polls,
      ];
    }
    return [NEXT.polls, NEXT.election];
  }
  const { href = "", label = "" } = found.sources[0] ?? {};

  if (href.startsWith("/constituencies")) return [NEXT.polls, NEXT.election];
  if (href === "/polls") return [NEXT.approval, NEXT.election];
  if (href === "/threat") return label === "Russia pressure" ? [NEXT.terror, NEXT.polls] : [NEXT.russia, NEXT.polls];
  if (href === "/immigration") return [NEXT.immigration, NEXT.polls];
  if (href === "/prime-minister") return [NEXT.approval, NEXT.pm, NEXT.polls];
  if (href.startsWith("/elections")) return [NEXT.polls, NEXT.byelections, NEXT.election];

  const party = href.match(/^\/parties\/([^/#?]+)/);
  if (party) {
    const shortName = partyBySlug[party[1] as keyof typeof partyBySlug]?.shortName ?? "";
    // As a sentence names them: "where the Conservatives stand", never "where Conservative stands".
    const short =
      ({ Conservative: "the Conservatives", Green: "the Greens", "Lib Dems": "the Lib Dems", Restore: "Restore Britain" } as Record<string, string>)[shortName] ??
      shortName;
    const area = areaByName.get(label.split(": ")[1]?.toLowerCase() ?? "");
    if (area) {
      const subject = subjectOf(area.name);
      return [
        { prompt: `Shall I compare every party on ${subject}?`, question: `Where do the parties stand on ${subject}?` },
        NEXT.polls,
      ];
    }
    return [
      {
        prompt: `Want to know where ${short} ${short.startsWith("the ") ? "stand" : "stands"} on immigration?`,
        question: `Where ${short.startsWith("the ") ? "do" : "does"} ${short} stand on immigration?`,
      },
      NEXT.polls,
    ];
  }

  if (href.startsWith("/compare/")) return [NEXT.polls, NEXT.immigration];
  return [NEXT.polls, NEXT.election];
}

const norm = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * The follow-up, and one more question beside it. Each is run through the
 * same lookup first, so the site never offers a question it cannot answer,
 * nor one that would only repeat the answer just given.
 */
export function followUpsFor(question: string, found: Answer): { followUp: FollowUp; also: string[] } {
  const seen = new Set([found.answer]);
  const picked: FollowUp[] = [];
  // Someone deciding how to vote gets a choice of subjects, not one.
  const wanted = found.advice ? 4 : 2;
  for (const next of [...candidates(found, question), NEXT.polls, NEXT.election, NEXT.crossings]) {
    if (picked.length === wanted) break;
    if (norm(next.question) === norm(question)) continue;
    const result = answerFor(next.question);
    if (!result.covered || seen.has(result.answer)) continue;
    seen.add(result.answer);
    picked.push(next);
  }
  return { followUp: picked[0] ?? NEXT.polls, also: picked.slice(1).map((next) => next.question) };
}
