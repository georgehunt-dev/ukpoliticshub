import type { PartySlug, PolicyArea } from "@/lib/types";

/**
 * What the question is actually about.
 *
 * The first version of the ask bar scored questions by word overlap against a
 * bag of text. It answered "what is the Conservatives' immigration policy?"
 * with Labour on energy, because "conservatives" never matched "conservative",
 * no stemming, while "policy" matched the area name "Defence & foreign
 * policy" and half the policy summaries. One generic word decided the answer.
 *
 * So the question is now read for what it names: a party, a subject, a figure
 * we track, a constituency, and the answer is looked up rather than ranked.
 * A reader asking about one party's position on one subject gets exactly that
 * passage, and nothing is stitched together across subjects.
 */

/** Words that carry no signal in a question about British politics. */
export const STOP = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "is", "are", "was", "were",
  "what", "whats", "which", "who", "whom", "how", "why", "when", "where", "do", "does", "did",
  "can", "i", "my", "me", "we", "our", "you", "your", "it", "its", "they", "their", "them",
  "this", "that", "about", "with", "from", "at", "by", "be", "been", "have", "has", "had",
  "as", "if", "so", "much", "many", "any", "all", "s", "uk", "britain", "british", "politics",
  // Generic in this domain, and previously the words doing the damage.
  "policy", "policies", "stance", "stances", "position", "positions", "view", "views",
  "think", "thinks", "say", "says", "said", "believe", "believes", "plan", "plans",
  "party", "parties", "government", "please", "tell", "explain", "know",
]);

/** Crude but sufficient: "conservatives" and "conservative" must be one word. */
export function stem(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 4 && word.endsWith("es") && !word.endsWith("ses")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

export function tokenise(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

/**
 * Normalised form of a whole question, for phrase matching.
 *
 * Question-word contractions are spelled out first. Stripping the apostrophe
 * alone turned "who's winning" into "who s winning", which matched nothing,
 * and on a phone the apostrophe is as often left out ("whos") as typed.
 * Only the question words are expanded: a possessive like "Queen's Park" is
 * part of a seat name and has to survive as it is.
 */
export function normalise(text: string): string {
  const spelled = text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\b(who|what|where|when|how)'?s\b/g, "$1 is");
  return ` ${spelled.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim()} `;
}

/* ── What names a party ─────────────────────────────────────────────────── */

/**
 * Three party names are also ordinary English words, and the first version of
 * this read all three wrong: "Labour's NHS reform plan" was answered as Labour
 * versus Reform, "Labour's green energy policy" as Labour versus the Greens,
 * and "the pros and cons of net zero" as a Conservative policy question: the
 * abbreviation "cons".
 *
 * So the abbreviations are gone, and where a party's name doubles as a common
 * word it is only read as the party when the surrounding words don't give it
 * away as the ordinary sense.
 */
const PARTY_ALIASES: { slug: PartySlug; phrases: string[] }[] = [
  { slug: "labour", phrases: ["labour", "labours", "labor", "starmer", "burnham"] },
  {
    slug: "conservative",
    phrases: ["conservative", "conservatives", "tory", "tories", "torys", "badenoch"],
  },
  { slug: "reform", phrases: ["reform", "reform uk", "farage"] },
  {
    slug: "liberal-democrats",
    phrases: [
      "lib dem", "lib dems", "libdem", "libdems", "liberal democrat", "liberal democrats",
      "liberal", "davey",
    ],
  },
  { slug: "green", phrases: ["green", "greens", "green party", "polanski"] },
  { slug: "restore-britain", phrases: ["restore", "restore britain", "lowe"] },
];

/**
 * Where a bare name is the English word rather than the party. Each entry
 * gives the words that, sitting either side of it, settle the question.
 */
const ORDINARY_SENSE: { word: string; before?: string[]; after?: string[] }[] = [
  {
    word: "reform",
    before: [
      "nhs", "health", "welfare", "planning", "lords", "tax", "benefits", "immigration",
      "asylum", "education", "constitutional", "electoral", "social care", "prison",
    ],
    after: ["plan", "plans", "bill", "bills", "agenda", "package", "programme", "act"],
  },
  {
    word: "green",
    before: ["labour", "conservative", "tory", "national"],
    after: [
      "energy", "jobs", "belt", "levy", "levies", "transition", "hydrogen", "industry",
      "growth", "investment", "steel", "technology",
    ],
  },
  {
    word: "restore",
    after: ["funding", "trust", "confidence", "order", "faith", "services", "the"],
  },
];

/** True when this occurrence of the word is plainly the everyday one. */
function readsAsOrdinaryWord(haystack: string, word: string): boolean {
  const rule = ORDINARY_SENSE.find((r) => r.word === word);
  if (!rule) return false;
  for (const before of rule.before ?? []) {
    if (haystack.includes(` ${before} ${word} `)) return true;
  }
  for (const after of rule.after ?? []) {
    if (haystack.includes(` ${word} ${after} `)) return true;
  }
  return false;
}

/**
 * Party names a slip of the thumb is forgiven on.
 *
 * Constituencies are matched exactly because 650 seat names sit too close
 * together for any typo allowance to be safe. Party names are the opposite
 * case: about twenty words with nothing near them, so "refrom" and
 * "consevatives" can only mean one thing. Short names are left out ("green"
 * is one letter from "greed" and "greet"), and so is Starmer, who is one
 * letter from "starter" and "stammer".
 */
const FORGIVEN = [
  "labour", "conservative", "conservatives", "tories", "reform", "farage", "liberal",
  "badenoch", "polanski", "burnham",
];

/**
 * Real words one slip from a party name. Checked against a dictionary, plus
 * the plurals it leaves out: "NHS reforms" is about the NHS, not Reform UK.
 */
const REAL_WORDS = new Set(["reforms", "forage", "literal", "toriest", "conservatize"]);

const ALIAS_WORDS = new Set(PARTY_ALIASES.flatMap(({ phrases }) => phrases));

/**
 * True when the two words are one edit apart: a letter added, dropped,
 * changed, or two neighbours swapped ("refrom").
 */
function oneSlipApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    const diff: number[] = [];
    for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) diff.push(i);
    if (diff.length === 1) return true;
    return (
      diff.length === 2 &&
      diff[1] === diff[0] + 1 &&
      a[diff[0]] === b[diff[1]] &&
      a[diff[1]] === b[diff[0]]
    );
  }
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  for (let i = 0; i < long.length; i += 1) {
    if (long.slice(0, i) + long.slice(i + 1) === short) return true;
  }
  return false;
}

/**
 * The question with misspelt party names put right. Only a word that starts
 * with the same letter as the name is considered, which keeps "garage" away
 * from Farage and "stories" away from the Tories.
 */
function withPartyNamesCorrected(haystack: string): string {
  const words = haystack.trim().split(" ").map((word) => {
    if (word.length < 5 || STOP.has(word) || ALIAS_WORDS.has(word) || REAL_WORDS.has(word)) {
      return word;
    }
    const near = FORGIVEN.find((name) => name[0] === word[0] && oneSlipApart(word, name));
    return near ?? word;
  });
  return ` ${words.join(" ")} `;
}

export function partiesIn(question: string): PartySlug[] {
  const haystack = withPartyNamesCorrected(normalise(question));
  const found: PartySlug[] = [];

  for (const { slug, phrases } of PARTY_ALIASES) {
    // An unambiguous phrase ("reform uk", "polanski") always counts. A bare
    // name counts only if it doesn't read as the everyday word.
    const matched = phrases.some((phrase) => {
      if (!haystack.includes(` ${phrase} `)) return false;
      const isBareName = !phrase.includes(" ");
      return !(isBareName && readsAsOrdinaryWord(haystack, phrase));
    });
    if (matched) found.push(slug);
  }

  return found;
}

/* ── What names a subject ───────────────────────────────────────────────── */

const AREA_ALIASES: { area: PolicyArea; phrases: string[] }[] = [
  {
    area: "immigration",
    phrases: [
      "immigration", "immigrant", "immigrants", "asylum", "migrant", "migrants", "migration",
      "small boats", "border", "borders", "deport", "deportation", "deportations", "ilr",
      "indefinite leave", "refugee", "refugees", "visa", "visas",
    ],
  },
  {
    area: "economy",
    phrases: [
      "economy", "economic", "tax", "taxes", "taxation", "taxing", "spending", "fiscal",
      "budget", "growth", "debt", "borrowing", "wages", "cost of living", "inflation",
      "income tax", "national insurance", "vat",
    ],
  },
  {
    area: "health",
    phrases: [
      "nhs", "health", "healthcare", "health care", "social care", "hospital", "hospitals",
      "gp", "gps", "doctors", "nurses", "waiting list", "waiting lists", "dentist", "dentists",
    ],
  },
  {
    area: "housing",
    phrases: [
      "housing", "house building", "housebuilding", "homes", "home ownership", "planning",
      "rent", "rents", "renters", "landlord", "landlords", "leasehold", "mortgage",
      "mortgages", "homeless", "homelessness",
    ],
  },
  {
    area: "crime",
    phrases: [
      "crime", "crimes", "criminal", "police", "policing", "justice", "prison", "prisons",
      "sentencing", "sentences", "courts", "shoplifting", "knife crime", "antisocial",
    ],
  },
  {
    area: "energy",
    phrases: [
      "energy", "net zero", "climate", "climate change", "electricity", "energy bills",
      "renewable", "renewables", "wind", "solar", "nuclear power", "oil", "gas", "emissions",
      "north sea",
    ],
  },
  {
    area: "education",
    phrases: [
      "education", "school", "schools", "university", "universities", "tuition", "student",
      "students", "teachers", "childcare", "nursery", "private schools", "vat on school fees",
    ],
  },
  {
    area: "defence",
    phrases: [
      "defence", "defense", "military", "army", "navy", "raf", "armed forces", "nato",
      "ukraine", "foreign policy", "foreign affairs", "trident", "nuclear deterrent",
      "defence spending",
    ],
  },
  {
    area: "europe",
    phrases: [
      "europe", "european", "echr", "european convention", "human rights", "eu", "brexit",
      "rejoin", "single market", "customs union", "constitution", "supreme court",
    ],
  },
  {
    area: "culture",
    phrases: [
      "culture", "media", "bbc", "broadcasting", "licence fee", "license fee", "free speech",
      "speech", "arts", "trans", "gender", "woke", "culture war",
    ],
  },
];

/**
 * Every subject the question names, most specific first.
 *
 * The router answers on the first subject, so the order matters. It used to
 * follow this file's list, which handed "Reform defence spending" to the
 * economy: "spending" is an economy word and the economy is listed before
 * defence. The longest phrase matched now leads, so "defence spending" beats
 * "spending", and where two match equally the one asked about first wins.
 */
export function areasIn(question: string): PolicyArea[] {
  const haystack = normalise(question);
  const found: { area: PolicyArea; length: number; at: number }[] = [];
  for (const { area, phrases } of AREA_ALIASES) {
    let best: { length: number; at: number } | null = null;
    for (const phrase of phrases) {
      const at = haystack.indexOf(` ${phrase} `);
      if (at === -1) continue;
      if (!best || phrase.length > best.length) best = { length: phrase.length, at };
    }
    if (best) found.push({ area, ...best });
  }
  return found.sort((a, b) => b.length - a.length || a.at - b.at).map(({ area }) => area);
}

/* ── What names a figure we track ───────────────────────────────────────── */

export type FigureKey =
  | "polls"
  | "terrorism"
  | "russia"
  | "crossings"
  | "pm-approval"
  | "pm"
  | "election-date"
  | "byelections"
  | "upcoming-elections";

/**
 * Listed in the order they win when a question names more than one, so the
 * narrower reading comes first: "how popular is the Prime Minister" wants the
 * approval figure, not the biography, and "who would win the next election"
 * wants the polls, not the date.
 */
const FIGURE_ALIASES: { key: FigureKey; phrases: string[] }[] = [
  {
    key: "polls",
    phrases: [
      "poll", "polls", "polling", "polling average", "rolling average", "race for no 10",
      "race for number 10", "who is leading", "who is winning", "who is ahead", "standings",
      "vote share", "voting intention", "winning", "in the lead", "poll lead",
      "who would win", "who will win", "who is going to win",
    ],
  },
  {
    key: "terrorism",
    phrases: ["terrorism", "terror", "terrorist", "threat level", "terror threat"],
  },
  {
    key: "russia",
    phrases: ["russia", "russian", "moscow", "putin", "russia pressure", "sabotage"],
  },
  {
    key: "crossings",
    // "Small boats" on its own is left to the immigration subject, because
    // "Reform on small boats" is asking for a position. These phrases all ask
    // for a count.
    phrases: [
      "channel crossings", "channel crossing", "crossings", "boat arrivals", "how many crossed",
      "small boat arrivals", "small boat crossings", "boat crossings", "small boat numbers",
      "how many small boats", "how many boats", "small boats this year", "crossed the channel",
      "crossing the channel", "migrants crossed", "people crossed",
    ],
  },
  {
    key: "pm-approval",
    phrases: [
      "pm approval", "approval", "approval rating", "approval ratings", "net approval",
      "how popular",
    ],
  },
  {
    // Who holds the office. "Prime minister" used to be read as a request for
    // the approval rating, so "who is the prime minister" was answered with a
    // percentage and never a name.
    key: "pm",
    phrases: [
      "prime minister", "pm", "number 10", "no 10", "downing street", "starmer", "burnham",
    ],
  },
  {
    key: "election-date",
    phrases: [
      "next election", "next general election", "general election", "when is the election",
      "election due", "election date", "go to the polls",
    ],
  },
  {
    key: "byelections",
    phrases: ["by election", "by elections", "byelection", "byelections"],
  },
  {
    key: "upcoming-elections",
    phrases: [
      "local elections", "local election", "council elections", "council election",
      "mayoral election", "mayoral elections", "assembly election", "elections",
      "upcoming elections", "election calendar",
    ],
  },
];

/**
 * "Reform lead?" and "is Labour ahead" ask about the polls, but "lead" and
 * "ahead" mean too many other things to count on their own ("will the runway
 * go ahead"). They count only as the last word, and only where the question
 * names a party or asks who.
 */
const ENDS_ON_THE_RACE = / (lead|leading|ahead) $/;

export function figuresIn(question: string): FigureKey[] {
  const haystack = normalise(question);
  const found: FigureKey[] = [];
  for (const { key, phrases } of FIGURE_ALIASES) {
    if (phrases.some((phrase) => haystack.includes(` ${phrase} `))) found.push(key);
  }
  // "When do we next go to the polls" is asking for a date, not a poll.
  if (haystack.includes(" go to the polls ")) {
    return found.filter((key) => key !== "polls");
  }
  if (
    !found.includes("polls") &&
    ENDS_ON_THE_RACE.test(haystack) &&
    (haystack.includes(" who ") || partiesIn(question).length)
  ) {
    found.unshift("polls");
  }
  return found;
}
