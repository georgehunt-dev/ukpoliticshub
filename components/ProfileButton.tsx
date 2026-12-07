"use client";

import Link from "next/link";
import { openOnboarding, useProfile } from "@/lib/profile";

/**
 * The reader's way to their profile, in the header on a wide screen (the
 * phone menu carries it as a row). Before the questions are answered it asks
 * them; afterwards it is a link to /you.
 */
export default function ProfileButton({ colourFor }: { colourFor: Record<string, string> }) {
  const profile = useProfile();
  const ring = profile?.vote ? colourFor[profile.vote] : undefined;
  const className =
    "tap hidden h-11 items-center gap-2 rounded-full bg-white/[0.14] pl-1.5 pr-1.5 font-body xl:pr-4 text-[0.95rem] font-bold text-white transition-colors hover:bg-white/[0.22] lg:inline-flex";

  const face = (
    <span
      aria-hidden="true"
      className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.16]"
      style={ring ? { boxShadow: `inset 0 0 0 2px ${ring}` } : undefined}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8.5" r="3.6" />
        <path d="M4.8 19.5c1.3-3.3 4-5 7.2-5s5.9 1.7 7.2 5" />
      </svg>
    </span>
  );

  if (profile?.answeredAt) {
    return (
      <Link href="/you" className={className}>
        {face}
        <span className="sr-only xl:not-sr-only">You</span>
      </Link>
    );
  }

  return (
    <button type="button" onClick={() => openOnboarding()} className={className}>
      {face}
      <span className="sr-only xl:not-sr-only">Make it yours</span>
    </button>
  );
}
