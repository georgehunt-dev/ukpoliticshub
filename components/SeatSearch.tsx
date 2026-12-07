"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { PlaceHit } from "@/app/api/place/route";

/**
 * One box for three kinds of answer: a postcode, a place, or a constituency.
 *
 * The rule that shapes it is that British place names repeat, eight
 * Whitchurches, nine Hooks, ten Overtons. So the box never redirects on a
 * guess. A postcode has exactly one answer and goes straight through; a name
 * matching several seats lists them and asks. Getting this wrong would quietly
 * send a reader in Shropshire to a page about Hampshire.
 *
 * "Use my location" follows the same rule. The browser asks the reader's
 * permission, sends the position straight to postcodes.io for the nearest
 * postcode, and the box then offers that postcode's seat rather than going
 * there: the nearest postcode can sit across a boundary from the reader.
 *
 * Postcodes and positions go from the browser to postcodes.io and never to
 * this site's server; only the constituency's name comes back to us, to find
 * its page. So a half-typed postcode is never sent off as a place search
 * either. /privacy says so, and it has to stay true.
 */

/** Deliberately loose: real validation is postcodes.io saying yes or no. */
const LOOKS_LIKE_POSTCODE = /^[a-z]{1,2}\d[a-z\d]?\s*\d[a-z]{2}$/i;
/** Enough of a postcode to be worth saying "keep going" rather than "no match". */
const PARTIAL_POSTCODE = /^[a-z]{1,2}\d/i;

/** What the typed text is, worked out during render rather than in an effect. */
type Mode = "idle" | "postcode" | "partial" | "search";

function modeFor(query: string): Mode {
  const trimmed = query.trim();
  if (trimmed.length < 2) return "idle";
  if (LOOKS_LIKE_POSTCODE.test(trimmed)) return "postcode";
  // No town or seat name starts with a letter or two and then a digit.
  if (PARTIAL_POSTCODE.test(trimmed)) return "partial";
  return "search";
}

/** A postcode is at most seven letters and numbers, leaving out the space. */
const tooLongForPostcode = (query: string) => query.replace(/\s+/g, "").length > 7;

type Async =
  | { kind: "none" }
  | { kind: "busy" }
  | { kind: "hits"; hits: PlaceHit[]; query: string }
  | { kind: "empty"; query: string }
  | { kind: "error"; message: string };

type Located =
  | { kind: "none" }
  | { kind: "busy" }
  | { kind: "found"; postcode: string; seat: string; slug: string }
  | { kind: "error"; message: string };

/** The constituency page for a seat name postcodes.io gave us, if we have it. */
async function seatPage(seat: string): Promise<{ name: string; slug: string } | null> {
  const lookup = await fetch(`/api/place?q=${encodeURIComponent(seat)}`);
  const hits = ((await lookup.json())?.hits ?? []) as PlaceHit[];
  const match = hits.find((hit) => hit.kind === "seat");
  return match ? { name: match.name, slug: match.slug } : null;
}

export default function SeatSearch({
  autoFocus = false,
  placeholder = "Postcode, town, or constituency",
  onPhoto = false,
  locate = false,
  onPick,
}: {
  autoFocus?: boolean;
  placeholder?: string;
  /** Set over a photograph: no outline, white notes, answers on parchment. */
  onPhoto?: boolean;
  /** Offers "Use my location" under the box. */
  locate?: boolean;
  /**
   * Hands the chosen seat back instead of opening its page: the profile
   * questions use the same box to ask where the reader votes.
   */
  onPick?: (seat: { slug: string; name: string }) => void;
}) {
  const [query, setQuery] = useState("");
  const [async_, setAsync] = useState<Async>({ kind: "none" });
  const [located, setLocated] = useState<Located>({ kind: "none" });
  const router = useRouter();
  const inputId = useId();
  /** Guards against a slow response overwriting a newer one. */
  const seq = useRef(0);

  const mode = modeFor(query);

  /** Where an answer goes: back to the caller, or to the seat's own page. */
  async function go(slug: string, name?: string) {
    if (!onPick) {
      router.push(`/constituencies/${slug}`);
      return;
    }
    if (name) {
      onPick({ slug, name });
      return;
    }
    // A place hit carries the seat's slug but the place's name.
    try {
      const body = await (await fetch(`/api/seat?slug=${encodeURIComponent(slug)}`)).json();
      onPick({ slug, name: body?.seat?.name ?? slug });
    } catch {
      onPick({ slug, name: slug });
    }
  }

  useEffect(() => {
    if (modeFor(query) !== "search") return;

    const trimmed = query.trim();
    const ticket = ++seq.current;
    const timer = setTimeout(async () => {
      setAsync({ kind: "busy" });
      try {
        const response = await fetch(`/api/place?q=${encodeURIComponent(trimmed)}`);
        const body = await response.json();
        if (ticket !== seq.current) return;
        const hits = (body.hits ?? []) as PlaceHit[];
        setAsync(
          hits.length ? { kind: "hits", hits, query: trimmed } : { kind: "empty", query: trimmed }
        );
      } catch {
        if (ticket === seq.current) {
          setAsync({ kind: "error", message: "Search is unavailable just now." });
        }
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (LOOKS_LIKE_POSTCODE.test(trimmed)) {
      seq.current += 1;
      setAsync({ kind: "busy" });
      try {
        const postcode = trimmed.replace(/\s+/g, "");
        const response = await fetch(
          `https://api.postcodes.io/postcodes/${encodeURIComponent(postcode)}`
        );
        if (!response.ok) {
          setAsync({ kind: "empty", query: trimmed });
          return;
        }
        const body = await response.json();
        const seat: string | undefined = body?.result?.parliamentary_constituency_2024;
        if (!seat) {
          setAsync({ kind: "empty", query: trimmed });
          return;
        }
        const match = await seatPage(seat);
        if (match) {
          void go(match.slug, match.name);
          return;
        }
        setAsync({ kind: "empty", query: trimmed });
      } catch {
        setAsync({ kind: "error", message: "Postcode lookup is unavailable just now." });
      }
      return;
    }

    // A single unambiguous match on Enter is a redirect; anything else is a list.
    if (async_.kind === "hits" && async_.hits.length === 1) {
      const [hit] = async_.hits;
      void go(hit.slug, hit.kind === "seat" ? hit.name : undefined);
    }
  }

  function findMe() {
    if (!("geolocation" in navigator)) {
      setLocated({ kind: "error", message: "This browser cannot share its location. Type your postcode instead." });
      return;
    }
    // Whatever was typed is replaced by the answer, so the two never show at once.
    seq.current += 1;
    setQuery("");
    setAsync({ kind: "none" });
    setLocated({ kind: "busy" });

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await fetch(
            `https://api.postcodes.io/postcodes?lon=${coords.longitude}&lat=${coords.latitude}&radius=2000&limit=1`
          );
          const nearest = response.ok ? (await response.json())?.result?.[0] : null;
          const seat: string | undefined = nearest?.parliamentary_constituency_2024;
          if (!nearest?.postcode || !seat) {
            setLocated({
              kind: "error",
              message: "There is no UK postcode within 2 km of you. Type your postcode instead.",
            });
            return;
          }
          const match = await seatPage(seat);
          setLocated(
            match
              ? { kind: "found", postcode: nearest.postcode, seat: match.name, slug: match.slug }
              : { kind: "error", message: "That seat could not be found just now. Type your postcode instead." }
          );
        } catch {
          setLocated({ kind: "error", message: "Postcode lookup is unavailable just now." });
        }
      },
      (error) => {
        setLocated({
          kind: "error",
          message:
            error.code === error.PERMISSION_DENIED
              ? "Location is turned off for this site. Type your postcode instead."
              : "Your location could not be found just now. Type your postcode instead.",
        });
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 600_000 }
    );
  }

  const showAsync = mode === "search" || mode === "postcode";
  /* Notes under the box: white over a photograph, ink on the page. */
  const note = `mt-2.5 text-[0.85rem] ${onPhoto ? "pl-4 text-white/85" : "text-ink-faint"}`;
  const problem = `mt-2.5 text-[0.85rem] ${onPhoto ? "pl-4 font-semibold text-white" : "text-[color:var(--oxblood)]"}`;

  return (
    <div>
      <form
        onSubmit={submit}
        className={`flex items-center gap-2 rounded-full bg-[color:var(--paper-raised)] p-1.5 ${
          onPhoto
            ? "shadow-[0_14px_36px_-14px_rgba(0,0,0,0.7)]"
            : "shadow-[inset_0_0_0_1.5px_var(--ink)]"
        }`}
      >
        <label htmlFor={inputId} className="sr-only">
          Postcode, town, or constituency
        </label>
        <input
          id={inputId}
          value={query}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            setLocated({ kind: "none" });
            // An answer from an earlier search no longer applies once the text
            // stops being a search, so a postcode is offered "press Find".
            if (modeFor(value) !== "search") {
              seq.current += 1;
              setAsync({ kind: "none" });
            }
          }}
          placeholder={placeholder}
          autoFocus={autoFocus}
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-full bg-transparent px-4 py-2.5 text-[1.05rem] text-ink outline-none placeholder:text-ink-faint"
        />
        <button
          type="submit"
          className="pill pill-ink pill-sm shrink-0"
        >
          Find
        </button>
      </form>

      <div aria-live="polite">
        {mode === "partial" ? (
          <p className={note}>
            {tooLongForPostcode(query)
              ? "That is longer than a postcode: check it and try again."
              : "Keep typing the full postcode."}
          </p>
        ) : null}

        {mode === "postcode" && async_.kind === "none" ? (
          <p className={note}>Looks like a postcode: press Find.</p>
        ) : null}

        {showAsync && async_.kind === "busy" ? <p className={note}>Looking…</p> : null}

        {showAsync && async_.kind === "error" ? <p className={problem}>{async_.message}</p> : null}

        {showAsync && async_.kind === "empty" ? (
          <p className={onPhoto ? note : "mt-2.5 text-[0.85rem] text-ink-soft"}>
            Nothing matched <b>{async_.query}</b>. Try a postcode, a nearby town, or the
            constituency name.
          </p>
        ) : null}

        {located.kind === "error" ? <p className={problem}>{located.message}</p> : null}

        {mode === "search" && async_.kind === "hits" ? (
          <Hits hits={async_.hits} onPhoto={onPhoto} onGo={onPick ? go : undefined} />
        ) : null}

        {located.kind === "found" ? (
          <div className={answers(onPhoto)}>
            <p className="py-2.5 text-[0.85rem] text-ink-soft">
              Your nearest postcode is <b className="text-ink">{located.postcode}</b>, in
            </p>
            {onPick ? (
              <button
                type="button"
                onClick={() => onPick({ slug: located.slug, name: located.seat })}
                className="tap flex w-full items-baseline justify-between gap-4 border-y border-rule px-1 py-3 text-left hover:bg-[color:var(--paper-sunk)]"
              >
                <span className="font-display text-[1.3rem] leading-tight">{located.seat}</span>
                <span className="shrink-0 text-[0.85rem] font-semibold text-ink-soft">
                  That&rsquo;s mine <span aria-hidden="true">→</span>
                </span>
              </button>
            ) : (
              <Link
                href={`/constituencies/${located.slug}`}
                className="tap flex items-baseline justify-between gap-4 border-y border-rule px-1 py-3 hover:bg-[color:var(--paper-sunk)]"
              >
                <span className="font-display text-[1.3rem] leading-tight">{located.seat}</span>
                <span className="shrink-0 text-[0.85rem] font-semibold text-ink-soft">
                  Open <span aria-hidden="true">→</span>
                </span>
              </Link>
            )}
            <p className="py-2.5 text-[0.8rem] leading-snug text-ink-faint">
              Close to a boundary? Type your own postcode to be sure.
            </p>
          </div>
        ) : null}
      </div>

      {locate ? (
        <button
          type="button"
          onClick={findMe}
          disabled={located.kind === "busy"}
          className={`pill pill-sm mt-3 gap-2 disabled:opacity-70 ${onPhoto ? "pill-ghost" : "pill-outline"}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
            <circle cx="12" cy="10" r="2.4" />
          </svg>
          {located.kind === "busy" ? "Finding you…" : "Use my location"}
        </button>
      ) : null}
    </div>
  );
}

/** Where answers sit: on a parchment panel over a photograph, under a rule on the page. */
function answers(onPhoto: boolean) {
  return onPhoto
    ? "mt-3 rounded-[1.5rem] bg-[color:var(--paper-raised)] px-4 text-ink shadow-[0_14px_36px_-14px_rgba(0,0,0,0.7)]"
    : "mt-3 border-t border-rule";
}

function Hits({
  hits,
  onPhoto,
  onGo,
}: {
  hits: PlaceHit[];
  onPhoto: boolean;
  /** Set when the box is picking a seat rather than opening one. */
  onGo?: (slug: string, name?: string) => void;
}) {
  const shared = hits.filter((hit) => hit.shared);
  const sharedName = shared.length > 1 ? shared[0].name : null;

  return (
    <div className={answers(onPhoto)}>
      {sharedName ? (
        <p className="py-2.5 text-[0.84rem] text-ink-soft">
          There is more than one <b>{sharedName}</b>. Which did you mean?
        </p>
      ) : null}

      {/* On the page every row is ruled off below; on the parchment panel only
          the rows between, so the panel's rounded foot stays clean. */}
      <ul
        className={
          onPhoto
            ? `divide-y divide-[color:var(--rule)] ${sharedName ? "border-t border-rule" : ""}`
            : undefined
        }
      >
        {hits.map((hit) => (
          <li key={`${hit.kind}-${hit.name}-${hit.slug}`}>
            {onGo ? (
              <button
                type="button"
                onClick={() => onGo(hit.slug, hit.kind === "seat" ? hit.name : undefined)}
                className={`flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-1 py-2.5 text-left hover:bg-[color:var(--paper-sunk)] ${
                  onPhoto ? "" : "border-b border-rule"
                }`}
              >
                <HitLabel hit={hit} />
              </button>
            ) : (
              <Link
                href={`/constituencies/${hit.slug}`}
                className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-1 py-2.5 hover:bg-[color:var(--paper-sunk)] ${
                  onPhoto ? "" : "border-b border-rule"
                }`}
              >
                <HitLabel hit={hit} />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function HitLabel({ hit }: { hit: PlaceHit }) {
  return (
    <>
      <span className="font-display text-[1.05rem] leading-tight">{hit.name}</span>
      <span className="text-[0.75rem] text-ink-faint">
        {hit.kind === "seat" ? "Constituency" : [hit.type, hit.district].filter(Boolean).join(" · ")}
      </span>
    </>
  );
}
