import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { upcomingElections } from "@/data/elections";
import { formatDate } from "@/components/ui";
import { credit, getPhoto } from "@/lib/photos";

function daysUntil(iso: string, from: Date): number {
  const target = new Date(`${iso}T00:00:00Z`);
  const start = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate());
  return Math.max(0, Math.round((target.getTime() - start) / 86_400_000));
}

/**
 * The countdowns over Westminster at dusk, on an inset sheet that closes the
 * front page. The full calendar lives at /elections.
 */
export default function ElectionsStrip({ today }: { today: string }) {
  const now = new Date(`${today}T00:00:00Z`);
  const photo = getPhoto("westminster");

  const shown = [
    upcomingElections.find((e) => e.certainty === "deadline"),
    ...upcomingElections.filter((e) => e.certainty !== "deadline").slice(0, 2),
  ].filter(Boolean) as typeof upcomingElections;

  return (
    <section id="elections" className="frame scroll-mt-28 pb-16 lg:pb-20">
      <div className="sheet bg-ink text-[color:var(--paper)]">
      {photo ? (
        <>
          <Image
            src={photo.file}
            alt="The Palace of Westminster and Elizabeth Tower at dusk, from across the Thames"
            fill
            sizes="100vw"
            className="-z-10 object-cover"
            style={{ objectPosition: photo.position }}
          />
          <div
            className="absolute inset-0 -z-10"
            style={{
              background:
                "linear-gradient(to bottom, rgba(8,16,32,0.35) 0%, rgba(8,16,32,0.55) 35%, rgba(8,16,32,0.9) 100%)",
            }}
          />
        </>
      ) : null}

      <Link href="/elections" className="group relative block">
        <Reveal className="reveal-kids px-6 pb-9 pt-24 sm:px-10 sm:pb-12 sm:pt-40 lg:px-12 lg:pt-44">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="kicker kicker-light">
                The calendar
              </p>
              <h2 className="mt-3 font-display text-[2.6rem] leading-none tracking-[-0.025em] sm:text-[3.2rem] lg:text-[3.6rem]">
                Upcoming elections
              </h2>
            </div>
            <span className="pill pill-ghost pill-sm">
              Full calendar
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </span>
          </div>

          {/* Two up on a phone, the general election across the top; three
              across on anything wider. */}
          <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-7 border-t border-white/25 pt-6 sm:mt-10 sm:grid-cols-3 sm:gap-8 sm:pt-7">
            {shown.map((election, index) => (
              <li key={election.name + election.date} className={index === 0 ? "col-span-2 sm:col-span-1" : ""}>
                <p className="font-display text-[2.6rem] font-bold leading-none tabular sm:text-[3.4rem]">
                  {daysUntil(election.date, now).toLocaleString("en-GB")}
                  <span className="ml-2 font-body text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[color:var(--paper)]/60">
                    days
                  </span>
                </p>
                <p className="mt-2.5 font-display text-[1.08rem] font-bold leading-tight sm:mt-3 sm:text-[1.25rem]">{election.name}</p>
                <p className="mt-0.5 text-[0.85rem] text-[color:var(--paper)]/75 sm:text-[0.92rem]">
                  {formatDate(election.date)}
                  {election.certainty === "deadline" ? " · latest possible" : ""}
                  {election.certainty === "expected" ? " · expected" : ""}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </Link>

      {photo ? (
        <span className="absolute right-6 top-5 text-[0.75rem] text-[color:var(--paper)]/70 sm:right-10 lg:right-12">
          Photo: {credit(photo)}
        </span>
      ) : null}
      </div>
    </section>
  );
}
