"use client";

import Link from "next/link";
import Reveal from "@/components/Reveal";
import type { AreaOption, PartyOption } from "@/components/party-options";
import { isParty, openOnboarding, useProfile, VOTE_WORDS } from "@/lib/profile";

/**
 * The front page's invitation to set up a profile, asked as the first question
 * itself: tap a party and the questions open on the second one.
 *
 * Once answered it becomes a short summary with the way to the profile, so a
 * returning reader is not asked again.
 */
export default function ProfilePromoPanel({
  parties,
  areas,
}: {
  parties: PartyOption[];
  areas: AreaOption[];
}) {
  const profile = useProfile();

  if (profile?.answeredAt) {
    const party = isParty(profile.vote) ? parties.find((p) => p.slug === profile.vote) : undefined;
    const vote = party?.shortName ?? (profile.vote ? VOTE_WORDS[profile.vote as keyof typeof VOTE_WORDS] : null);
    const issues = (profile.issues ?? []).map((id) => areas.find((a) => a.id === id)?.name).filter(Boolean);
    return (
      <section aria-labelledby="profile-promo" className="frame py-10 lg:py-14">
        <Reveal className="reveal-kids sheet flex flex-wrap items-center gap-x-10 gap-y-5 bg-[color:var(--paper-sunk)]/75 px-6 py-7 sm:px-9 lg:px-10">
          <div className="flex items-center gap-4">
            {party?.portrait}
            <div>
              <p className="kicker">Your politics</p>
              <h2 id="profile-promo" className="mt-1 font-display text-[1.6rem] leading-tight">
                {vote ? `Tomorrow: ${vote}` : "Your profile"}
              </h2>
            </div>
          </div>
          <dl className="flex flex-1 flex-wrap gap-x-10 gap-y-3 text-[0.95rem]">
            {profile.seat ? (
              <div>
                <dt className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-faint">Your seat</dt>
                <dd className="font-display text-[1.15rem]">{profile.seat.name}</dd>
              </div>
            ) : null}
            {issues.length ? (
              <div>
                <dt className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-faint">What matters</dt>
                <dd className="font-display text-[1.15rem]">{issues.join(", ")}</dd>
              </div>
            ) : null}
          </dl>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/you" className="pill pill-ink pill-sm">
              Your profile <span aria-hidden="true">→</span>
            </Link>
            <button type="button" onClick={() => openOnboarding()} className="pill pill-outline pill-sm">
              Change answers
            </button>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section aria-labelledby="profile-promo" className="frame py-10 lg:py-14">
      <div className="sheet bg-ink text-white">
        {/* A faint Union Flag saltire behind the question, drawn rather than
            photographed so it never competes with the faces. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 -z-10 h-full w-full opacity-[0.07]"
        >
          <path d="M0 0L600 300M600 0L0 300" stroke="#fff" strokeWidth="60" />
          <path d="M300 0V300M0 150H600" stroke="#fff" strokeWidth="90" />
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(120% 140% at 100% 0%, rgba(255,255,255,0.09) 0%, rgba(15,31,56,0) 55%)",
          }}
        />

        <Reveal className="reveal-kids grid gap-8 px-6 py-10 sm:px-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14 lg:px-12 lg:py-12">
          <div>
            <p className="kicker kicker-light">Make it yours</p>
            <h2
              id="profile-promo"
              className="mt-3 text-balance font-display text-[2.1rem] leading-[1.06] tracking-[-0.02em] sm:text-[2.5rem]"
            >
              If there were an election tomorrow, who would you vote for?
            </h2>
            <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed text-white/85">
              Four quick questions and the site works around you: your MP and how safe your
              seat is, and your party set against the others on what you care about.
            </p>
            <p className="mt-4 flex items-center gap-2 text-[0.85rem] text-white/70">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
                <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
              </svg>
              Your answers stay on this device. We never see them.
            </p>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {parties.map((party) => (
                <button
                  key={party.slug}
                  type="button"
                  onClick={() => openOnboarding({ vote: party.slug })}
                  className="tap flex flex-col items-start gap-2 rounded-[1.25rem] bg-white/[0.07] px-3 py-3 text-left sm:flex-row sm:items-center sm:gap-3 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] transition-colors hover:bg-white/[0.14]"
                >
                  {party.portrait}
                  <span className="w-full min-w-0">
                    <span className="block truncate font-display text-[1.15rem] font-bold leading-tight">
                      {party.shortName}
                    </span>
                    <span className="block truncate text-[0.78rem] text-white/70">{party.leader}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {(["other", "unsure", "wont-vote"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => openOnboarding({ vote: key })}
                  className="tap min-h-10 rounded-full px-4 text-[0.9rem] font-semibold text-white/90 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3)] transition-colors hover:bg-white/[0.12]"
                >
                  {VOTE_WORDS[key]}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
