import { createHmac } from "node:crypto";
import { matches } from "@/lib/scheduler";
import { url } from "@/lib/welcome-email";

/**
 * Who gets the weekly email. Server only: it uses Supabase's admin key.
 *
 * Everyone with an account, unless they have said no (George, 14 Dec 2026).
 * There are three places to say it: a box on the sign-up form, the switch in
 * Settings, and the link in every email. The box travels with the sign-up
 * itself (user_metadata), so a no can never arrive later than the account
 * does; the switch and the link are kept in app_metadata, with the time, and
 * are the last word.
 */
export type ListUser = {
  id: string;
  email?: string;
  email_confirmed_at?: string | null;
  banned_until?: string | null;
  user_metadata?: { no_weekly?: boolean };
  app_metadata?: { weekly?: { on: boolean; at: string }; weekly_sent?: string };
};

export function onList(user: ListUser): boolean {
  return user.app_metadata?.weekly?.on ?? user.user_metadata?.no_weekly !== true;
}

export function accounts() {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const admin = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !anon || !admin) return null;
  // Supabase's newer secret keys (sb_secret_…) go in apikey alone; the older
  // service-role key is a token and goes in both.
  const headers = { apikey: admin, "Content-Type": "application/json", ...(admin.startsWith("eyJ") ? { Authorization: `Bearer ${admin}` } : {}) };

  return {
    /** Whoever this sign-in belongs to, or null. */
    async signedIn(request: Request): Promise<ListUser | null> {
      const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
      if (!token) return null;
      const who = await fetch(`${base}/auth/v1/user`, { headers: { apikey: anon, Authorization: `Bearer ${token}` }, cache: "no-store" });
      const user = who.ok ? ((await who.json()) as ListUser) : null;
      return user?.id ? user : null;
    },
    /** Supabase merges these into what the account already carries. */
    async note(id: string, app_metadata: Record<string, unknown>): Promise<boolean> {
      const saved = await fetch(`${base}/auth/v1/admin/users/${id}`, { method: "PUT", headers, body: JSON.stringify({ app_metadata }), cache: "no-store" });
      return saved.ok;
    },
    async everyone(): Promise<ListUser[]> {
      const all: ListUser[] = [];
      for (let page = 1; ; page++) {
        const response = await fetch(`${base}/auth/v1/admin/users?page=${page}&per_page=200`, { headers, cache: "no-store" });
        if (!response.ok) throw new Error(`accounts: HTTP ${response.status}`);
        const { users } = (await response.json()) as { users: ListUser[] };
        all.push(...users);
        if (users.length < 200) return all;
      }
    },
    /** Each reader's seat. Nothing else in the row is asked for, least of all a vote. */
    async seats(): Promise<Map<string, string | null>> {
      const seats = new Map<string, string | null>();
      for (let from = 0; ; from += 1000) {
        const response = await fetch(`${base}/rest/v1/profiles?select=id,seat_slug&order=id&limit=1000&offset=${from}`, { headers, cache: "no-store" });
        if (!response.ok) throw new Error(`seats: HTTP ${response.status}`);
        const rows = (await response.json()) as { id: string; seat_slug: string | null }[];
        for (const row of rows) seats.set(row.id, row.seat_slug);
        if (rows.length < 1000) return seats;
      }
    },
  };
}

/** Signed, so a stop link works from any inbox without signing in, and only for its own reader. */
function signature(id: string): string {
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").update(`weekly-stop:${id}`).digest("base64url");
}

export function stopLink(id: string): string {
  return url(`/email/stop?${new URLSearchParams({ u: id, k: signature(id) })}`);
}

export function validStop(id: string, key: string): boolean {
  return /^[0-9a-f-]{36}$/.test(id) && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) && matches(key, signature(id));
}
