"use client";

import { useMemo, useSyncExternalStore } from "react";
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
/** "1" while a yes to the weekly email waits for the address to be confirmed. */
const WEEKLY_KEY = "ukph-weekly-wanted";
const CHANGE = "ukph:account";
/** The reader's photo as a small JPEG data URL, so the header shows it without asking the server. */
const PHOTO_KEY = "ukph-photo";

type User = { id: string; email?: string; created_at?: string; user_metadata?: { name?: string } };
type Session = { access_token: string; refresh_token: string; expires_at: number; user: User };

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

async function call(path: string, body: unknown, token?: string, method = "POST") {
  const response = await fetch(`${URL_BASE}${path}`, {
    method,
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

/** The reader's own weekly email switch: asks the server, or changes it. Null when it can't be reached. */
async function weeklySwitch(session: Session, on?: boolean): Promise<boolean | null> {
  const response = await fetch("/api/account/weekly", {
    method: on === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
    ...(on === undefined ? {} : { body: JSON.stringify({ on }) }),
  }).catch(() => null);
  if (!response?.ok) return null;
  const json = (await response.json().catch(() => ({}))) as { on?: boolean };
  return typeof json.on === "boolean" ? json.on : null;
}

export async function weeklyOn(): Promise<boolean | null> {
  const session = await token();
  return session ? weeklySwitch(session) : null;
}

export async function setWeekly(on: boolean): Promise<boolean> {
  const session = await token();
  return session ? (await weeklySwitch(session, on)) === on : false;
}

/** The yes ticked at sign-up, sent once there is a sign-in to send it with. */
async function sendWaitingWeekly(session: Session) {
  if (window.localStorage.getItem(WEEKLY_KEY) !== "1") return;
  if ((await weeklySwitch(session, true)) === true) window.localStorage.removeItem(WEEKLY_KEY);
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
  keepVote: boolean,
  name = "",
  weekly = false
): Promise<AccountResult> {
  if (!ACCOUNTS_ON) return { ok: false, error: "Accounts aren't switched on yet." };
  try {
    const { ok, json } = await call("/auth/v1/signup", {
      email,
      password,
      ...(name.trim() ? { data: { name: name.trim().slice(0, 80) } } : {}),
    });
    if (!ok) return { ok: false, error: plain(json) };
    window.localStorage.setItem(CONSENT_KEY, keepVote ? "1" : "0");
    if (weekly) window.localStorage.setItem(WEEKLY_KEY, "1");
    else window.localStorage.removeItem(WEEKLY_KEY);
    if (!json.access_token) {
      window.localStorage.setItem("ukph-pending-profile", "1");
      return { ok: true, confirm: true };
    }
    store(json as Session);
    await saveRow(json as Session, profile, keepVote);
    // One after the other: both write to the same account record.
    await sendWaitingWeekly(json as Session);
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
    void fetchPhoto(session);

    const local = readProfile();
    if (window.localStorage.getItem("ukph-pending-profile") && local) {
      await saveRow(session, local, window.localStorage.getItem(CONSENT_KEY) === "1");
      window.localStorage.removeItem("ukph-pending-profile");
      await sendWaitingWeekly(session);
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

function forgetPhoto() {
  try {
    window.localStorage.removeItem(PHOTO_KEY);
  } catch {
    /* Nothing was kept. */
  }
}

export async function signOut() {
  const session = stored();
  forgetPhoto();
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
  forgetPhoto();
  store(null);
  window.localStorage.removeItem(CONSENT_KEY);
  window.localStorage.removeItem(WEEKLY_KEY);
  return true;
}

/* ---------- Name, photo, password and a copy of everything ---------- */

/** Up to two letters for the reader's circle: from the name, or the email's first letter. */
export function initials(name: string | undefined, email: string | undefined): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length) return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
  return (email?.[0] ?? "").toUpperCase();
}

/** Changes the name kept with the account. An empty name removes it. */
export async function saveName(name: string): Promise<boolean> {
  const session = await token();
  if (!session) return false;
  const { ok, json } = await call("/auth/v1/user", { data: { name: name.trim().slice(0, 80) } }, session.access_token, "PUT");
  if (!ok) return false;
  store({ ...session, user: { ...session.user, ...(json as User) } });
  return true;
}

export async function changePassword(password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await token();
  if (!session) return { ok: false, error: "Sign in again first." };
  const { ok, json } = await call("/auth/v1/user", { password }, session.access_token, "PUT");
  return ok ? { ok: true } : { ok: false, error: plain(json) };
}

function photoUrl(session: Session, read = false) {
  return `${URL_BASE}/storage/v1/object/${read ? "authenticated/" : ""}avatars/${session.user.id}/avatar.jpg`;
}

function keepPhoto(dataUrl: string | null) {
  try {
    if (dataUrl) window.localStorage.setItem(PHOTO_KEY, dataUrl);
    else window.localStorage.removeItem(PHOTO_KEY);
  } catch {
    /* Storage full or private: it shows on the profile once fetched again. */
  }
  window.dispatchEvent(new Event(CHANGE));
}

/** Brings the account's photo to this browser, if it has one. */
async function fetchPhoto(session: Session) {
  try {
    const response = await fetch(photoUrl(session, true), { headers: headers(session.access_token) });
    if (!response.ok) return;
    const blob = await response.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    keepPhoto(dataUrl);
  } catch {
    /* No photo, or offline: the initials stand in. */
  }
}

/**
 * Shrinks a picture to a 256-pixel square, cropped from the middle, as a
 * JPEG. Drawing it afresh keeps nothing of the original file but the
 * picture: no location, no camera details.
 */
async function square(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("unreadable"));
      element.src = url;
    });
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context || !side) throw new Error("unreadable");
    context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("unreadable"))), "image/jpeg", 0.86)
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function savePhoto(file: File): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await token();
  if (!session) return { ok: false, error: "Sign in again first." };
  let blob: Blob;
  try {
    blob = await square(file);
  } catch {
    return { ok: false, error: "We couldn't read that picture. Try a JPEG or PNG." };
  }
  const response = await fetch(photoUrl(session), {
    method: "POST",
    headers: { apikey: KEY ?? "", Authorization: `Bearer ${session.access_token}`, "Content-Type": "image/jpeg", "x-upsert": "true" },
    body: blob,
  }).catch(() => null);
  if (!response?.ok) return { ok: false, error: "We couldn't save it just now. Try again in a minute." };
  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
  keepPhoto(dataUrl);
  return { ok: true };
}

export async function removePhoto(): Promise<boolean> {
  const session = await token();
  if (!session) return false;
  const response = await fetch(photoUrl(session), { method: "DELETE", headers: headers(session.access_token) }).catch(() => null);
  if (!response?.ok) return false;
  keepPhoto(null);
  return true;
}

/** Asks the server to email the signed-in reader one sample of each opt-in email. */
export async function sendSamples(): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await token();
  if (!session) return { ok: false, error: "Sign in first." };
  try {
    const res = await fetch("/api/account/samples", {
      method: "POST",
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.ok) return { ok: true };
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: false, error: json.error ?? "We couldn't send them just now. Try again in a minute." };
  } catch {
    return { ok: false, error: "We couldn't send them just now. Try again in a minute." };
  }
}

/** Saves a file with everything the account holds, as the reader's right of access allows. */
export async function downloadEverything(): Promise<boolean> {
  const session = await token();
  if (!session) return false;
  const [userResponse, rowResponse] = await Promise.all([
    fetch(`${URL_BASE}/auth/v1/user`, { headers: headers(session.access_token) }),
    fetch(`${URL_BASE}/rest/v1/profiles?select=*&id=eq.${session.user.id}`, { headers: headers(session.access_token) }),
  ]).catch(() => [null, null]);
  if (!userResponse?.ok || !rowResponse?.ok) return false;
  const user = (await userResponse.json()) as User & { last_sign_in_at?: string; app_metadata?: Record<string, unknown> };
  const [saved] = (await rowResponse.json()) as Record<string, unknown>[];
  const copy = {
    about: "Everything ukpoliticshub.com holds in your account, as of the time below. See ukpoliticshub.com/privacy.",
    exported_at: new Date().toISOString(),
    account: {
      email: user.email,
      name: user.user_metadata?.name ?? null,
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at,
      photo: window.localStorage.getItem(PHOTO_KEY) ? "Kept: a 256-pixel square, shown only to you." : "None",
    },
    // Our own notes: the weekly email choice and when, and which emails have gone.
    emails: {
      weekly: user.app_metadata?.weekly ?? null,
      last_weekly_sent: user.app_metadata?.weekly_sent ?? null,
      welcomed_at: user.app_metadata?.welcomed_at ?? null,
      samples_sent_at: user.app_metadata?.samples_sent_at ?? null,
    },
    profile: saved ?? null,
  };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" }));
  link.download = "ukpoliticshub-my-data.json";
  link.click();
  URL.revokeObjectURL(link.href);
  return true;
}

export type Account = { email: string; name: string; photo: string | null; since: string | null };

function accountSnapshot(): string {
  try {
    return `${window.localStorage.getItem(SESSION_KEY) ?? ""}\u0000${window.localStorage.getItem(PHOTO_KEY) ?? ""}`;
  } catch {
    return "";
  }
}

/** The signed-in reader (email, name, photo), or null; kept in step across tabs. */
export function useAccount(): Account | null {
  const snapshot = useSyncExternalStore(
    (onChange) => {
      window.addEventListener(CHANGE, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(CHANGE, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    () => (ACCOUNTS_ON ? accountSnapshot() : ""),
    () => ""
  );
  return useMemo(() => {
    const [raw, photo] = snapshot.split("\u0000");
    if (!raw) return null;
    try {
      const session = JSON.parse(raw) as Session;
      if (!session.user?.email) return null;
      return {
        email: session.user.email,
        name: session.user.user_metadata?.name ?? "",
        photo: photo || null,
        since: session.user.created_at ?? null,
      };
    } catch {
      return null;
    }
  }, [snapshot]);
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
