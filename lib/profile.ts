"use client";

import { useSyncExternalStore } from "react";
import type { PartySlug, PolicyArea } from "@/lib/types";

/**
 * The reader's profile: who they would vote for, what they care about and
 * where they vote.
 *
 * It lives in this browser's storage. A reader with an account also has it
 * kept with the account (lib/account.ts), except the vote: a voting intention
 * is a political opinion, which UK data protection law treats as special
 * category data, so it goes to the account only with the reader's explicit
 * consent, and /privacy says so.
 */

export type VoteAnswer = PartySlug | "other" | "wont-vote" | "unsure" | "private";

export type Profile = {
  vote?: VoteAnswer;
  seat?: { slug: string; name: string };
  /** Up to three of the ten policy areas, in the order they were picked. */
  issues?: PolicyArea[];
  /** Where they would put themselves, −10 to +10. No longer asked (8 Dec 2026); kept for old answers. */
  lean?: number;
  prefs: {
    /** Mark their party in the Race for No.10. */
    markParty: boolean;
    /** Show their own seat on the front page in place of the search box. */
    pinSeat: boolean;
  };
  /** ISO time the questions were last answered. */
  answeredAt?: string;
};

export const DEFAULT_PREFS: Profile["prefs"] = { markParty: true, pinSeat: true };

const STORAGE_KEY = "ukph-profile";
const CHANGE_EVENT = "ukph:profile";
/** Opening the questions from anywhere: the header, the front page, /you. */
export const ONBOARDING_EVENT = "ukph:open-onboarding";

export type OnboardingDetail = {
  /** A party already picked on the front page, so the first question is answered. */
  vote?: VoteAnswer;
};

export function openOnboarding(detail: OnboardingDetail = {}) {
  window.dispatchEvent(new CustomEvent(ONBOARDING_EVENT, { detail }));
}

/* The stored string is the snapshot, so React compares strings and a re-read
   that finds nothing new never re-renders. */
function read(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) notify();
  };
  window.addEventListener(CHANGE_EVENT, notify);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, notify);
    window.removeEventListener("storage", onStorage);
  };
}

function parse(raw: string | null): Profile | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<Profile>;
    return { ...value, prefs: { ...DEFAULT_PREFS, ...value.prefs } };
  } catch {
    return null;
  }
}

/** The profile as stored now, outside React. */
export function readProfile(): Profile | null {
  return parse(read());
}

/** The profile, or null before it has been set up. Null on the server too. */
export function useProfile(): Profile | null {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return parse(raw);
}

export function saveProfile(profile: Profile) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Private browsing with storage off: the answers last for this page only.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function updatePrefs(prefs: Partial<Profile["prefs"]>) {
  const current = parse(read());
  if (!current) return;
  saveProfile({ ...current, prefs: { ...current.prefs, ...prefs } });
}

export function clearProfile() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing stored, nothing to remove.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function isParty(vote: VoteAnswer | undefined): vote is PartySlug {
  return Boolean(vote) && !["other", "wont-vote", "unsure", "private"].includes(vote as string);
}

export const VOTE_WORDS: Record<Exclude<VoteAnswer, PartySlug>, string> = {
  other: "Someone else",
  "wont-vote": "I wouldn't vote",
  unsure: "Not sure yet",
  private: "Prefer not to say",
};

/**
 * The answers offered beside the parties, wherever the vote question is
 * asked: two, no more (George, 12 Dec 2026). "Not sure yet" and "Prefer not to
 * say" are no longer offered, but older profiles may still hold them, so
 * VOTE_WORDS keeps their wording. The question can be skipped instead, so no
 * one has to give a political opinion to go on.
 */
export const VOTE_OFFERED = ["other", "wont-vote"] as const;

/** What /api/seat returns: enough for a card, not the whole result. */
export type SeatSummary = {
  slug: string;
  name: string;
  nation: string;
  mp: { name: string; party: string | null; colour: string | null } | null;
  majorityPct: number | null;
  majority: number | null;
  safety: string;
  heldSince: string | null;
};
