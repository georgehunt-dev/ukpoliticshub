"use client";

import { LogoMark } from "@/components/Logo";
import { openOnboarding, useProfile } from "@/lib/profile";

/**
 * "Live here? Create your free profile": the invitation to a profile at
 * the foot of a local page, where the morning email box used to be (George,
 * 12 Dec 2026: drop the morning email, get people a profile). A reader who
 * already has one sees nothing.
 */
export default function ProfileCallout({ place, className = "" }: { place: string; className?: string }) {
  const profile = useProfile();
  if (profile) return null;

  return (
    <section className={`border-t border-rule-strong pt-6 ${className}`}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
        <LogoMark size={56} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="kicker">Live here?</p>
          <h2 className="mt-1.5 font-display text-[1.7rem] leading-[1.08] tracking-[-0.01em] sm:text-[2rem]">
            Create your free profile
          </h2>
          <p className="mt-2 text-[1rem] leading-relaxed text-ink-soft">
            Your seat. Your MP. Your profile. Follow {place} and see where every party stands on
            the issues you pick, in three questions.
          </p>
        </div>
        <button type="button" onClick={() => openOnboarding()} className="pill pill-ink shrink-0">
          Make my profile
        </button>
      </div>
    </section>
  );
}
