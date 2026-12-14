"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { PartyOption } from "@/components/party-options";
import { openOnboarding, useProfile, VOTE_OFFERED, VOTE_WORDS } from "@/lib/profile";
import type { NationalScale, SeatCompare } from "@/lib/seat-compare";

/** Fired by the search on the photograph when the reader picks a seat. */
export const AREA_SEAT_EVENT = "ukph:area-seat";

const fmt = new Intl.NumberFormat("en-GB");
const pct = (value: number) => `${value.toFixed(1)}%`;

/**
 * The heart of the Your area page, design A2 (George, 12 Dec 2026).
 *
 * Before the reader has told us where they vote: the profile question on the
 * left, and all 650 seats from knife-edge to safest on the right. Once they
 * have (a seat in their profile, or one picked in the search above): their
 * seat on the left, and how it compares with the other 649 on the right.
 *
 * A seat picked in the search fills this in without being saved anywhere;
 * only the profile questions keep a seat, and only on this device.
 */
export default function AreaPanel({
  parties,
  scale,
}: {
  parties: PartyOption[];
  scale: NationalScale;
}) {
  const profile = useProfile();
  const [picked, setPicked] = useState<string | null>(null);
  const slug = picked ?? profile?.seat?.slug ?? null;
  const [data, setData] = useState<SeatCompare | null>(null);

  useEffect(() => {
    function onSeat(event: Event) {
      const detail = (event as CustomEvent<{ slug: string }>).detail;
      if (!detail?.slug) return;
      setPicked(detail.slug);
      document.getElementById("your-seat")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.addEventListener(AREA_SEAT_EVENT, onSeat);
    return () => window.removeEventListener(AREA_SEAT_EVENT, onSeat);
  }, []);

  useEffect(() => {
    if (!slug) return;
    let live = true;
    fetch(`/api/seat-compare?slug=${encodeURIComponent(slug)}`)
      .then((response) => response.json())
      .then((body) => {
        if (live && body?.compare) setData(body.compare as SeatCompare);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [slug]);

  const seat = slug && data?.slug === slug ? data : null;

  return (
    <section
      id="your-seat"
      aria-label={seat ? `Your seat: ${seat.name}` : "Your seat"}
      className="grid scroll-mt-28 gap-12 border-b border-rule-strong pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16"
    >
      {seat ? (
        <>
          <YourSeatSide seat={seat} />
          <CompareSide seat={seat} />
        </>
      ) : slug ? (
        /* The seat is known and on its way: hold the space rather than flash
           the sign-up box at someone who has already answered it. */
        <div className="min-h-[24rem] lg:col-span-2" aria-busy="true" />
      ) : (
        <>
          <SignUpSide parties={parties} hasProfile={Boolean(profile)} />
          <ScaleSide scale={scale} />
        </>
      )}
    </section>
  );
}

function YourSeatSide({ seat }: { seat: SeatCompare }) {
  const latest = seat.latest;
  return (
    <div className="min-w-0">
      <p className="kicker">Your seat</p>
      <h2 className="mt-3 text-balance font-display text-[2.6rem] font-bold leading-[1.02] tracking-[-0.02em] sm:text-[3.4rem]">
        {seat.name}
      </h2>
      <p className="mt-2 text-[1rem] text-ink-soft">{seat.nation}</p>

      {seat.mp ? (
        <div className="mt-6 flex items-center gap-4">
          {seat.mp.portrait ? <Face mp={seat.mp} /> : null}
          <div className="min-w-0">
            <p className="font-display text-[1.45rem] font-bold leading-tight">{seat.mp.name}</p>
            <p className="mt-0.5 text-[0.95rem] text-ink-soft">
              {seat.mp.party ? `${seat.mp.party} MP` : "MP"}
            </p>
          </div>
        </div>
      ) : null}

      {latest ? (
        <>
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-rule pt-5">
            {latest.majority != null ? (
              <Figure value={fmt.format(latest.majority)} label="majority" />
            ) : null}
            {latest.turnoutPct != null ? (
              <Figure value={pct(latest.turnoutPct)} label="turnout" />
            ) : null}
            {latest.second ? <Figure value={latest.second} label="second" /> : null}
          </dl>
          <p className="mt-2 text-[0.82rem] text-ink-faint">{`Figures ${latest.label}.`}</p>
        </>
      ) : null}

      <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href={`/constituencies/${seat.slug}`} className="pill pill-ink">
          Open your seat <span aria-hidden="true">→</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            document.querySelector<HTMLInputElement>(".page-hero input")?.focus({ preventScroll: true });
          }}
          className="link-underline text-[0.95rem] font-semibold"
        >
          Look up another seat
        </button>
      </p>
    </div>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="font-display text-[1.9rem] font-bold leading-none tabular">{value}</dd>
      <dd aria-hidden="true" className="mt-1.5 text-[0.88rem] text-ink-soft">
        {label}
      </dd>
    </div>
  );
}

function Face({ mp }: { mp: NonNullable<SeatCompare["mp"]> }) {
  const crop = mp.portrait?.crop;
  return (
    <span
      className="relative inline-block h-[76px] w-[76px] shrink-0 rounded-full"
      style={{ boxShadow: `0 0 0 3px var(--paper), 0 0 0 5px ${mp.colour ?? "var(--rule-strong)"}` }}
    >
      <span className="absolute inset-0 overflow-hidden rounded-full bg-paper-sunk">
        {mp.portrait ? (
          <Image
            src={mp.portrait.file}
            alt={`${mp.name}, portrait`}
            width={crop ? Math.round((76 * crop.w) / 100) : 76}
            height={crop ? Math.round((76 * crop.h) / 100) : 76}
            className={crop ? "absolute max-w-none" : "h-full w-full object-cover object-top"}
            style={
              crop
                ? { width: `${crop.w}%`, height: `${crop.h}%`, left: `${crop.x}%`, top: `${crop.y}%` }
                : undefined
            }
          />
        ) : null}
      </span>
    </span>
  );
}

function CompareSide({ seat }: { seat: SeatCompare }) {
  const c = seat.compare;
  if (!c) return <div />;
  const at = (c.saferThan / Math.max(c.total - 1, 1)) * 100;
  return (
    <div className="min-w-0">
      <p className="kicker">How it compares</p>
      <h2 className="mt-3 text-balance font-display text-[1.9rem] font-bold leading-[1.08] tracking-[-0.01em] sm:text-[2.1rem]">
        {seat.name} against the other {fmt.format(c.total - 1)}
      </h2>

      <div className="mt-5 border-t border-rule-strong pt-4">
        <p className="font-display text-[1.75rem] font-bold leading-tight">
          {c.saferThan === 0 ? (
            "Among the closest seats in the country"
          ) : (
            <>
              Safer than {fmt.format(c.saferThan)}
              <span className="ml-1.5 font-body text-[1rem] font-normal text-ink-soft">
                of {fmt.format(c.total)} seats
              </span>
            </>
          )}
        </p>
        <div className="relative mt-4 h-2 rounded-full bg-[linear-gradient(90deg,#efe3d4,var(--ink)_140%)]">
          <span
            aria-hidden="true"
            className="absolute top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper bg-oxblood"
            style={{ left: `${at}%` }}
          />
        </div>
        <p className="mt-2 flex justify-between text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
          <span>Knife-edge</span>
          <span>Safest</span>
        </p>
        {c.challenger ? (
          <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">
            {c.winner} would lose it on a swing of {c.swingToLose.toFixed(1)} points to{" "}
            {c.challenger}.
          </p>
        ) : null}
      </div>

      <table className="mt-6 w-full table-fixed border-collapse text-left">
        <thead>
          <tr className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
            <th className="w-[6.5rem] pb-1.5 font-bold sm:w-28">
              <span className="sr-only">Measure</span>
            </th>
            <th className="pb-1.5 font-bold">Here</th>
            <th className="pb-1.5 pl-4 font-bold">Across the UK</th>
          </tr>
        </thead>
        <tbody>
          {c.turnoutPct != null ? (
            <CompareRow label="Turnout" colour="var(--ink)" here={c.turnoutPct} uk={c.nationalTurnoutPct} />
          ) : null}
          {c.rows.map((row) => (
            <CompareRow key={row.party} label={row.party} colour={row.colour ?? "var(--ink-soft)"} here={row.here} uk={row.uk} />
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[0.82rem] text-ink-faint">At the 2024 general election.</p>

      {seat.like.length ? (
        <div className="mt-7">
          <p className="kicker">Seats like yours</p>
          <p className="mt-1 text-[0.92rem] text-ink-soft">
            {c.winner} ahead of {c.challenger} by a similar margin
            {seat.likeCount > seat.like.length
              ? `: ${seat.likeCount} seats, the closest ${seat.like.length} here`
              : ""}
          </p>
          <ul className="mt-2 border-t border-rule">
            {seat.like.map((other) => (
              <li key={other.slug} className="border-b border-rule">
                <Link
                  href={`/constituencies/${other.slug}`}
                  className="tap group flex items-baseline justify-between gap-4 py-2.5"
                >
                  <span className="font-display text-[1.15rem] transition-colors group-hover:text-oxblood">
                    {other.name}
                  </span>
                  <span className="shrink-0 text-[0.88rem] tabular text-ink-soft">
                    {fmt.format(other.majority)} majority
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function CompareRow({ label, colour, here, uk }: { label: string; colour: string; here: number; uk: number }) {
  const bar = (value: number, faint: boolean) => (
    <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-paper-sunk">
      <span
        className="block h-full rounded-full"
        style={{ width: `${Math.min(value, 100)}%`, background: colour, opacity: faint ? 0.35 : 1 }}
      />
    </span>
  );
  return (
    <tr className="border-t border-rule">
      <th scope="row" className="py-2.5 pr-3 text-[0.92rem] font-semibold">
        {label}
      </th>
      <td className="py-2.5">
        <span className="flex items-center gap-2.5">
          {bar(here, false)}
          <span className="w-12 text-right font-display text-[1.1rem] font-bold tabular">{pct(here)}</span>
        </span>
      </td>
      <td className="py-2.5 pl-4">
        <span className="flex items-center gap-2.5">
          {bar(uk, true)}
          <span className="w-11 text-right text-[0.88rem] font-semibold tabular text-ink-soft">{pct(uk)}</span>
        </span>
      </td>
    </tr>
  );
}

/**
 * The front page's question, made small. An inset navy sheet is otherwise a
 * front-page device; this one is George's call (12 Dec 2026).
 */
function SignUpSide({ parties, hasProfile }: { parties: PartyOption[]; hasProfile: boolean }) {
  return (
    <div className="sheet min-w-0 bg-ink px-5 py-7 text-white sm:px-8 sm:py-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(120% 140% at 100% 0%, rgba(255,255,255,0.09) 0%, rgba(15,31,56,0) 55%)",
        }}
      />
      <p className="kicker kicker-light">{hasProfile ? "Your profile" : "Make it yours"}</p>
      <h2 className="mt-3 text-balance font-display text-[1.75rem] leading-[1.08] tracking-[-0.015em] sm:text-[2rem]">
        {hasProfile ? "Where do you vote?" : "If there were an election tomorrow, who would you vote for?"}
      </h2>
      <p className="mt-3 text-[0.98rem] leading-relaxed text-white/85">
        {hasProfile
          ? "Add your seat to your profile and this page opens on it every time: your MP, and how your seat compares."
          : "Three quick questions and this page works around you: your seat, your MP, and your party set against the others on what you care about."}
      </p>

      {hasProfile ? (
        <p className="mt-5">
          <button type="button" onClick={() => openOnboarding()} className="pill pill-light">
            Add your seat
          </button>
        </p>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {parties.map((party) => (
              <button
                key={party.slug}
                type="button"
                onClick={() => openOnboarding({ vote: party.slug })}
                className="tap flex items-center gap-2 rounded-[1.25rem] bg-white/[0.07] px-2.5 py-2.5 text-left shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] transition-colors hover:bg-white/[0.14]"
              >
                {party.portrait}
                <span className="w-full min-w-0">
                  <span className="block truncate font-display text-[1rem] font-bold leading-tight">
                    {party.shortName}
                  </span>
                  <span className="block truncate text-[0.74rem] text-white/70">{party.leader}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {VOTE_OFFERED.map((key) => (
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
        </>
      )}

      <p className="mt-5 flex items-center gap-2 text-[0.82rem] text-white/70">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
        </svg>
        Your answers stay on this device unless you make an account to keep them.
      </p>
    </div>
  );
}

/**
 * All 650 seats on one scale. Across the page on a wide screen; on a phone
 * it runs down the screen, one seat to a row, so nothing is squeezed.
 */
function ScaleSide({ scale }: { scale: NationalScale }) {
  const { turnout } = scale;
  return (
    <div className="min-w-0">
      <p className="kicker">650 seats</p>
      <h2 className="mt-3 font-display text-[1.9rem] font-bold leading-[1.08] tracking-[-0.01em] sm:text-[2.1rem]">
        From knife-edge to safest
      </h2>

      {/* Phone: a track down the left, one stop to a row. */}
      <ol className="relative mt-6 border-t border-rule-strong pt-5 sm:hidden">
        <span
          aria-hidden="true"
          className="absolute bottom-6 left-[8px] top-9 w-1 rounded-full bg-[linear-gradient(180deg,#efe3d4,var(--ink)_140%)]"
        />
        {scale.stops.map((stop, i) => (
          <li key={stop.slug} className="relative pb-5 pl-9 last:pb-0">
            <span
              aria-hidden="true"
              className={`absolute left-0 top-1 h-5 w-5 rounded-full border-[3px] border-paper ${i === 0 ? "bg-oxblood" : "bg-ink"}`}
            />
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-faint">{stop.label}</p>
            <Link href={`/constituencies/${stop.slug}`} className="tap mt-0.5 flex items-baseline justify-between gap-3">
              <span className="font-display text-[1.3rem] font-bold leading-tight">{stop.name}</span>
              <span className="shrink-0 text-[0.9rem] tabular text-ink-soft">
                {fmt.format(stop.majority)} {stop.majority === 1 ? "vote" : "votes"}
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {/* Wider: the same scale across the column. */}
      <div className="mt-6 hidden border-t border-rule-strong pt-6 sm:block">
        <div className="relative mx-2 h-2 rounded-full bg-[linear-gradient(90deg,#efe3d4,var(--ink)_140%)]">
          {scale.stops.map((stop, i) => (
            <span
              key={stop.slug}
              aria-hidden="true"
              className={`absolute top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper ${i === 0 ? "bg-oxblood" : "bg-ink"}`}
              style={{ left: `${i * 50}%` }}
            />
          ))}
        </div>
        <ol className="mt-4 grid grid-cols-3 gap-4">
          {scale.stops.map((stop, i) => (
            <li key={stop.slug} className={i === 1 ? "text-center" : i === 2 ? "text-right" : ""}>
              <Link href={`/constituencies/${stop.slug}`} className="tap group block">
                <span className="block font-display text-[1.2rem] font-bold leading-tight transition-colors group-hover:text-oxblood">
                  {stop.name}
                </span>
                <span className="block text-[0.88rem] tabular text-ink-soft">
                  {fmt.format(stop.majority)} {stop.majority === 1 ? "vote" : "votes"}
                </span>
                <span className="mt-1 block text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
                  {stop.label}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-5 text-[0.95rem] leading-relaxed text-ink-soft">
        Majorities at the 2024 general election, as a share of the vote, leaving out the
        Speaker&rsquo;s seat. Put in your postcode above to see where yours sits.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-rule pt-4">
        <p className="col-span-2 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
          Turnout, lowest and highest
        </p>
        {[turnout.low, turnout.high].map((end) => (
          <Link key={end.slug} href={`/constituencies/${end.slug}`} className="tap group block min-w-0">
            <span className="block font-display text-[1.6rem] font-bold leading-none tabular">{pct(end.pct)}</span>
            <span className="mt-1 block text-[0.88rem] text-ink-soft transition-colors group-hover:text-oxblood">
              {end.name}
            </span>
          </Link>
        ))}
        <p className="col-span-2 text-[0.88rem] text-ink-soft">Across the UK, {pct(turnout.uk)} voted.</p>
      </div>
    </div>
  );
}
