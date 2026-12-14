import recorded from "@/data/generated/week-stories.json";
import picked from "@/data/weekly-picks.json";
import { londonToday } from "@/lib/byelections";
import { emailWeek } from "@/lib/email-week";
import { buildDesk } from "@/lib/events";
import { getNews } from "@/lib/news";
import { bearer, fromScheduler } from "@/lib/scheduler";
import { topOfWeek, weekStories, type StoryNight, type WeekStory } from "@/lib/week-stories";
import { weeklyBriefing } from "@/lib/weekly-email";
import { accounts, onList, stopLink } from "@/lib/weekly-list";

/**
 * Sends the weekly email to everyone on the list (lib/weekly-list.ts), on
 * Sunday from 9am UK time.
 *
 * The stories are the ones George picked on Saturday night
 * (data/weekly-picks.json, by the Sunday's date). With no pick it uses the
 * site's own top three, so the email always goes (George, 14 Dec 2026).
 *
 * Safe to call again and again: each account carries the date of the last
 * edition it was sent, and Resend refuses a second copy of the same one. So
 * Vercel's cron and the workflow in .github both call it, and whichever comes
 * late finds nothing left to do.
 *
 * `?edition=` sends a named past week that has been picked, at any time.
 * Answers carry no names, addresses or numbers: the workflow's log is public.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const FROM = "ukpoliticshub <briefing@ukpoliticshub.com>";
const STOP_AFTER_MS = 45_000;
/** Resend takes two a second. */
const GAP_MS = 550;

const picks = picked as unknown as Record<string, WeekStory[]>;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

function londonHour(now: Date): number {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hourCycle: "h23" }).format(now));
}

async function send(request: Request) {
  if (!fromScheduler(bearer(request))) return Response.json({ ok: false, error: "unauthorised" }, { status: 401 });
  const started = Date.now();
  const now = new Date();
  const today = londonToday(now);
  // Naming today's is the same as not naming one: it still waits for 9am.
  const asked = new URL(request.url).searchParams.get("edition");
  const named = asked && asked !== today ? asked : null;
  const edition = named ?? emailWeek(now).to;
  if (named ? !picks[named] || named >= today : edition !== today || londonHour(now) < 9) {
    return Response.json({ ok: !named, state: named ? "no such past edition" : "not Sunday 9am yet", cron: Boolean(process.env.CRON_SECRET) }, { status: named ? 404 : 200 });
  }

  const store = accounts();
  const resend = process.env.RESEND_API_KEY;
  if (!store || !resend) return Response.json({ ok: false, error: "email isn't switched on" }, { status: 503 });

  const due = (await store.everyone()).filter(
    (user) => user.email && user.email_confirmed_at && onList(user) && !(user.banned_until && Date.parse(user.banned_until) > started) && (user.app_metadata?.weekly_sent ?? "") < edition
  );
  if (!due.length) return Response.json({ ok: true, state: "nothing left to send", edition });

  // A past edition is written as it stood at 9am that Sunday.
  const asOf = named ? new Date(`${named}T09:00:00Z`) : now;
  const desk = picks[edition]
    ? null
    : await getNews()
        .then(({ items, usingFallback }) => (usingFallback ? null : buildDesk(items)))
        .catch(() => null);
  const stories = picks[edition] ?? topOfWeek(recorded.nights as StoryNight[], weekStories(desk), asOf);
  const seats = await store.seats();

  let failed = 0;
  let left = due.length;
  for (const user of due) {
    if (Date.now() - started > STOP_AFTER_MS) break;
    const stop = stopLink(user.id);
    const email = weeklyBriefing({ seatSlug: seats.get(user.id) }, stories, asOf, { stop, added: onList(user) === "added" });
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json", "Idempotency-Key": `weekly-${edition}-${user.id}` },
      body: JSON.stringify({
        from: FROM,
        to: [user.email],
        subject: email.subject,
        html: email.html,
        text: email.text,
        headers: { "List-Unsubscribe": `<${stop}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      }),
      cache: "no-store",
    }).catch(() => null);
    // 409: this edition has already gone to this reader.
    if (sent?.ok || sent?.status === 409) {
      if (!(await store.note(user.id, { weekly_sent: edition }))) failed += 1;
      left -= 1;
    } else {
      failed += 1;
      console.error(`weekly ${edition}: Resend answered ${sent?.status ?? "nothing"}`);
    }
    await wait(GAP_MS);
  }
  const ok = failed === 0 && left === 0;
  return Response.json({ ok, state: ok ? "sent to everyone on the list" : "some still to send", edition }, { status: ok ? 200 : 503 });
}

/** Vercel Cron calls with GET, the workflow with POST. */
export const GET = send;
export const POST = send;
