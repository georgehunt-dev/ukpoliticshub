import { accounts, onList } from "@/lib/weekly-list";

/**
 * The signed-in reader's own weekly email switch: GET says whether it is on,
 * POST {on} changes it and notes when. The reader's sign-in proves who is
 * asking, so it can only ever change their own.
 */

export const runtime = "nodejs";

export async function GET(request: Request) {
  const store = accounts();
  if (!store) return Response.json({ ok: false }, { status: 503 });
  const user = await store.signedIn(request);
  if (!user) return Response.json({ ok: false }, { status: 401 });
  return Response.json({ ok: true, on: onList(user) !== null }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const store = accounts();
  if (!store) return Response.json({ ok: false }, { status: 503 });
  const user = await store.signedIn(request);
  if (!user) return Response.json({ ok: false }, { status: 401 });
  const { on } = (await request.json().catch(() => ({}))) as { on?: unknown };
  if (typeof on !== "boolean") return Response.json({ ok: false }, { status: 400 });
  const saved = await store.note(user.id, { weekly: { on, at: new Date().toISOString() } });
  return Response.json({ ok: saved, on }, { status: saved ? 200 : 502 });
}
