/**
 * What readers ask the chat, kept so we can see what Ask is used for and what
 * it cannot answer yet (George, 11 Dec 2026: "this is huge"). The weekly
 * report reads it.
 *
 * Nothing that identifies a reader is kept: no IP address, no cookie, no
 * account, and the time only to the hour. Postcodes, email addresses and
 * phone numbers are taken out of the question before it is saved, and rows
 * are deleted after 90 days (supabase/ask-log.sql). A question such as "I
 * like Nigel Farage" is a political opinion, which is why nothing about who
 * asked it goes with it.
 *
 * Off until NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in
 * Vercel. /privacy#search and the chat's footnote say questions are kept only
 * when it is on, so turning it on needs a redeploy, which adding the keys in
 * Vercel already does.
 */

const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const ASK_LOG_ON = Boolean(URL_BASE && SERVICE_KEY);

/** Where the reply came from: our pages, GOV.UK, the "who should I vote for" help, or nowhere. */
export type AnsweredBy = "ours" | "govuk" | "advice" | "not-covered";

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/g;
/** A full postcode. The outward half alone ("SW1A") covers thousands of homes, and the
    same shape is "HS2" or "M25", so it stays. */
const POSTCODE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi;
/** A UK phone number: 0 or +44, then nine or ten more digits, however spaced. */
const PHONE = /(?:\+44[\s-]?|\b0)(?:\d[\s-]?){8,9}\d\b/g;

/** The question with anything that could identify someone taken out. */
export function scrub(question: string): string {
  return question
    .replace(EMAIL, "[email]")
    .replace(PHONE, "[number]")
    .replace(POSTCODE, "[postcode]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

/**
 * Saves one question. Never throws and never holds up an answer: the chat's
 * route calls it from `after()`, once the reply has gone.
 */
export async function logQuestion(entry: {
  question: string;
  answeredBy: AnsweredBy;
  page?: string | null;
}): Promise<void> {
  if (!URL_BASE || !SERVICE_KEY) return;

  const askedAt = new Date();
  askedAt.setUTCMinutes(0, 0, 0);

  try {
    await fetch(`${URL_BASE}/rest/v1/ask_questions`, {
      method: "POST",
      headers: {
        apikey: SERVICE_KEY,
        // The older JWT-style keys also go as a bearer token; the newer
        // sb_secret_ keys must not.
        ...(SERVICE_KEY.startsWith("eyJ") ? { Authorization: `Bearer ${SERVICE_KEY}` } : {}),
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        asked_at: askedAt.toISOString(),
        question: scrub(entry.question),
        answered_by: entry.answeredBy,
        page: entry.page?.slice(0, 300) ?? null,
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // A lost log line is not worth a reader's error.
  }
}
