import Image from "next/image";
import Link from "next/link";
import Portrait from "@/components/Portrait";
import { formatDate } from "@/components/ui";
import { partyBySlug } from "@/data/parties";
import { POLL_AVERAGE_AS_OF, POLL_AVERAGE_SOURCE, pollAverage } from "@/data/polls";
import { credit, getPhoto } from "@/lib/photos";
import { onDark } from "@/lib/colour";

/**
 * The front page's opening screen: the door of No.10, full bleed, with the
 * site's one line on the left and the Race for No.10 on the right, so the
 * standings are on the first screen a reader sees.
 *
 * It is the page's first element, so the header floats over the photograph
 * (see `.page-hero` in globals.css). On a wide screen it fills the window
 * exactly, so the first view is the photograph and the standings and nothing
 * else; a sliver of the white section below read as unfinished.
 *
 * Arrival, pure CSS: the photograph settles, the line rises out of a blur,
 * then each party arrives 70ms behind the one above and draws its own bar.
 * The figures appear with their rows; they never count up.
 *
 * Over a photograph every muted tone has to lift, which is why the source
 * line and the leaders' names carry their own lightened whites rather than
 * the shared ink tokens.
 *
 * On a phone the photograph carries the line alone and fades into solid ink;
 * the standings sit below it on that ink. Set over the door and the brickwork
 * they were hard to read, the leaders' names especially. The photograph is
 * kept to under half the screen there, so all six parties are on the first
 * screen rather than the first three.
 */
export default function HeroRace() {
  const photo = getPhoto("downing-street");
  /* Taken from the figures rather than from position 0, so the bars stay
     scaled to whoever is actually ahead even if data/polls.ts is ever edited
     out of rank. */
  const lead = Math.max(...pollAverage.map((entry) => entry.pct));

  return (
    <section
      id="polls"
      className="page-hero relative isolate overflow-hidden bg-ink text-white [--rise-blur:12px] lg:flex lg:min-h-svh lg:items-end"
    >
      {photo ? (
        <div className="absolute inset-x-0 top-0 h-[min(46svh,26rem)] lg:inset-0 lg:h-auto">
          <Image
            src={photo.file}
            alt="The door of 10 Downing Street, with a police officer on duty"
            fill
            priority
            sizes="100vw"
            className="settle object-cover"
            style={{ objectPosition: "54% 26%" }}
          />
          {/* Phone: the picture fades out into the ink the standings sit on. */}
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                "linear-gradient(to bottom, rgba(8,16,32,0.6) 0%, rgba(8,16,32,0.12) 22%, rgba(15,31,56,0.55) 58%, var(--ink) 100%)",
            }}
          />
          <div
            className="absolute inset-0 hidden lg:block"
            style={{
              background:
                "linear-gradient(to bottom, rgba(8,16,32,0.55) 0%, rgba(8,16,32,0.05) 15%, rgba(8,16,32,0.4) 32%, rgba(8,16,32,0.84) 52%, rgba(8,16,32,0.94) 78%)",
            }}
          />
        </div>
      ) : null}

      <div className="shell relative w-full pb-12 lg:pb-12 lg:pt-36">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end lg:gap-[clamp(2rem,5vw,5rem)]">
          <div className="flex min-h-[min(46svh,26rem)] flex-col justify-end pb-2 pt-28 lg:block lg:min-h-0 lg:pb-12 lg:pt-0">
            <h1
              className="rise text-balance font-display text-[2.6rem] leading-[1.02] tracking-[-0.025em] sm:text-[3.4rem] lg:text-[clamp(3.6rem,4.9vw,5.4rem)] lg:leading-[0.98]"
              style={{ animationDelay: "0.2s" }}
            >
              All In One Hub For British Politics, From Both Sides.
            </h1>
            <div className="rise mt-8 hidden flex-wrap gap-3.5 lg:flex" style={{ animationDelay: "0.4s" }}>
              <Link href="/compare" className="pill pill-light">
                Where they stand
              </Link>
              <Link href="/how-we-work" className="pill pill-ghost">
                How we source every figure
              </Link>
            </div>
          </div>

          <div>
            <h2 className="rise kicker kicker-light" style={{ animationDelay: "0.3s" }}>
              The Race for No.10
            </h2>
            <ol className="mt-3 lg:mt-3">
              {pollAverage.map((entry, index) => {
                const party = partyBySlug[entry.party];
                const delay = 0.45 + index * 0.08;
                return (
                  <li key={entry.party} className="rise" style={{ animationDelay: `${delay}s` }}>
                    <Link
                      href={`/parties/${party.slug}`}
                      className="tap -mx-2.5 grid min-h-[3.5rem] grid-cols-[2.75rem_minmax(6.5rem,10rem)_minmax(0,1fr)_3.6rem] items-center gap-3 rounded-2xl px-2.5 hover:bg-white/[0.08] active:bg-white/[0.08] sm:min-h-[3.9rem] sm:gap-4 lg:min-h-[3.6rem]"
                    >
                      <Portrait
                        slug={party.leader.slug}
                        name={party.leader.name}
                        size="xs"
                        party={party.slug}
                        accent={party.colour}
                        className="sm:scale-110"
                      />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate font-display text-[1.25rem] font-bold leading-tight sm:text-[1.3rem]">
                          {party.shortName}
                        </span>
                        <span className="truncate text-[0.9rem] text-white/80 lg:text-[0.82rem] lg:text-white/75">{party.leader.name}</span>
                      </span>
                      <span className="h-2 rounded-full bg-white/[0.14] lg:h-1.5">
                        <span
                          className="bar-grow block h-full rounded-full"
                          style={{
                            width: `${(entry.pct / lead) * 100}%`,
                            backgroundColor: onDark(party.colour),
                            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.3)",
                            animationDelay: `${delay + 0.15}s`,
                          }}
                        />
                      </span>
                      <span className="text-right font-display text-[1.6rem] font-bold leading-none tabular sm:text-[1.95rem]">
                        {entry.pct.toFixed(1)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>

            <p className="rise mt-4 text-[0.9rem] leading-relaxed text-white/80" style={{ animationDelay: "0.95s" }}>
              Rolling average of published British Polling Council polls, in per cent.{" "}
              <a
                href={POLL_AVERAGE_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white"
              >
                {POLL_AVERAGE_SOURCE.label}, {formatDate(POLL_AVERAGE_AS_OF)}
              </a>
            </p>

            <div className="rise mt-7 flex flex-wrap gap-3 lg:hidden" style={{ animationDelay: "1s" }}>
              <Link href="/compare" className="pill pill-light pill-sm">
                Where they stand
              </Link>
              <Link href="/how-we-work" className="pill pill-ghost pill-sm">
                How we source every figure
              </Link>
            </div>

            {photo ? (
              <p className="mt-6 text-[0.75rem] text-white/60 lg:mt-2 lg:text-right lg:text-white/70">
                Photo: {credit(photo)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
