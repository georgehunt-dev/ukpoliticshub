"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Reveal from "@/components/Reveal";
import SeatSearch from "@/components/SeatSearch";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import { openOnboarding, useProfile, type SeatSummary } from "@/lib/profile";

const NATION_PHOTO: Record<string, PhotoSlug> = {
  England: "england",
  Scotland: "scotland",
  Wales: "wales",
  "Northern Ireland": "northern-ireland",
};

/** The seat summary for a slug, fetched once the profile names one. */
export function useSeatSummary(slug: string | undefined): SeatSummary | null {
  const [state, setState] = useState<{ slug: string; seat: SeatSummary } | null>(null);
  useEffect(() => {
    if (!slug) return;
    let live = true;
    fetch(`/api/seat?slug=${encodeURIComponent(slug)}`)
      .then((response) => response.json())
      .then((body) => {
        if (live && body?.seat) setState({ slug, seat: body.seat as SeatSummary });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [slug]);
  return state && state.slug === slug ? state.seat : null;
}

/**
 * The front page's turn to the reader's own seat, in the column beside the
 * news.
 *
 * A reader who has told us where they vote sees their seat: the MP, the party
 * and how safely it is held. Anyone else gets the search box on a photograph,
 * the same opening as the Your area page.
 */
export default function YourSeat() {
  const profile = useProfile();
  const pinned = profile?.seat && profile.prefs.pinSeat ? profile.seat : undefined;
  const seat = useSeatSummary(pinned?.slug);
  const photo = getPhoto(NATION_PHOTO[seat?.nation ?? "England"] ?? "england");

  return (
    <section aria-labelledby="your-seat-title" className="sheet bg-ink text-white">
      {photo ? (
        <>
          <Image
            src={photo.file}
            alt=""
            fill
            sizes="(min-width: 1024px) 26rem, 100vw"
            className="-z-10 object-cover"
            style={{ objectPosition: photo.position }}
          />
          <div
            className="absolute inset-0 -z-10"
            style={{
              background:
                "linear-gradient(to bottom, rgba(8,16,32,0.35) 0%, rgba(8,16,32,0.55) 40%, rgba(8,16,32,0.92) 100%)",
            }}
          />
        </>
      ) : null}

      <Reveal className="reveal-kids px-6 pb-7 pt-24 sm:px-8 lg:px-7">
        {pinned ? (
          <>
            <p className="kicker kicker-light">Your seat</p>
            <h2
              id="your-seat-title"
              className="mt-2 text-balance font-display text-[2rem] leading-[1.05] tracking-[-0.015em]"
            >
              {seat?.name ?? pinned.name}
            </h2>
            {seat?.mp ? (
              <p className="mt-3 flex items-center gap-2.5 text-[1.02rem] text-white/90">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_0_1.5px_rgba(255,255,255,0.6)]"
                  style={{ background: seat.mp.colour ?? "#9aa3b2" }}
                />
                <span>
                  <b className="font-semibold text-white">{seat.mp.name}</b>
                  {seat.mp.party ? `, ${seat.mp.party}` : ""}
                </span>
              </p>
            ) : null}
            {seat && seat.majorityPct != null ? (
              <p className="mt-4 flex items-baseline gap-2 border-t border-white/20 pt-4">
                <span className="font-display text-[2.4rem] font-bold leading-none tabular">
                  {seat.majorityPct.toFixed(1)}
                </span>
                <span className="text-[0.9rem] leading-snug text-white/80">
                  point majority: <b className="text-white">{seat.safety.toLowerCase()}</b>
                </span>
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href={`/constituencies/${pinned.slug}`} className="pill pill-light pill-sm">
                Open your seat <span aria-hidden="true">→</span>
              </Link>
              <Link href="/you" className="pill pill-ghost pill-sm">
                Your profile
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="kicker kicker-light">Your area</p>
            <h2
              id="your-seat-title"
              className="mt-2 font-display text-[2rem] leading-[1.05] tracking-[-0.015em]"
            >
              Who represents you?
            </h2>
            <p className="mt-2.5 text-[0.98rem] leading-relaxed text-white/85">
              Your MP, how they won and how safely, for all 650 seats.
            </p>
            <div className="mt-5">
              <SeatSearch onPhoto locate placeholder="Postcode or town" />
            </div>
            <p className="mt-4 text-[0.85rem] text-white/75">
              <Link href="/constituencies/all" className="font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white">
                Browse all 650
              </Link>
              {" · "}
              <button
                type="button"
                onClick={() => openOnboarding()}
                className="font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
              >
                Keep your seat here
              </button>
            </p>
          </>
        )}
      </Reveal>
    </section>
  );
}
