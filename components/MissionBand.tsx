import Link from "next/link";
import Reveal from "@/components/Reveal";
import SupportLink from "@/components/SupportLink";

/**
 * The first thing a reader meets after the opening screen.
 *
 * Placed above the indicators on purpose: a site whose whole pitch is
 * even-handedness should say what it stands for before it starts handing over
 * numbers, not three screens later.
 *
 * One sentence and four words. The page itself carries the argument; this is
 * a door, and a door that argues is a wall.
 */

const VALUES = ["Neutrality", "Palatability", "Knowledge", "Democracy"];

export default function MissionBand() {
  return (
    <section aria-labelledby="mission-band" className="border-b border-rule bg-[color:var(--paper-raised)]">
      <Reveal className="shell grid gap-8 py-14 sm:py-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end lg:gap-[clamp(2rem,5vw,5.5rem)] lg:py-[4.75rem]">
        <div className="reveal-item min-w-0">
          <h2 id="mission-band" className="kicker">
            Our mission
          </h2>
          <p className="mt-3.5 text-balance font-display text-[1.75rem] font-bold leading-[1.15] tracking-[-0.015em] sm:text-[2.3rem] lg:text-[clamp(2.1rem,3.1vw,2.9rem)] lg:leading-[1.12]">
            Give British people the knowledge to vote with confidence, and the power to change
            the nation they love for the better.
          </p>
        </div>

        <div className="reveal-item flex flex-col items-start gap-6">
          <ul aria-label="Our values" className="grid grid-cols-[repeat(2,max-content)] gap-x-8 gap-y-2">
            {VALUES.map((value) => (
              <li key={value} className="kicker kicker-muted">
                {value}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/mission" className="pill pill-ink">
              What we stand for
            </Link>
            <SupportLink variant="quiet">Buy us a coffee</SupportLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
