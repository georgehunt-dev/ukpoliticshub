"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";
import { DEFAULT_PREFS, openOnboarding, saveProfile, useProfile } from "@/lib/profile";

/**
 * "This is my seat": the one-tap way from a constituency page someone found
 * on a search into the site proper. It saves the seat to the reader's profile
 * on their own device (the front page then opens on their seat), and then
 * offers the rest of the questions. Nothing leaves the browser.
 */
export default function MySeatButton({
  slug,
  name,
  tone = "light",
}: {
  slug: string;
  name: string;
  /** "dark" over a photograph. */
  tone?: "light" | "dark";
}) {
  const profile = useProfile();
  const mine = profile?.seat?.slug === slug;
  const dark = tone === "dark";
  const quiet = `text-[0.95rem] font-semibold underline underline-offset-4 ${
    dark ? "text-white/85 decoration-white/40" : "text-ink-soft decoration-[color:var(--rule-strong)]"
  }`;

  if (mine) {
    return (
      <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span
          className={`pill pill-sm gap-2 ${
            dark ? "bg-white/15 text-white" : "bg-[color:var(--paper-sunk)] text-ink"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
          Your seat
        </span>
        {profile?.answeredAt ? (
          <Link href="/you" className={quiet}>
            Your profile
          </Link>
        ) : (
          <button type="button" onClick={() => openOnboarding()} className={quiet}>
            Finish your profile
          </button>
        )}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        saveProfile({ ...(profile ?? { prefs: DEFAULT_PREFS }), seat: { slug, name } });
        track("My seat", { from: "seat page" });
      }}
      className={`pill ${dark ? "pill-ghost" : "pill-outline"} pill-sm gap-2`}
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
        <circle cx="12" cy="10" r="2.3" />
      </svg>
      This is my seat
    </button>
  );
}
