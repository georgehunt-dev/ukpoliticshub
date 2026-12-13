/**
 * Closes a reader's account. The reader's own sign-in proves who is asking;
 * Supabase's admin key, which never leaves the server, then deletes the
 * account, and the database deletes the saved answers with it.
 */

export const runtime = "nodejs";

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const admin = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !admin) {
    return Response.json({ ok: false, error: "Accounts aren't switched on." }, { status: 503 });
  }

  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ ok: false, error: "Sign in first." }, { status: 401 });

  const who = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anon, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!who.ok) return Response.json({ ok: false, error: "Sign in again first." }, { status: 401 });
  const user = (await who.json()) as { id?: string };
  if (!user.id) return Response.json({ ok: false, error: "Sign in again first." }, { status: 401 });

  // Supabase's newer secret keys (sb_secret_…) go in apikey alone; the
  // older service-role key is a token and goes in both.
  const adminHeaders = { apikey: admin, ...(admin.startsWith("eyJ") ? { Authorization: `Bearer ${admin}` } : {}) };

  // The photo first (supabase/avatars.sql): it is a file, so deleting the
  // account would not take it with it. No photo is fine.
  await fetch(`${url}/storage/v1/object/avatars`, {
    method: "DELETE",
    headers: { ...adminHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: [`${user.id}/avatar.jpg`] }),
    cache: "no-store",
  }).catch(() => null);

  const gone = await fetch(`${url}/auth/v1/admin/users/${user.id}`, {
    method: "DELETE",
    headers: adminHeaders,
    cache: "no-store",
  });
  return Response.json({ ok: gone.ok }, { status: gone.ok ? 200 : 502 });
}
