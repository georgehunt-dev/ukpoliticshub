import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Portrait from "@/components/Portrait";
import Reveal from "@/components/Reveal";
import SpectrumBar from "@/components/SpectrumBar";
import { parties } from "@/data/parties";
import { pollAverage } from "@/data/polls";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "UK political parties: policies and leaders",
  description:
    "The six major parties in British politics: policies, leadership, position on the left–right spectrum, credibility and concerns. Every claim sourced.",
  path: "/parties",
});

export default function PartiesPage() {
  const pollBySlug = Object.fromEntries(pollAverage.map((entry) => [entry.party, entry.pct]));
  const ordered = [...parties].sort(
    (a, b) => (pollBySlug[b.slug] ?? 0) - (pollBySlug[a.slug] ?? 0)
  );

  return (
    <>
      <PageHero
        photo="westminster"
        alt="The Palace of Westminster at dusk, seen across the Thames"
        position="62% 45%"
        eyebrow="Who they are"
        title="The six parties"
        standfirst="Ordered by current polling average. Each dossier covers leadership, stated policy, where the party sits on the spectrum, what it can credibly claim, and what is fairly held against it."
        actions={
          <Link href="/compare" className="pill pill-light">
            Compare them side by side
          </Link>
        }
      />

      <div className="shell py-14 sm:py-16">
        {/* All six on one axis */}
        <section className="border-t border-rule-strong pt-6">
          <p className="kicker mb-5">The spectrum at a glance</p>
          <SpectrumBar />
          <p className="mt-5 text-[0.95rem]">
            <Link href="/parties/left-to-right" className="link-underline">
              All six from left to right, and why we place them there
            </Link>
          </p>
        </section>

        <Reveal className="mt-14 border-t border-rule-strong">
          {ordered.map((party) => (
            <div key={party.slug} className="reveal-item border-b border-rule">
              <Link
                href={`/parties/${party.slug}`}
                className="group grid gap-5 py-7 transition-colors hover:bg-[color:var(--paper-sunk)]/45 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-8 sm:py-8"
              >
                <Portrait
                  slug={party.leader.slug}
                  name={party.leader.name}
                  size="lg"
                  party={party.slug}
                  accent={party.colour}
                />

                <div className="min-w-0">
                  <h2 className="font-display text-[1.9rem] leading-[1.05] tracking-[-0.015em] group-hover:text-oxblood sm:text-[2.4rem]">
                    {party.name}
                  </h2>
                  <p className="mt-1.5 text-[1rem] text-ink-soft">
                    <strong className="font-semibold text-ink">{party.leader.name}</strong>,{" "}
                    {party.leader.role}
                  </p>
                  <p className="mt-3 max-w-3xl text-[1.02rem] leading-relaxed text-ink-soft">
                    {party.summary}
                  </p>
                  <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.85rem] text-ink-faint">
                    <span>
                      {party.mps} MP{party.mps === 1 ? "" : "s"}
                    </span>
                    {party.membership ? <span>{party.membership} members</span> : null}
                    <span>Founded {party.founded}</span>
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="kicker kicker-muted">Polling</p>
                  <p className="mt-1 font-display text-[3rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[3.6rem]">
                    {(pollBySlug[party.slug] ?? 0).toFixed(1)}
                    <span className="text-[1.4rem] text-ink-faint">%</span>
                  </p>
                  <span
                    aria-hidden="true"
                    className="mt-3 block h-1.5 w-24 rounded-full sm:ml-auto"
                    style={{ backgroundColor: party.colour }}
                  />
                </div>
              </Link>
            </div>
          ))}
        </Reveal>
      </div>
    </>
  );
}
