import { formatDate } from "@/components/ui";
import { parties, partyBySlug } from "@/data/parties";
import { POLICY_AREAS } from "@/data/policy-areas";
import { GLOSSARY } from "@/data/glossary";
import { CONSTITUENCIES } from "@/lib/constituencies";
import { pollAverage, POLL_AVERAGE_AS_OF, POLL_AVERAGE_SOURCE } from "@/data/polls";
import { officialTerrorismThreat, russiaBand, russiaScore } from "@/data/threat";
import { crossingsYearToDate, IMMIGRATION_AS_OF } from "@/data/immigration";
import { primeMinister, primeMinisterRatings } from "@/data/government";
import { recentResults, upcomingElections } from "@/data/elections";
import { upcomingBallots } from "@/lib/byelections";
import { findPlaces } from "@/lib/places";
import {
  areasIn,
  type FigureKey,
  figuresIn,
  normalise,
  partiesIn,
  STOP,
  tokenise,
} from "@/lib/ask-intent";
import type { PolicyArea } from "@/lib/types";
import type { Reply } from "@/lib/ask-reply";

/**
 * Answering from what the site already publishes.
 *
 * The question is read for what it names: a party, a subject, a figure, a
 * constituency, and the answer is then looked up. Nothing is ranked by word
 * overlap and nothing is stitched together across subjects, because both of
 * those produced answers that were confidently about the wrong thing.
 *
 * Every branch returns the passage we already stand behind plus the page it
 * lives on. Where the question names nothing we hold, `covered` is false and
 * there is no answer at all.
 */

export type Source = { label: string; href: string };

export type Answer = {
  covered: boolean;
  answer: string;
  sources: Source[];
  /** Near-miss constituencies, offered for the reader to pick. Never assumed. */
  suggestions?: Suggestion[];
  /**
   * Only a subject matched, so this is every party on it. The question may
   * be asking what the rules are now instead, which GOV.UK answers.
   */
  broad?: boolean;
  /** The answer came from GOV.UK rather than our pages (lib/govuk.ts). */
  govuk?: boolean;
  /** How to lay the answer out if Claude does not word it. */
  fallback?: Reply;
  /** "Who should I vote for?": never answered, always helped (see VOTE_ADVICE). */
  advice?: boolean;
};

const areaName = new Map(POLICY_AREAS.map((a) => [a.id, a.name]));

const PROPER_NOUNS = new Set(["Europe", "European", "Britain", "British"]);

/**
 * A subject's name as it reads mid-sentence: "Labour on housing", but
 * "Labour on NHS & social care" and "Labour on Europe & the constitution".
 * Lower-casing the whole name, as this used to, printed "nhs" and "europe".
 */
function inSentence(name: string): string {
  const first = name.split(" ")[0];
  if (first === first.toUpperCase() || PROPER_NOUNS.has(first)) return name;
  return name[0].toLowerCase() + name.slice(1);
}

const NOT_COVERED: Answer = {
  covered: false,
  answer:
    "That one's outside what we cover. We only answer from pages we've researched and sourced, and from GOV.UK, so we'd rather not guess. Ask where a party stands on an issue, a figure we track, a rule like the minimum wage, or about your own constituency.",
  sources: [],
};

/* ── Constituencies ─────────────────────────────────────────────────────── */

/**
 * Longest name first, so "Islington South and Finsbury" is matched before
 * "Islington North" can claim the "islington" in it.
 */
const SEATS_BY_LENGTH = [...CONSTITUENCIES]
  .filter((seat) => seat.mp)
  .sort((a, b) => b.name.length - a.name.length);

/**
 * Only exact names answer. Nothing is guessed.
 *
 * Fuzzy matching was tried and abandoned on the evidence: real seats score up
 * to 0.894 against each other on character similarity. North East and North
 * West Cambridgeshire, Edinburgh South and Edinburgh South West, while a
 * genuine typo like "makerfeild" scores 0.667 against Makerfield. The ranges
 * overlap, so any threshold loose enough to forgive a slip is loose enough to
 * hand a reader the wrong MP for their area with complete confidence. On a
 * site whose promise is that every answer is checkable, that is the worst
 * failure available. So near misses are offered as suggestions and the reader
 * chooses.
 */
function seatIn(question: string) {
  const haystack = normalise(question);
  return SEATS_BY_LENGTH.find((seat) => haystack.includes(` ${normalise(seat.name).trim()} `));
}

function bigrams(value: string): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i < value.length - 1; i += 1) out.add(value.slice(i, i + 2));
  return out;
}

function dice(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const gram of a) if (b.has(gram)) shared += 1;
  return (2 * shared) / (a.size + b.size || 1);
}

const SEAT_GRAMS = SEATS_BY_LENGTH.map((seat) => {
  const name = normalise(seat.name).trim();
  return { seat, name, grams: bigrams(name) };
});

/** Low bar on purpose: these are offered, never asserted. */
const SUGGEST_AT = 0.62;

/**
 * Only offer a constituency when the question is actually asking for one.
 * Without this gate, "best recipe for lasagne" came back suggesting Wyre
 * Forest: near enough on characters, nowhere near on meaning.
 */
const ASKING_ABOUT_A_SEAT =
  /\b(mp|member of parliament|constituenc\w*|seats?|represent\w*|my area|elected)\b/;

export type Suggestion = { name: string; href: string };

function seatSuggestions(question: string): Suggestion[] {
  if (!ASKING_ABOUT_A_SEAT.test(normalise(question))) return [];
  const words = normalise(question).trim().split(" ");
  const scored = new Map<string, { seat: (typeof CONSTITUENCIES)[number]; score: number }>();

  for (let start = 0; start < words.length; start += 1) {
    for (let length = 1; length <= 5 && start + length <= words.length; length += 1) {
      const span = words.slice(start, start + length).join(" ");
      if (span.length < 5) continue;
      const spanGrams = bigrams(span);
      for (const candidate of SEAT_GRAMS) {
        if (Math.abs(candidate.name.length - span.length) > 6) continue;
        const score = dice(spanGrams, candidate.grams);
        if (score < SUGGEST_AT) continue;
        const held = scored.get(candidate.seat.slug);
        if (!held || score > held.score) {
          scored.set(candidate.seat.slug, { seat: candidate.seat, score });
        }
      }
    }
  }

  return [...scored.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ seat }) => ({ name: seat.name, href: `/constituencies/${seat.slug}` }));
}

/* ── Towns, cities and postcodes ────────────────────────────────────────── */

type Seat = (typeof CONSTITUENCIES)[number];

const seatBySlug = new Map(CONSTITUENCIES.map((seat) => [seat.slug, seat]));

/**
 * Words in seat names that say which part of somewhere, not where. "North"
 * alone would offer seventy-five seats; "Leeds North" is two.
 */
const NOT_A_PLACE = new Set([
  "north", "south", "east", "west", "central", "mid", "upon", "under", "valley", "vale",
  "forest", "hill", "hills", "green", "down", "isle", "isles", "park", "outer", "inner",
  "upper", "lower", "great", "little", "new", "old", "city", "cities", "town", "coast",
  "heath", "cross", "bridge", "mp", "mps", "seat", "seats", "constituency", "member",
  "parliament", "represents", "elected", "area", "local",
]);

function isPlaceWord(word: string): boolean {
  return word.length >= 3 && !STOP.has(word) && !NOT_A_PLACE.has(word);
}

/**
 * A run of words worth looking up: it holds a real place word, and does not
 * start or end on a filler, so "city of London" is read as "London" rather
 * than printed back as "Of London". "Leeds Central" still counts.
 */
function worthLookingUp(span: string[]): boolean {
  return (
    span.some(isPlaceWord) && !STOP.has(span[0]) && !STOP.has(span[span.length - 1])
  );
}

const SEAT_NAMES = SEATS_BY_LENGTH.map((seat) => ({
  seat,
  name: ` ${normalise(seat.name).trim()} `,
}));

/**
 * The longest run of the question's words that appears whole in any seat
 * name, with every seat it appears in. "Leeds" is in seven seat names, so all
 * seven come back and the reader picks: a city is almost never one
 * constituency, and naming one would be a guess.
 */
function seatsNamed(question: string): { span: string; seats: Seat[] } | null {
  const words = normalise(question).trim().split(" ");
  for (let length = Math.min(4, words.length); length >= 1; length -= 1) {
    for (let start = 0; start + length <= words.length; start += 1) {
      const span = words.slice(start, start + length);
      if (!worthLookingUp(span)) continue;
      const needle = ` ${span.join(" ")} `;
      const seats = SEAT_NAMES.filter(({ name }) => name.includes(needle)).map(({ seat }) => seat);
      if (seats.length) return { span: span.join(" "), seats };
    }
  }
  return null;
}

/**
 * A town or village from the place index, for the many places no seat is
 * named after. Exact names only, and every seat holding a place of that name
 * comes back: there are eight Whitchurches.
 */
function seatsHolding(question: string): { place: string; seats: Seat[]; shared: boolean } | null {
  const words = normalise(question).trim().split(" ");
  for (let length = Math.min(3, words.length); length >= 1; length -= 1) {
    for (let start = 0; start + length <= words.length; start += 1) {
      const span = words.slice(start, start + length);
      if (!worthLookingUp(span)) continue;
      const wanted = span.join(" ");
      const match = findPlaces(wanted, 1)[0];
      if (!match || match.name.toLowerCase() !== wanted) continue;
      const seats = match.seats
        .map((place) => seatBySlug.get(place.slug))
        .filter((seat): seat is Seat => Boolean(seat?.mp));
      if (seats.length) {
        const districts = new Map(match.seats.map((place) => [place.slug, place.district]));
        return {
          place: match.name,
          shared: seats.length > 1,
          seats: seats.map((seat) => ({
            ...seat,
            name:
              seats.length > 1 && districts.get(seat.slug)
                ? `${seat.name} (${districts.get(seat.slug)})`
                : seat.name,
          })),
        };
      }
    }
  }
  return null;
}

/** Title case for a run of words from a seat name, for printing back. */
function asPlaceName(span: string): string {
  const small = new Set(["and", "of", "on", "upon", "under", "the", "with"]);
  return span
    .split(" ")
    .map((word, i) => (i > 0 && small.has(word) ? word : word[0].toUpperCase() + word.slice(1)))
    .join(" ");
}

const ASKING_FOR_MY_MP = /\b(my mp|my local mp|my member of parliament|my constituency|my seat|who represents me)\b/;

const POSTCODE_HINT = "put your postcode in the box and we'll take you straight to it";

const FIND_YOUR_SEAT: Source = { label: "Find your constituency", href: "/constituencies" };

/**
 * Where the reader is asking about a place rather than naming a seat
 * exactly. Everything here is offered, never asserted: the reader picks
 * their seat, or gives a postcode, which has exactly one answer.
 */
function placeAnswer(question: string): Answer | null {
  const haystack = normalise(question);
  const asking = ASKING_ABOUT_A_SEAT.test(haystack);

  const named = seatsNamed(question);
  if (named) {
    // A bare place name ("Leeds") is asking for its seats as plainly as "my
    // MP in Leeds" is. Anything else in the question and it must say so.
    const spanWords = named.span.split(" ");
    const bare = haystack
      .trim()
      .split(" ")
      .every((word) => STOP.has(word) || spanWords.includes(word));
    if (asking || bare) {
      const where = asPlaceName(named.span);
      const many = named.seats.length > 1;
      return {
        covered: true,
        answer: many
          ? `${named.seats.length} constituencies have ${where} in their name. Pick yours below, or ${POSTCODE_HINT}.`
          : `One constituency has ${where} in its name. If it isn't yours, ${POSTCODE_HINT}.`,
        sources: [FIND_YOUR_SEAT],
        suggestions: [...named.seats]
          .sort((a, b) => a.name.localeCompare(b.name))
          .slice(0, 12)
          .map((seat) => ({ name: seat.name, href: `/constituencies/${seat.slug}` })),
      };
    }
  }

  if (!asking) return null;

  const held = seatsHolding(question);
  if (held) {
    return {
      covered: true,
      answer: held.shared
        ? `There is more than one place called ${held.place}. Pick yours below, or ${POSTCODE_HINT}.`
        : `The only ${held.place} in our place index is in this constituency. If you meant somewhere else, or live near a boundary, ${POSTCODE_HINT}.`,
      sources: [FIND_YOUR_SEAT],
      suggestions: held.seats.map((seat) => ({
        name: seat.name,
        href: `/constituencies/${seat.slug}`,
      })),
    };
  }

  // A misspelt constituency should not dead-end. Offer, do not assume.
  const near = seatSuggestions(question);
  if (near.length) {
    return {
      covered: false,
      answer:
        near.length === 1
          ? "We don't hold a constituency by that name. Did you mean this one?"
          : "We don't hold a constituency by that name. Did you mean one of these?",
      sources: [],
      suggestions: near,
    };
  }

  if (ASKING_FOR_MY_MP.test(haystack)) {
    return {
      covered: false,
      answer: `Tell us where and we'll find your MP: a postcode, a town or the constituency's name, as in "my MP M1 1AE" or "my MP Leeds".`,
      sources: [FIND_YOUR_SEAT],
    };
  }

  return null;
}

function seatAnswer(seat: (typeof CONSTITUENCIES)[number]): Answer {
  const mp = seat.mp!;
  // "Labour (Co-op)" would close two brackets at once.
  const who = `${mp.name}${mp.party ? ` (${mp.party.replace(" (Co-op)", " Co-op")})` : ""}`;

  // Where a by-election has intervened the sitting member did not win the 2024
  // margin, so it must not be hung off their name.
  let how = "";
  if (seat.byElection) {
    how = " They were returned at a by-election held since the general election.";
  } else if (seat.election?.majorityPct != null) {
    how = ` They won the seat at the 2024 general election by ${seat.election.majorityPct.toFixed(1)} points.`;
  }

  return {
    covered: true,
    answer: `${seat.name} is represented by ${who}.${how}`,
    sources: [{ label: `${seat.name} constituency`, href: `/constituencies/${seat.slug}` }],
  };
}

/* ── Figures ────────────────────────────────────────────────────────────── */

function figureAnswer(key: FigureKey): Answer {
  switch (key) {
    case "polls": {
      // The bottom line first, then a sentence a party, so the chat can lay
      // it out as a line and points (lib/ask-reply.ts).
      const lead = Number((pollAverage[0].pct - pollAverage[1].pct).toFixed(1));
      const top = pollAverage
        .slice(0, 3)
        .map((entry) => `${partyBySlug[entry.party].shortName} on ${entry.pct}%.`)
        .join(" ");
      return {
        covered: true,
        answer: `${partyBySlug[pollAverage[0].party].shortName} lead the polling average by ${lead} points. ${top} This is the rolling average of published voting-intention polls as of ${formatDate(POLL_AVERAGE_AS_OF)}, from ${POLL_AVERAGE_SOURCE.label}.`,
        sources: [{ label: "The polls", href: "/polls" }],
      };
    }
    case "terrorism":
      return {
        covered: true,
        answer: `The official UK terrorism threat level is ${officialTerrorismThreat.level}, meaning ${officialTerrorismThreat.meaning}. It is set by the ${officialTerrorismThreat.setBy} and we do not adjust it.`,
        sources: [{ label: "Threat level", href: "/threat" }],
      };
    case "russia":
      return {
        covered: true,
        answer: `Our own six-factor read puts Russian pressure on the UK at ${russiaScore} out of 100: ${russiaBand.label}. This is our assessment rather than an official figure, and the six factors behind it are set out in full.`,
        sources: [{ label: "Russia pressure", href: "/threat" }],
      };
    case "crossings": {
      const change = crossingsYearToDate.comparisons[0].change;
      return {
        covered: true,
        answer: `${crossingsYearToDate.total.toLocaleString("en-GB")} people have crossed the Channel in small boats in ${IMMIGRATION_AS_OF.slice(0, 4)} up to ${formatDate(IMMIGRATION_AS_OF)}, ${Math.abs(change)}% ${change < 0 ? "lower" : "higher"} than the same point in ${Number(IMMIGRATION_AS_OF.slice(0, 4)) - 1}. Home Office figures.`,
        sources: [{ label: "Immigration tracker", href: "/immigration" }],
      };
    }
    case "pm-approval": {
      const pm = primeMinisterRatings[0];
      return {
        covered: true,
        answer: `In ${pm.pollster}'s poll of ${pm.fieldwork}, the Prime Minister's net approval was ${pm.net != null && pm.net > 0 ? "+" : ""}${pm.net}, with ${pm.approve}% approving and ${pm.disapprove}% disapproving.`,
        sources: [{ label: "The Prime Minister", href: "/prime-minister" }],
      };
    }
    case "pm": {
      // The same passage the Prime Minister page opens with, which already
      // says why Keir Starmer is no longer in the job.
      const party = partyBySlug[primeMinister.party];
      const sources: Source[] = [{ label: "The Prime Minister", href: "/prime-minister" }];
      const official = primeMinister.sources[0];
      if (official) sources.push({ label: official.label, href: official.url });
      return {
        covered: true,
        answer: `${primeMinister.name} (${party.shortName}) has been Prime Minister since ${primeMinister.sinceLabel}. ${primeMinister.precis}`,
        sources,
      };
    }
    case "election-date":
      return {
        covered: true,
        answer:
          "The next general election must be held by 15 August 2029 at the latest. The full timetable, and the other elections due before it, are on the elections page.",
        sources: [{ label: "Upcoming elections", href: "/elections" }],
      };
    case "byelections": {
      // Westminster contests from the elections page, newest first, then the
      // council by-elections still to come. Both lists are read at the moment
      // of asking, so a polling day that has passed is never offered as next.
      const westminster = recentResults
        .filter((result) => result.name.endsWith(" by-election"))
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 3)
        .map((result) => `${formatDate(result.date)}: ${result.headline}.`);
      const council = upcomingBallots();
      const parts = [`The latest Westminster by-elections, newest first. ${westminster.join(" ")}`];
      if (council.length) {
        parts.push(
          `${council.length} council ${council.length === 1 ? "by-election is" : "by-elections are"} still to be held, the next on ${formatDate(council[0].date)}, with every candidate listed.`
        );
      }
      return {
        covered: true,
        answer: parts.join(" "),
        sources: [
          { label: "By-election results", href: "/elections#results" },
          { label: "Council by-elections", href: "/elections/by-elections" },
        ],
      };
    }
    case "upcoming-elections": {
      const scheduled = upcomingElections
        .filter((election) => election.certainty === "scheduled")
        .sort((a, b) => a.date.localeCompare(b.date));
      const sources: Source[] = [{ label: "Upcoming elections", href: "/elections" }];
      const parts: string[] = [];
      if (scheduled.length) {
        const first = scheduled[0];
        const sameDay = scheduled.filter((election) => election.date === first.date);
        const names = sameDay.map((election) => election.name);
        parts.push(
          `Next on the calendar, ${formatDate(first.date)}: ${names.join("; ")}. ${first.detail}`
        );
      }
      const council = upcomingBallots();
      if (council.length) {
        parts.push(
          `${scheduled.length ? "Before then, " : ""}${council.length} council ${council.length === 1 ? "by-election is" : "by-elections are"} listed, the next on ${formatDate(council[0].date)}.`
        );
        sources.push({ label: "Council by-elections", href: "/elections/by-elections" });
      }
      parts.push("The next general election must be held by 15 August 2029 at the latest.");
      return { covered: true, answer: parts.join(" "), sources };
    }
  }
}

/* ── Parties and their positions ────────────────────────────────────────── */

function partyOnArea(slug: string, area: PolicyArea): Answer {
  const party = partyBySlug[slug as keyof typeof partyBySlug];
  const name = areaName.get(area) ?? area;
  const policy = party.policies.find((p) => p.area === area);

  if (!policy) {
    return {
      covered: true,
      answer: `We haven't been able to source a ${party.shortName} position on ${inSentence(name)} that we're confident enough to publish. The row is left blank on their page rather than filled with a guess, and that may be our gap as much as theirs.`,
      sources: [{ label: `${party.shortName}: party page`, href: `/parties/${party.slug}` }],
    };
  }

  const sources: Source[] = [
    { label: `${party.shortName}: ${name}`, href: `/parties/${party.slug}` },
  ];
  if (policy.source) sources.push({ label: policy.source.label, href: policy.source.url });

  return {
    covered: true,
    answer: `${party.shortName} on ${inSentence(name)}: ${policy.position}${
      policy.caveat ? ` Worth noting: ${policy.caveat}` : ""
    }`,
    sources,
  };
}

/** Every party on one subject: the comparison, in spectrum order. */
function allPartiesOnArea(area: PolicyArea): Answer {
  const name = areaName.get(area) ?? area;
  const ordered = [...parties].sort((a, b) => a.spectrum - b.spectrum);

  const lines = ordered.map((party) => {
    const policy = party.policies.find((p) => p.area === area);
    return `${party.shortName}: ${policy ? policy.summary : "no position we could source"}.`;
  });

  return {
    covered: true,
    answer: `${name}, party by party. ${lines.join(" ")}`,
    sources: [{ label: `Compare: ${name}`, href: `/compare/${area}` }],
    broad: true,
  };
}

function partyOverview(slug: string): Answer {
  const party = partyBySlug[slug as keyof typeof partyBySlug];
  return {
    covered: true,
    answer: `${party.name} is led by ${party.leader.name}. ${party.spectrumNote}`,
    sources: [{ label: `${party.shortName}: party page`, href: `/parties/${party.slug}` }],
  };
}

/* ── Glossary ───────────────────────────────────────────────────────────── */

function glossaryIn(question: string) {
  const haystack = normalise(question);
  const entries = [...GLOSSARY].sort((a, b) => b.term.length - a.term.length);
  return entries.find((entry) =>
    [entry.term, ...(entry.aliases ?? [])].some((term) =>
      haystack.includes(` ${normalise(term).trim()} `)
    )
  );
}

/**
 * "What is ILR?" wants the definition, not six parties' asylum policies:
 * even though ILR is also an immigration keyword. A question phrased as a
 * request for a meaning is answered from the glossary first.
 */
const DEFINITIONAL =
  /\b(what (is|are|does|do)|whats|meaning of|define|definition of|stands for|explain)\b/;

/**
 * Asking us to choose for them. We never do, on any site, for any party; but
 * "I've given up" deserves help rather than a refusal, so the reply offers the
 * thing that actually helps: every party's position on what they care about.
 */
const VOTE_ADVICE =
  / (who (should|shall|do|would|will|must) i (vote|back|support|pick|choose)|who to vote|(tell|help) me (who|how|what) to vote|how (should|do) i vote|what should i vote|which party (should|do|shall|would) i|which party is (the )?best|who is (the )?best (party|choice|option)|best party|recommend (a|me a) party|should i vote (for )?[a-z]+|who do you (support|recommend|vote|back|think)|who would you vote|who are you voting|pick (a|my) party for me) /;

const ADVICE: Answer = {
  covered: true,
  answer:
    "That's your call, and we'll never tell anyone how to vote. But we can make it easier. Pick the issue that matters most to you and we'll set out where every party stands on it, side by side, from their own sources. Or answer three quick questions and your profile lines the parties up on everything you care about.",
  sources: [
    { label: "Compare the parties", href: "/compare" },
    { label: "Your profile", href: "/you" },
  ],
  advice: true,
  fallback: {
    lead: "That's your call, and we'll never tell you. But we can make it easier.",
    points: [
      "Pick the issue that matters most and we'll set out where every party stands on it, side by side.",
      "Or answer three quick questions, and your profile lines the parties up on everything you care about.",
    ],
  },
};

/* ── The router ─────────────────────────────────────────────────────────── */

export function answer(question: string): Answer {
  if (!tokenise(question).length) return NOT_COVERED;
  if (VOTE_ADVICE.test(normalise(question))) return ADVICE;

  const seat = seatIn(question);
  const partySlugs = partiesIn(question);
  const areas = areasIn(question);
  const figures = figuresIn(question);

  // A named seat is the most specific thing a question can contain.
  if (seat) return seatAnswer(seat);

  // Asking what a term means, with no party in the question.
  if (DEFINITIONAL.test(normalise(question)) && !partySlugs.length) {
    const term = glossaryIn(question);
    if (term) {
      return {
        covered: true,
        answer: `${term.term}: ${term.definition}`,
        sources: [{ label: "How we work: glossary", href: "/how-we-work" }],
      };
    }
  }

  // A party and a subject together: exactly one passage, no stitching.
  if (partySlugs.length === 1 && areas.length >= 1) {
    return partyOnArea(partySlugs[0], areas[0]);
  }

  // Several parties named on one subject: the comparison.
  if (partySlugs.length > 1 && areas.length >= 1) {
    const name = areaName.get(areas[0]) ?? areas[0];
    const lines = partySlugs.map((slug) => {
      const party = partyBySlug[slug as keyof typeof partyBySlug];
      const policy = party.policies.find((p) => p.area === areas[0]);
      return `${party.shortName}: ${policy ? policy.summary : "no position we could source"}.`;
    });
    return {
      covered: true,
      answer: `${name}. ${lines.join(" ")}`,
      sources: [{ label: `Compare: ${name}`, href: `/compare/${areas[0]}` }],
    };
  }

  // A figure we track, asked about on its own.
  if (figures.length && !areas.length && partySlugs.length !== 1) {
    return figureAnswer(figures[0]);
  }

  // A subject with no party named: every party's position on it.
  if (areas.length) {
    // "How many Channel crossings" reads as immigration, but it is asking for
    // the number, not the politics.
    if (figures.length && figures[0] === "crossings") return figureAnswer("crossings");
    return allPartiesOnArea(areas[0]);
  }

  if (figures.length) return figureAnswer(figures[0]);

  // A party with no subject named.
  if (partySlugs.length === 1) return partyOverview(partySlugs[0]);

  // A term we define.
  const entry = glossaryIn(question);
  if (entry) {
    return {
      covered: true,
      answer: `${entry.term}: ${entry.definition}`,
      sources: [{ label: "How we work: glossary", href: "/how-we-work" }],
    };
  }

  // A town, a city, a misspelt seat, or "my MP" with no place at all.
  return placeAnswer(question) ?? NOT_COVERED;
}
