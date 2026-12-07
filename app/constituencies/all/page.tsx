import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import SeatLetterNav from "@/components/SeatLetterNav";
import SeatList from "@/components/SeatList";
import { CONSTITUENCIES, CONSTITUENCY_SOURCE, type Constituency } from "@/lib/constituencies";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "All 650 UK constituencies and their MPs",
  description:
    "Every UK parliamentary constituency, grouped by nation, with the sitting MP and their party.",
  path: "/constituencies/all",
});

const NATIONS: Constituency["nation"][] = ["England", "Scotland", "Wales", "Northern Ireland"];

export default function AllConstituenciesPage() {
  return (
    <>
      <PageHero
        photo="england"
        alt="Cottages and a bridge in a village in the Cotswolds"
        size="compact"
        eyebrow="Your area"
        title="All 650 constituencies"
        standfirst="Every Westminster seat and its sitting MP, grouped by nation and listed alphabetically."
        actions={
          <Link href="/constituencies" className="pill pill-ghost pill-sm">
            Search instead
          </Link>
        }
      />

      <div className="shell py-14 sm:py-16">
        {/* Jumping to W on this page otherwise means scrolling past five hundred
            seats. Each letter is also its own page, which is what gives a
            crawler a route to a seat that is not through 650 links at once. */}
        <SeatLetterNav />

        {NATIONS.map((nation) => {
          const seats = CONSTITUENCIES.filter((seat) => seat.nation === nation);
          return (
            <section
              key={nation}
              id={nation.toLowerCase().replace(/\s+/g, "-")}
              className="mt-16 scroll-mt-28"
            >
              <h2 className="flex flex-wrap items-baseline gap-x-3 border-b border-rule-strong pb-3 font-display text-[2rem] leading-none tracking-[-0.02em] sm:text-[2.6rem]">
                {nation}
                <span className="font-body text-[0.78rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
                  {seats.length} seats
                </span>
              </h2>
              <SeatList seats={seats} />
            </section>
          );
        })}

        <footer className="mt-16 border-t border-rule pt-6">
          <p className="eyebrow mb-2">Source</p>
          <p className="measure text-[0.95rem] leading-relaxed text-ink-soft">
            Constituencies and sitting members from the{" "}
            <a
              href={CONSTITUENCY_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-medium"
            >
              {CONSTITUENCY_SOURCE.label}
            </a>
            .
          </p>
        </footer>
      </div>
    </>
  );
}
