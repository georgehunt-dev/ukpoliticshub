import Image from "next/image";
import Link from "next/link";
import Portrait from "@/components/Portrait";
import { onDark } from "@/lib/colour";
import { credit, getPhoto } from "@/lib/photos";
import type { Party } from "@/lib/types";

/**
 * The top of a party page: the Palace of Westminster full bleed, the leader's
 * face with the party crest, the party's name large in Times, and the numbers
 * a reader wants immediately.
 *
 * Every party gets the same photograph on purpose. A different picture per
 * party would be an editorial choice about each of them; one building they
 * all sit in is not.
 *
 * It is the page's first element, so the header floats over the photograph.
 */
export default function PartyHeader({
  party,
  polling,
}: {
  party: Party;
  polling?: number;
}) {
  const photo = getPhoto("westminster");
  const accent = onDark(party.colour);

  const facts = [
    { label: "Leader", value: party.leader.name },
    { label: "MPs", value: String(party.mps).replace(/ at the.*$/, "") },
    { label: "Founded", value: party.founded.replace(/\s*\(.*\)/, "") },
    { label: "Members", value: party.membership ?? "Not published" },
  ];

  return (
    <header className="page-hero relative isolate overflow-hidden bg-ink text-white">
      {photo ? (
        <>
          <Image
            src={photo.file}
            alt="The Palace of Westminster at dusk, seen across the Thames"
            fill
            priority
            sizes="100vw"
            className="settle object-cover"
            style={{ objectPosition: "70% 45%" }}
          />
          <div className="hero-scrim absolute inset-0" />
        </>
      ) : null}
      {/* The party's own colour, as a rule along the top edge of the foot. */}
      <div className="shell relative pb-10 pt-28 sm:pt-44 lg:pb-12 lg:pt-56">
        <Link
          href="/parties"
          className="rise inline-flex min-h-11 items-center text-[0.9rem] font-semibold text-white/80 transition-colors hover:text-white"
          style={{ animationDelay: "0.1s" }}
        >
          ← All parties
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-8">
            <Portrait
              slug={party.leader.slug}
              name={party.leader.name}
              size="xl"
              party={party.slug}
              accent={party.colour}
              className="rise"
            />
            <div className="min-w-0">
              <p className="rise kicker kicker-light" style={{ animationDelay: "0.15s" }}>
                {party.ideology[0]}
              </p>
              <h1
                className="rise mt-3 text-balance font-display text-[2.7rem] leading-[0.98] tracking-[-0.025em] sm:text-6xl lg:text-[5.25rem]"
                style={{ animationDelay: "0.25s" }}
              >
                {party.name}
              </h1>
              <p className="rise mt-3 text-[1.1rem] text-white/90 sm:text-[1.25rem]" style={{ animationDelay: "0.35s" }}>
                Led by <strong className="font-semibold text-white">{party.leader.name}</strong>
                {party.leader.seat ? <span className="text-white/75">, {party.leader.seat}</span> : null}
              </p>
            </div>
          </div>

          {polling != null ? (
            <div className="rise lg:text-right" style={{ animationDelay: "0.4s" }}>
              <p className="kicker kicker-light">Polling average</p>
              <p className="mt-2 font-display text-[4rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[5rem]">
                {polling.toFixed(1)}
                <span className="text-[2rem] text-white/75">%</span>
              </p>
              <span
                aria-hidden="true"
                className="mt-3 block h-1.5 w-28 rounded-full lg:ml-auto"
                style={{ backgroundColor: accent }}
              />
            </div>
          ) : null}
        </div>

        <p className="rise mt-8 max-w-4xl text-[1.05rem] leading-relaxed text-white/90 sm:text-[1.2rem]" style={{ animationDelay: "0.45s" }}>
          {party.summary}
        </p>

        <div className="rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: "0.5s" }}>
          <Link href="/compare" className="pill pill-light">
            Compare with the others
          </Link>
          <Link href="#policies" className="pill pill-ghost">
            Where they stand
          </Link>
        </div>

        <dl className="rise mt-9 grid grid-cols-2 gap-x-6 border-t border-white/25 lg:grid-cols-4" style={{ animationDelay: "0.55s" }}>
          {facts.map((fact) => (
            <div key={fact.label} className="border-b border-white/15 py-4 pr-4 lg:border-b-0">
              <dt className="kicker kicker-light text-[0.72rem]">{fact.label}</dt>
              <dd className="mt-1.5 font-display text-[1.2rem] font-bold leading-snug sm:text-[1.35rem]">{fact.value}</dd>
            </div>
          ))}
        </dl>

        {photo ? (
          <p className="mt-6 text-right text-[0.78rem] text-white/75">Photo: {credit(photo)}</p>
        ) : null}
      </div>
    </header>
  );
}
