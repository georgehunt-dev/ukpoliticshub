import recorded from "@/data/generated/week-stories.json";
import { buildDesk } from "@/lib/events";
import { getNews } from "@/lib/news";
import { mpAlert } from "@/lib/mp-email";
import { electionReminder, type Email } from "@/lib/opt-in-emails";
import { topOfWeek, weekStories, type StoryNight } from "@/lib/week-stories";
import { weeklyBriefing } from "@/lib/weekly-email";

/**
 * Sends a signed-in reader one sample of each opt-in email (lib/weekly-email.ts, lib/opt-in-emails.ts and lib/mp-email.ts),
 * at their own request, from Settings on /you.
 *
 * As with the welcome email, the reader's sign-in proves who is asking and the
 * address comes from Supabase, never from the request, so this can only ever
 * email the reader themselves. Their seat is read from their own saved row.
 * The time is noted on the account with the admin key, and a second request
 * within the hour sends nothing, so the button cannot be used to flood anyone.
 */

export const runtime = "nodejs";

const FROM = "ukpoliticshub <briefing@ukpoliticshub.com>";
const ONCE_PER_MS = 60 * 60 * 1000;

type User = { id?: string; email?: string; app_metadata?: { samples_sent_at?: string } };

function adminHeaders(admin: string) {
  return {
    apikey: admin,
    "Content-Type": "application/json",
    ...(admin.startsWith("eyJ") ? { Authorization: `Bearer ${admin}` } : {}),
  };
}

export async function POST(request: Request) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const admin = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resend = process.env.RESEND_API_KEY;
  if (!base || !anon || !admin || !resend) {
    return Response.json({ ok: false, error: "Email isn't switched on." }, { status: 503 });
  }

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ ok: false }, { status: 401 });
  const who = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!who.ok) return Response.json({ ok: false }, { status: 401 });
  const user = (await who.json()) as User;
  if (!user.id || !user.email) return Response.json({ ok: false }, { status: 401 });

  const last = user.app_metadata?.samples_sent_at ? Date.parse(user.app_metadata.samples_sent_at) : NaN;
  if (Date.now() - last < ONCE_PER_MS) {
    return Response.json({ ok: false, error: "Sent within the last hour. Check your inbox, and your Promotions tab." }, { status: 429 });
  }

  const rows = await fetch(`${base}/rest/v1/profiles?select=seat_slug&id=eq.${user.id}`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const [saved] = rows.ok ? ((await rows.json()) as { seat_slug: string | null }[]) : [];

  const mark = await fetch(`${base}/auth/v1/admin/users/${user.id}`, {
    method: "PUT",
    headers: adminHeaders(admin),
    body: JSON.stringify({ app_metadata: { samples_sent_at: new Date().toISOString() } }),
    cache: "no-store",
  });
  if (!mark.ok) return Response.json({ ok: false }, { status: 502 });

  const reader = { seatSlug: saved?.seat_slug };
  const desk = await getNews()
    .then(({ items }) => buildDesk(items))
    .catch(() => null);
  const emails = [weeklyBriefing(reader, topOfWeek(recorded.nights as StoryNight[], weekStories(desk))), electionReminder(reader), mpAlert(reader)].filter((e): e is Email => e != null);

  const sent = await fetch("https://api.resend.com/emails/batch", {
    method: "POST",
    headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
    body: JSON.stringify(
      emails.map((email) => ({ from: FROM, to: [user.email], subject: email.subject, html: email.html, text: email.text }))
    ),
    cache: "no-store",
  });
  if (!sent.ok) {
    await fetch(`${base}/auth/v1/admin/users/${user.id}`, {
      method: "PUT",
      headers: adminHeaders(admin),
      body: JSON.stringify({ app_metadata: { samples_sent_at: null } }),
      cache: "no-store",
    }).catch(() => {});
    return Response.json({ ok: false, error: "We couldn't send them just now. Try again in a minute." }, { status: 502 });
  }
  return Response.json({ ok: true, count: emails.length });
}
