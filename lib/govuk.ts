import type { Answer } from "@/lib/ask";
import type { Reply } from "@/lib/ask-reply";

/**
 * GOV.UK, the one source the Ask chat answers from besides our own pages.
 *
 * Our pages say where the parties stand. GOV.UK says what the rules are now:
 * tax rates and allowances, the minimum wage, benefits, registering to vote.
 * When a question is about the second kind of thing, the chat answers from
 * GOV.UK's own page and links to it.
 *
 * Only pages that set out the rules as they stand are used: GOV.UK's services
 * and its guidance. Its news, press releases, speeches and policy papers are
 * written for the government of the day, so they never answer here.
 *
 * GOV.UK sees only the few search words, sent from our server, never the
 * reader's browser or postcode. Its pages are Crown copyright under the Open
 * Government Licence v3.0, which asks for the attribution the chat prints.
 */

const ORIGIN = "https://www.gov.uk";
const HEADERS = { "User-Agent": "ukpoliticshub.com Ask (+https://ukpoliticshub.com/how-we-work#ask)" };

/** GOV.UK's own groupings: what you can do, and the rules. Not news or policy. */
const SUPERGROUPS = ["services", "guidance_and_regulation"];

/** Page formats whose content the API returns as text worth quoting. */
const READABLE = new Set([
  "answer",
  "guide",
  "detailed_guide",
  "transaction",
  "local_transaction",
  "simple_smart_answer",
  "smart_answer",
  "help_page",
]);

/** The most of a page given to Claude: about 1,500 tokens. */
const MAX_PASSAGE = 6_000;

/* ── A small cache, so a popular question costs GOV.UK one request an hour ── */

const CACHE = new Map<string, { until: number; value: unknown }>();
const CACHE_MAX = 500;

async function getJson<T>(url: string, ttlMs: number): Promise<T | null> {
  const hit = CACHE.get(url);
  if (hit && hit.until > Date.now()) return hit.value as T;
  try {
    const response = await fetch(url, { headers: HEADERS, cache: "no-store", signal: AbortSignal.timeout(2_500) });
    if (!response.ok) return null;
    const value = (await response.json()) as T;
    if (CACHE.size >= CACHE_MAX) CACHE.delete(CACHE.keys().next().value as string);
    CACHE.set(url, { until: Date.now() + ttlMs, value });
    return value;
  } catch {
    return null;
  }
}

/* ── Words ─────────────────────────────────────────────────────────────── */

const STOP = new Set(
  `a an the is are was were be been do does did i im i'm me my we our you your it its of in on at to for from by with and or
  what whats what's which who whom whose when where why how much many can could should would will shall may might must
  there their they them this that these those current currently now today latest uk britain british england please tell
  know about get got any some have has had if than then so as just also into out up down over under`
    .split(/\s+/)
    .filter(Boolean)
);

const POSTCODE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi;

/** The question's own words, with the filler and any postcode taken out. */
export function keywordQuery(question: string): string {
  return question
    .replace(POSTCODE, " ")
    .toLowerCase()
    .replace(/[^a-z0-9£%' ]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP.has(word))
    .slice(0, 6)
    .join(" ");
}

const stem = (word: string) => word.replace(/'s$/, "").replace(/(ies)$/, "y").replace(/s$/, "");

/** Every word of the query, stemmed, appears in the text. */
function coversAll(query: string, text: string): boolean {
  const have = new Set(text.toLowerCase().split(/[^a-z0-9]+/).map(stem));
  return query.split(/\s+/).filter(Boolean).every((word) => have.has(stem(word)));
}

/**
 * Without Claude to judge it, a question goes to GOV.UK only when our pages
 * do not cover it at all and it says nothing about parties, people or polls:
 * the question's bare words are too loose to overrule a page of ours ("tax
 * rate" finds vehicle tax).
 */
const POLITICS = /\b(part(y|ies)|stand|stance|position|polic(y|ies)|manifesto|pledge|promise|plan|think|view|labour|conservative|tor(y|ies)|reform|lib dems?|liberal|green|snp|plaid|restore|mps?|minister|poll|election|vote for|win)\b/i;

export function aboutPolitics(question: string): boolean {
  return POLITICS.test(question);
}

/* ── GOV.UK's HTML, as lines of text ───────────────────────────────────── */

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", pound: "£", euro: "€",
  ndash: "-", mdash: ",", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…",
};

function decode(text: string): string {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, entity: string) => {
    if (entity[0] === "#") {
      const code = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    return ENTITIES[entity.toLowerCase()] ?? whole;
  });
}

function lines(html: string): string[] {
  const text = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/(td|th)>\s*/gi, " | ")
    .replace(/<\/tr>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<h[1-6][^>]*>/gi, "\n## ")
    .replace(/<\/(p|h[1-6]|li|div|ul|ol|table|thead|tbody|caption)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "");
  return decode(text)
    .replace(/\s*—\s*/g, ", ")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").replace(/\s*\|\s*$/, "").trim())
    .filter((line) => line && line !== "-" && line !== "##" && !/available in Welsh/i.test(line));
}

type ContentItem = {
  title?: string;
  description?: string;
  document_type?: string;
  details?: {
    body?: string;
    parts?: { title: string; body: string }[];
    introductory_paragraph?: string | { content: string }[];
    more_information?: string | { content: string }[];
    introduction?: string | { content: string }[];
  };
};

const html = (value: unknown) =>
  typeof value === "string"
    ? value
    : Array.isArray(value)
      ? value.map((part) => (typeof part?.content === "string" ? part.content : "")).join("\n")
      : "";

/** A page's text, part by part in its own order, up to the cap. */
function pageText(item: ContentItem): string[] {
  const details = item.details ?? {};
  const blocks = details.parts?.length
    ? details.parts.flatMap((part) => [`## ${part.title}`, ...lines(part.body)])
    : lines([details.body, details.introductory_paragraph, details.introduction, details.more_information].map(html).join("\n"));

  const kept: string[] = [];
  let length = 0;
  for (const block of blocks) {
    if (length + block.length > MAX_PASSAGE) break;
    kept.push(block);
    length += block.length + 1;
  }
  return kept;
}

/* ── The answer ────────────────────────────────────────────────────────── */

type SearchResult = { title: string; link: string; format: string; description?: string };

/**
 * The GOV.UK page for a search, as an answer, or null when GOV.UK has no
 * readable page for it. `strict` (used when Claude is not there to judge the
 * page) also asks that every search word be in the page's title or summary.
 */
export async function fromGovUk(query: string, { strict = false } = {}): Promise<Answer | null> {
  const words = keywordQuery(query);
  if (!words) return null;

  const url = new URL("/api/search.json", ORIGIN);
  url.searchParams.set("q", words);
  url.searchParams.set("count", "5");
  url.searchParams.set("fields", "title,link,format,description");
  for (const group of SUPERGROUPS) url.searchParams.append("filter_content_purpose_supergroup", group);

  const search = await getJson<{ results?: SearchResult[] }>(url.toString(), 60 * 60_000);
  // GOV.UK ranks its busiest tools high. Prefer a page whose title carries
  // every search word, then plain guidance over a tool, then GOV.UK's order.
  const GUIDANCE = new Set(["answer", "guide", "detailed_guide"]);
  const ranked = (search?.results ?? [])
    .filter((result) => READABLE.has(result.format) && result.link.startsWith("/"))
    .map((result, order) => ({
      result,
      order,
      score:
        (coversAll(words, result.title) ? 2 : coversAll(words, `${result.title} ${result.description ?? ""}`) ? 1 : 0) +
        (GUIDANCE.has(result.format) ? 1 : 0),
    }))
    .filter(({ result }) => !strict || coversAll(words, `${result.title} ${result.description ?? ""}`))
    .sort((a, b) => b.score - a.score || a.order - b.order);
  const hit = ranked[0]?.result;
  if (!hit) return null;

  const item = await getJson<ContentItem>(`${ORIGIN}/api/content${hit.link}`, 6 * 60 * 60_000);
  if (!item) return null;

  const title = (item.title ?? hit.title).trim();
  const description = (item.description ?? hit.description ?? "").trim();
  const text = pageText(item);
  const passage = [`${title}.`, description, ...text].filter(Boolean).join("\n");

  // Laid out as it stands if Claude is not there to word it: GOV.UK's own
  // summary of the page, then the lines that carry the question's words.
  // Table rows read as "Basic rate: £12,571 to £50,270, 20%"; figures first.
  const plain = text
    .filter((line) => !line.startsWith("## "))
    .map((line) => line.replace(/^- /, "").replace(/ \| /, ": ").replace(/ \| /g, ", "));
  const hits = (line: string) =>
    words.split(" ").filter((word) => line.toLowerCase().includes(stem(word))).length + (/[£%]|\d/.test(line) ? 1 : 0);
  const best = plain
    .map((line, order) => ({ line, order, score: hits(line) }))
    .filter(({ score, line }) => score > 0 && !/^(band|rate|age)[:,]/i.test(line))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 3)
    .sort((a, b) => a.order - b.order)
    .map(({ line }) => line);
  const fallback: Reply = {
    lead: `GOV.UK sets this out in ${title}.`,
    points: best.length ? best : plain.slice(0, 3),
  };

  return {
    covered: true,
    answer: passage,
    sources: [{ label: `GOV.UK: ${title}`, href: `${ORIGIN}${hit.link}` }],
    govuk: true,
    fallback,
  };
}
