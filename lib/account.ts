"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_PREFS, readProfile, saveProfile, type Profile, type VoteAnswer } from "@/lib/profile";

/**
 * Reader accounts: an email and a password, and the profile answers kept
 * with them so they follow the reader to any device.
 *
 * Supabase, in its London region, holds both (supabase/profiles.sql sets the
 * table up, with row-level security so a signed-in reader can only ever read
 * or change their own row). This talks to Supabase's own web API directly
 * rather than through its SDK: four calls, no extra dependency.
 *
 * Who the reader would vote for is a political opinion, special category data
 * under UK GDPR. It goes to the account only when the reader ticks the box
 * that says so (explicit consent, recorded with its time); otherwise it stays
 * in this browser like before. The database refuses a vote without that time.
 *
 * Nothing here runs until NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_ANON_KEY are set in Vercel: until then the questions
 * end as they did, saved to this browser only.
 */

const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const ACCOUNTS_ON = Boolean(URL_BASE && KEY);

const SESSION_KEY = "ukph-session";
/** "1" when the reader ticked the box to keep their vote with the account. */
const CONSENT_KEY = "ukph-vote-consent";
const CHANGE = "ukph:account";

type Session = { access_token: string; refresh_token: string; expires_at: number; user: { id: string; email?: string } };

export type AccountResult = { ok: true; confirm: boolean } | { ok: false; error: string };

function headers(token?: string): HeadersInit {
  return {
    apikey: KEY ?? "",
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function store(session: Session | null) {
  try {
    if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event(CHANGE));
  } catch {
    /* Private browsing: the account works for this visit only. */
  }
}

function stored(): Session | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

/** Supabase's error, said plainly. */
function plain(body: { error_code?: string; msg?: string; error_description?: string; message?: string }): string {
  switch (body.error_code) {
    case "user_already_exists":
    case "email_exists":
      return "There's already an account with that email. Sign in from your profile instead.";
    case "weak_password":
      return "That password is too easy to guess. Try a longer one.";
    case "email_address_invalid":
      return "That email address doesn't look right.";
    case "invalid_credentials":
      return "That email and password don't match.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many tries just now. Give it a minute.";
  }
  return body.msg ?? body.error_description ?? body.message ?? "Something went wrong. Try again.";
}

async function call(path: string, body: unknown, token?: string) {
  const response = await fetch(`${URL_BASE}${path}`, {
    method: "POST",
    headers: headers(token),
    body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => ({}));
  return { ok: response.ok, json };
}

/** A fresh access token, refreshed if it is within a minute of running out. */
async function token(): Promise<Session | null> {
  const session = stored();
  if (!session) return null;
  if (session.expires_at * 1000 > Date.now() + 60_000) return session;
  const { ok, json } = await call("/auth/v1/token?grant_type=refresh_token", { refresh_token: session.refresh_token });
  if (!ok || !json.access_token) {
    store(null);
    return null;
  }
  store(json as Session);
  return json as Session;
}

/** The profile row as the database keeps it. */
function row(userId: string, profile: Omit<Profile, "prefs">, keepVote: boolean) {
  return {
    id: userId,
    seat_slug: profile.seat?.slug ?? null,
    seat_name: profile.seat?.name ?? null,
    issues: profile.issues ?? [],
    vote: keepVote ? (profile.vote ?? null) : null,
    vote_consent_at: keepVote && profile.vote ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };
}

/** Asks the server to send the welcome email. It sends one only to a new account, once. */
function welcome(session: Session) {
  void fetch("/api/account/welcome", {
    method: "POST",
    headers: { Authorization: `Bearer ${session.access_token}` },
  }).catch(() => {});
}

async function saveRow(session: Session, profile: Omit<Profile, "prefs">, keepVote: boolean) {
  await fetch(`${URL_BASE}/rest/v1/profiles`, {
    method: "POST",
    headers: { ...headers(session.access_token), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(row(session.user.id, profile, keepVote)),
  });
}

/**
 * Makes the account and keeps the answers with it. `confirm` is true when
 * Supabase is set to email a link first, in which case the answers wait in
 * this browser and are saved the first time the reader signs in.
 */
export async function createAccount(
  email: string,
  password: string,
  profile: Omit<Profile, "prefs">,
  keepVote: boolean
): Promise<AccountResult> {
  if (!ACCOUNTS_ON) return { ok: false, error: "Accounts aren't switched on yet." };
  try {
    const { ok, json } = await call("/auth/v1/signup", { email, password });
    if (!ok) return { ok: false, error: plain(json) };
    window.localStorage.setItem(CONSENT_KEY, keepVote ? "1" : "0");
    if (!json.access_token) {
      window.localStorage.setItem("ukph-pending-profile", "1");
      return { ok: true, confirm: true };
    }
    store(json as Session);
    await saveRow(json as Session, profile, keepVote);
    welcome(json as Session);
    return { ok: true, confirm: false };
  } catch {
    return { ok: false, error: "We couldn't reach the server. Check your connection and try again." };
  }
}

type Row = { seat_slug: string | null; seat_name: string | null; issues: string[] | null; vote: string | null };

/**
 * Signs in. Answers given before the email was confirmed are saved to the
 * account now; otherwise the account's answers are brought to this device.
 */
export async function signIn(email: string, password: string): Promise<AccountResult> {
  if (!ACCOUNTS_ON) return { ok: false, error: "Accounts aren't switched on yet." };
  try {
    const { ok, json } = await call("/auth/v1/token?grant_type=password", { email, password });
    if (!ok || !json.access_token) return { ok: false, error: plain(json) };
    const session = json as Session;
    store(session);

    const local = readProfile();
    if (window.localStorage.getItem("ukph-pending-profile") && local) {
      await saveRow(session, local, window.localStorage.getItem(CONSENT_KEY) === "1");
      window.localStorage.removeItem("ukph-pending-profile");
      welcome(session);
      return { ok: true, confirm: false };
    }

    const response = await fetch(`${URL_BASE}/rest/v1/profiles?select=seat_slug,seat_name,issues,vote&id=eq.${session.user.id}`, {
      headers: headers(session.access_token),
    });
    const [saved] = response.ok ? ((await response.json()) as Row[]) : [];
    if (saved) {
      window.localStorage.setItem(CONSENT_KEY, saved.vote ? "1" : "0");
      saveProfile({
        vote: (saved.vote as VoteAnswer | null) ?? local?.vote,
        seat: saved.seat_slug && saved.seat_name ? { slug: saved.seat_slug, name: saved.seat_name } : local?.seat,
        issues: (saved.issues as Profile["issues"]) ?? local?.issues,
        prefs: local?.prefs ?? DEFAULT_PREFS,
        answeredAt: local?.answeredAt ?? new Date().toISOString(),
      });
    }
    // An account confirmed by email and signed into here for the first time
    // still gets its welcome; the server sends nothing to one already welcomed.
    welcome(session);
    return { ok: true, confirm: false };
  } catch {
    return { ok: false, error: "We couldn't reach the server. Check your connection and try again." };
  }
}

export async function signOut() {
  const session = stored();
  store(null);
  if (session && ACCOUNTS_ON) {
    await fetch(`${URL_BASE}/auth/v1/logout`, { method: "POST", headers: headers(session.access_token) }).catch(() => {});
  }
}

/** The signed-in reader's email, or null. */
export function accountEmail(): string | null {
  return stored()?.user.email ?? null;
}

/** Saves the answers to the account, if the reader is signed in. */
export async function syncProfile(profile: Omit<Profile, "prefs">) {
  const session = await token();
  if (session) await saveRow(session, profile, window.localStorage.getItem(CONSENT_KEY) === "1");
}

/** Deletes the saved answers from the account, keeping the account itself. */
export async function clearSaved() {
  const session = await token();
  if (!session) return;
  await fetch(`${URL_BASE}/rest/v1/profiles?id=eq.${session.user.id}`, {
    method: "DELETE",
    headers: headers(session.access_token),
  }).catch(() => {});
}

/** Closes the account: the server deletes it, and everything in it with it. */
export async function closeAccount(): Promise<boolean> {
  const session = await token();
  if (!session) return false;
  const response = await fetch("/api/account/close", {
    method: "POST",
    headers: { Authorization: `Bearer ${session.access_token}` },
  }).catch(() => null);
  if (!response?.ok) return false;
  store(null);
  window.localStorage.removeItem(CONSENT_KEY);
  return true;
}

/** The signed-in reader's email, kept in step with sign-in and sign-out. */
export function useAccountEmail(): string | null {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener(CHANGE, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(CHANGE, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    () => (ACCOUNTS_ON ? accountEmail() : null),
    () => null
  );
}
