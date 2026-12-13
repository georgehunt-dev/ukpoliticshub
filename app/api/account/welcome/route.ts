import { welcomeEmail } from "@/lib/welcome-email";

/**
 * Sends the welcome email (lib/welcome-email.ts), once, to a reader who has
 * just made an account.
 *
 * The reader's own sign-in proves who is asking, and the address comes from
 * Supabase, never from the request, so this can only ever email the signed-in
 * reader themselves. Their seat and issues are read from their own saved row.
 * Supabase's admin key then marks the account as welcomed, so signing in again
 * never sends a second one, and accounts older than a week are never sent one.
 *
 * Resend delivers it (Ireland, the domain ukpoliticshub.com). Nothing happens
 * until RESEND_API_KEY and the Supabase keys are set in Vercel.
 */

export const runtime = "nodejs";

const FROM = "ukpoliticshub <welcome@ukpoliticshub.com>";
const NEW_FOR_MS = 7 * 24 * 60 * 60 * 1000;

type User = { id?: string; email?: string; created_at?: string; app_metadata?: { welcomed_at?: string } };

export async function POST(request: Request) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const admin = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resend = process.env.RESEND_API_KEY;
  if (!base || !anon || !admin || !resend) {
    return Response.json({ ok: false, sent: false, error: "Email isn't switched on." }, { status: 503 });
  }

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ ok: false, sent: false }, { status: 401 });

  const who = await fetch(`${base}/auth/v1/user`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!who.ok) return Response.json({ ok: false, sent: false }, { status: 401 });
  const user = (await who.json()) as User;
  if (!user.id || !user.email) return Response.json({ ok: false, sent: false }, { status: 401 });

  const created = user.created_at ? Date.parse(user.created_at) : NaN;
  if (user.app_metadata?.welcomed_at || !(Date.now() - created < NEW_FOR_MS)) {
    return Response.json({ ok: true, sent: false });
  }

  // The reader's own row, read with their own sign-in: row-level security
  // means this can only ever be theirs.
  const rows = await fetch(`${base}/rest/v1/profiles?select=seat_slug,issues&id=eq.${user.id}`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const [saved] = rows.ok ? ((await rows.json()) as { seat_slug: string | null; issues: string[] | null }[]) : [];

  // Marked first, so two sign-ins at once cannot send two emails.
  const mark = await fetch(`${base}/auth/v1/admin/users/${user.id}`, {
    method: "PUT",
    // Supabase's newer secret keys (sb_secret_…) go in apikey alone; the
    // older service-role key is a token and goes in both.
    headers: {
      apikey: admin,
      "Content-Type": "application/json",
      ...(admin.startsWith("eyJ") ? { Authorization: `Bearer ${admin}` } : {}),
    },
    body: JSON.stringify({ app_metadata: { welcomed_at: new Date().toISOString() } }),
    cache: "no-store",
  });
  if (!mark.ok) return Response.json({ ok: false, sent: false }, { status: 502 });

  const email = welcomeEmail({ seatSlug: saved?.seat_slug, issues: saved?.issues });
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [user.email], subject: email.subject, html: email.html, text: email.text }),
    cache: "no-store",
  });
  if (!sent.ok) {
    // Not delivered: unmark, so the next sign-in tries again.
    await fetch(`${base}/auth/v1/admin/users/${user.id}`, {
      method: "PUT",
      headers: {
        apikey: admin,
        "Content-Type": "application/json",
        ...(admin.startsWith("eyJ") ? { Authorization: `Bearer ${admin}` } : {}),
      },
      body: JSON.stringify({ app_metadata: { welcomed_at: null } }),
      cache: "no-store",
    }).catch(() => {});
  }
  return Response.json({ ok: sent.ok, sent: sent.ok }, { status: sent.ok ? 200 : 502 });
}
