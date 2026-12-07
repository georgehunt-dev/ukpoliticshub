import Link from "next/link";
import Reveal from "@/components/Reveal";
import SeatSearch from "@/components/SeatSearch";
import { PLACE_COUNT } from "@/lib/places";

const fmt = new Intl.NumberFormat("en-GB");

/**
 * The front page's one personal question.
 *
 * Everything above this point is the national picture; this is the turn to the
 * reader's own seat. It sits between the spectrum primer and the news because
 * that is the moment the page stops explaining British politics in general and
 * offers something about the reader in particular.
 */
export default function ConstituencyBand() {
  return (
    <section className="border-y border-rule bg-[color:var(--paper-raised)]">
      <Reveal className="reveal-kids shell grid gap-8 py-14 sm:py-16 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-[clamp(2rem,5vw,5.5rem)]">
        <div>
          <p className="kicker">Your area</p>
          <h2 className="mt-3 font-display text-[2rem] leading-[1.05] tracking-[-0.02em] sm:text-[2.6rem] lg:text-[3rem]">
            Who represents you?
          </h2>
          <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed text-ink-soft sm:text-[1.15rem]">
            All 650 seats: your MP, how they won, the full result with every candidate on the
            ballot, and how safely the seat is held. Enter a postcode, your town, or the
            constituency name.
          </p>
          <p className="mt-3 text-[0.95rem] text-ink-soft">
            Or{" "}
            <Link href="/constituencies/all" className="link-underline font-semibold">
              browse all 650
            </Link>{" "}
            if you would rather scroll than type.
          </p>
        </div>

        <div>
          <SeatSearch placeholder="Postcode, town, or constituency" />
          <p className="mt-3 pl-4 text-[0.85rem] leading-snug text-ink-faint">
            {fmt.format(PLACE_COUNT)} towns and villages mapped to the 2024 boundaries.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
