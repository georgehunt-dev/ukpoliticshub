import { after } from "next/server";
import { answer as answerFor, type Answer } from "@/lib/ask";
import { logQuestion } from "@/lib/ask-log";
import { followUpsFor, imageFor, structure, type Reply } from "@/lib/ask-reply";
import { aboutPolitics, fromGovUk, keywordQuery } from "@/lib/govuk";
import { phrase, route } from "@/lib/phrase";

/**
 * The Ask chat's endpoint.
 *
 * Three rules, agreed before a line of this was written and enforced here
 * rather than left to a prompt:
 *
 *   1. Answers are assembled only from passages this site already publishes,
 *      or, for the rules as they stand (tax rates, benefits, how to vote),
 *      from GOV.UK's own guidance (lib/govuk.ts).
 *   2. Every answer carries the links the passages came from.
 *   3. Where nothing clears the coverage threshold we say we do not cover it,
 *      and return no answer at all.
 *
 * Finding the answer involves no model: retrieval over our own sourced pages
 * cannot invent a figure, which is the one failure this site cannot absorb.
 * Claude (lib/phrase.ts) then rewords a found passage into a direct reply, and
 * its reply is discarded in favour of the passage if it carries any number the
 * passage does not. The picture and the follow-up question are chosen in code
 * (lib/ask-reply.ts), never by the model.
 */

export const runtime = "nodejs";

const MAX_LENGTH = 300;

/** Crude per-instance throttle. Enough to stop a script, not a CDN-level defence. */
const RATE = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;

function throttled(ip: string): boolean {
  const now = Date.now();
  const entry = RATE.get(ip);
  if (!entry || now > entry.resetAt) {
    RATE.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

/**
 * Our pages first. When they only match a subject broadly, or not at all,
 * the question may be about the rules as they stand, which GOV.UK answers:
 * Claude says which and gives the words to search for. Without Claude, only
 * a question we do not cover at all, and not about politics, is searched for
 * in its own words, and the page must carry every one of them.
 */
async function find(question: string): Promise<{ result: Answer; reply: Reply }> {
  const ours = answerFor(question);
  // Worded alongside the GOV.UK check rather than after it, so a question that
  // stays with our pages waits for one Claude call, not two in a row.
  const oursWorded = phrase(question, ours);

  if (!ours.covered || ours.broad) {
    const routed = await route(question);
    const query =
      routed?.to === "govuk"
        ? routed.query
        : !routed && !ours.covered && !aboutPolitics(question)
          ? keywordQuery(question)
          : null;
    const gov = query ? await fromGovUk(query, { strict: !routed }) : null;
    if (gov) {
      const worded = await phrase(question, gov);
      if (worded !== "declined") {
        return { result: gov, reply: worded ?? gov.fallback ?? structure(gov.answer) };
      }
    }
  }

  const worded = await oursWorded;
  return { result: ours, reply: (worded !== "declined" && worded) || ours.fallback || structure(ours.answer) };
}

export async function POST(request: Request) {
  let question = "";
  try {
    const body = await request.json();
    question = typeof body?.question === "string" ? body.question.trim() : "";
  } catch {
    return Response.json({ ok: false, error: "Could not read that question." }, { status: 400 });
  }

  if (!question) {
    return Response.json({ ok: false, error: "Type a question first." }, { status: 400 });
  }
  if (question.length > MAX_LENGTH) {
    return Response.json(
      { ok: false, error: `Keep it under ${MAX_LENGTH} characters.` },
      { status: 400 }
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  if (throttled(ip)) {
    return Response.json(
      { ok: false, error: "That's a lot of questions at once. Try again in a minute." },
      { status: 429 }
    );
  }

  const { result, reply } = await find(question);
  const { followUp, also } = followUpsFor(question, result);

  // Kept, with nothing about who asked, once the reply has gone (lib/ask-log.ts).
  after(() =>
    logQuestion({
      question,
      answeredBy: result.govuk ? "govuk" : result.advice ? "advice" : result.covered ? "ours" : "not-covered",
      page: result.sources[0]?.href ?? null,
    })
  );

  return Response.json({
    ok: true,
    covered: result.covered,
    lead: reply.lead,
    points: reply.points,
    image: imageFor(result) ?? null,
    sources: result.sources,
    suggestions: result.suggestions ?? [],
    followUp,
    also,
  });
}
