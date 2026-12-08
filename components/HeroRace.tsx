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
 * (see `.page-hero` in globals.css). On a wide screen the line and the
 * standings sit level with each other in the middle of the picture, the
 * standings on a pane of glass, and the six figures below overlap the foot of
 * the photograph: the whole first screen is the headline numbers. It used to
 * fill the window with the type pinned to the bottom, which left the top half
 * of a laptop screen as dark brickwork.
 *
 * From 1280px the grid has three columns and the middle one is empty: a
 * window the door shows through, with the 10 on it, so the picture reads as
 * No.10 rather than as a dark wall behind a panel. The photograph is moved to
 * keep the door in that window at any width (.door-hero in globals.css).
 *
 * Arrival, pure CSS: the photograph settles, the line rises out of a blur,
 * then each party arrives 70ms behind the one above and draws its own bar.
 * The figures appear with their rows; they never count up.
 *
 * Over a photograph every muted tone has to lift, which is why the source
 * line and the leaders' names carry their own lightened whites rather than
 * the shared ink tokens.
 *
 * On a phone the photograph carries the line and the mission and fades into ink;
 * the standings sit below it on that ink. Set over the door and the brickwork
 * they were hard to read, the leaders' names especially. The photograph is
 * kept to under half the screen there, and the foot is rounded, with the six
 * figures overlapping it, as on a wide screen.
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
      className="page-hero door-hero relative isolate mx-2 mt-2 flex flex-1 flex-col overflow-hidden rounded-[1.75rem] bg-ink text-white [--rise-blur:12px] lg:mx-3 lg:mt-3 lg:justify-center lg:rounded-[2.5rem]"
    >
      {photo ? (
        <div className="door-photo absolute inset-x-0 top-0 h-[min(46svh,26rem)] lg:inset-0 lg:h-auto">
          {/* From 1280px the box is moved and widened so the door stands in
              the window between the columns (.door-hero in globals.css);
              59% is where the door stands across the picture. */}
          <Image
            src={photo.file}
            alt="The door of 10 Downing Street, with a police officer on duty"
            fill
            priority
            sizes="(min-width: 1280px) 120vw, 100vw"
            className="settle object-cover object-[54%_26%] xl:object-[59%_58%]"
          />
          {/* Phone: the picture fades out into the ink the standings sit on. */}
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                "linear-gradient(to bottom, rgba(8,16,32,0.6) 0%, rgba(8,16,32,0.12) 22%, rgba(15,31,56,0.55) 58%, var(--ink) 100%)",
            }}
          />
          {/* 1024 to 1279px: deep on the left where the line sits, lighter
              to the right where the standings carry their own glass. From
              1280px .door-veil takes over, clear over the door. */}
          <div
            className="absolute inset-0 hidden lg:block xl:hidden"
            style={{
              background:
                "linear-gradient(90deg, rgba(8,16,32,0.9) 0%, rgba(8,16,32,0.72) 34%, rgba(8,16,32,0.34) 64%, rgba(8,16,32,0.42) 100%), linear-gradient(to bottom, rgba(8,16,32,0.6) 0%, rgba(8,16,32,0) 22%, rgba(8,16,32,0) 66%, rgba(8,16,32,0.7) 100%)",
            }}
          />
        </div>
      ) : null}
      {photo ? <div aria-hidden="true" className="door-veil absolute inset-0 hidden xl:block" /> : null}

      {/* The foot is deep because the Ask sheet (HeroAsk) pulls itself up
          over it, well into the navy. */}
      <div className="frame relative w-full pb-[6.5rem] sm:pb-[7.5rem] lg:pb-[9.5rem] lg:pt-[7.5rem]">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:items-center lg:gap-[clamp(2.5rem,5vw,5.5rem)] xl:grid-cols-[minmax(0,1fr)_var(--window)_var(--panel)] xl:gap-0">
          <div className="flex min-h-[min(46svh,26rem)] flex-col justify-end pb-2 pt-28 lg:block lg:min-h-0 lg:pb-0 lg:pt-0">
            <h1
              className="rise text-balance font-display text-[2.6rem] leading-[1.02] tracking-[-0.025em] sm:text-[3.4rem] lg:text-[clamp(3rem,3.85vw,4.1rem)] lg:leading-[1.02] xl:text-[clamp(3rem,3.85vw,3.65rem)]"
              style={{ animationDelay: "0.2s" }}
            >
              All In One Hub For British Politics, From Both Sides.
            </h1>
            {/* The mission, where the front page used to give it a band of
                its own: said before any number, in one sentence, on a phone
                as on a wide screen. */}
            <p
              className="rise mt-4 max-w-[34rem] text-[1.02rem] leading-relaxed text-white/85 sm:text-[1.1rem] lg:mt-5 lg:text-[1.2rem]"
              style={{ animationDelay: "0.3s" }}
            >
              Our mission: give British people the knowledge to vote with confidence, and the
              power to change the nation they love for the better.
            </p>
            <div className="rise mt-8 hidden flex-wrap gap-3.5 lg:flex" style={{ animationDelay: "0.4s" }}>
              <Link href="/compare" className="pill pill-light">
                Where they stand
              </Link>
              <Link href="/how-we-work" className="pill pill-ghost">
                How we source every figure
              </Link>
            </div>
            {/* The credit sits under the line on a wide screen, so the
                standings end on their source. On a phone it closes the
                standings, below the picture it credits. */}
            {photo ? (
              <p className="rise mt-5 hidden text-[0.75rem] text-white/60 lg:block" style={{ animationDelay: "0.5s" }}>
                Photo: {credit(photo)}
              </p>
            ) : null}
          </div>

          {/* From 1280px the middle column is left empty: it is the window
              the door shows through. */}
          <div className="race-panel xl:col-start-3">
            <h2 className="rise kicker kicker-light" style={{ animationDelay: "0.3s" }}>
              The Race for No.10
            </h2>
            <ol className="mt-3 lg:mt-2">
              {pollAverage.map((entry, index) => {
                const party = partyBySlug[entry.party];
                const delay = 0.45 + index * 0.08;
                return (
                  <li
                    key={entry.party}
                    data-race-party={party.slug}
                    className="rise"
                    style={{ animationDelay: `${delay}s` }}
                  >
                    <Link
                      href={`/parties/${party.slug}`}
                      className="tap -mx-2.5 grid min-h-[3.5rem] grid-cols-[2.75rem_minmax(6.5rem,10rem)_minmax(0,1fr)_3.6rem] items-center gap-3 rounded-2xl px-2.5 hover:bg-white/[0.08] active:bg-white/[0.08] sm:min-h-[3.9rem] sm:gap-4 lg:min-h-[3.3rem] lg:grid-cols-[2.5rem_minmax(6rem,9.5rem)_minmax(0,1fr)_3.3rem]"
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
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="truncate font-display text-[1.25rem] font-bold leading-tight sm:text-[1.3rem] lg:text-[1.2rem]">
                            {party.shortName}
                          </span>
                          {/* Shown only to a reader who picked this party; see .mine-tag. */}
                          <span className="mine-tag shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink">
                            You
                          </span>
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
                      <span className="text-right font-display text-[1.6rem] font-bold leading-none tabular sm:text-[1.95rem] lg:text-[1.7rem]">
                        {entry.pct.toFixed(1)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>

            <p className="rise mt-4 text-[0.9rem] leading-relaxed text-white/80 lg:mt-3 lg:border-t lg:border-white/15 lg:pt-3 lg:text-[0.82rem]" style={{ animationDelay: "0.95s" }}>
              Rolling average of published British Polling Council polls, in per cent.
              <a
                href={POLL_AVERAGE_SOURCE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 block w-fit font-semibold text-white underline decoration-white/50 underline-offset-4 transition-colors hover:decoration-white"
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
              <p className="mt-6 text-[0.75rem] text-white/60 lg:hidden">
                Photo: {credit(photo)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
