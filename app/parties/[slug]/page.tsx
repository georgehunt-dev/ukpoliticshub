import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import PartyHeader from "@/components/PartyHeader";
import PolicyGrid from "@/components/PolicyGrid";
import PartyQuickFacts from "@/components/PartyQuickFacts";
import Portrait from "@/components/Portrait";
import SpectrumBar from "@/components/SpectrumBar";
import { Cite, SectionHeading, SourceList, formatDate } from "@/components/ui";
import { getParty, parties } from "@/data/parties";
import { pollAverage } from "@/data/polls";
import { clip, firstThatFits, pageMeta } from "@/lib/seo";
import { BreadcrumbStructuredData } from "@/components/StructuredData";
import { allPairs, vsName } from "@/lib/compare";

export function generateStaticParams() {
  return parties.map((party) => ({ slug: party.slug }));
}

export async function generateMetadata(
  props: PageProps<"/parties/[slug]">
): Promise<Metadata> {
  const { slug } = await props.params;
  const party = getParty(slug);
  if (!party) return {};
  return pageMeta({
    title: firstThatFits(
      `${party.name}: policies, leader and polling`,
      `${party.name}: policies and leader`
    ),
    // The summary used to be cut at 180 characters, which ended most of these
    // in the middle of a word.
    description: clip(party.summary),
    path: `/parties/${party.slug}`,
  });
}

export default async function PartyPage(props: PageProps<"/parties/[slug]">) {
  const { slug } = await props.params;
  const party = getParty(slug);
  if (!party) notFound();

  const polling = pollAverage.find((entry) => entry.party === party.slug);

  return (
    <article>
      <BreadcrumbStructuredData
        trail={[
          { name: "Parties", path: "/parties" },
          { name: party.name, path: `/parties/${party.slug}` },
        ]}
      />
      <PartyHeader party={party} polling={polling?.pct} />

      <div className="shell space-y-20 py-16 sm:space-y-24">
        {/* ── The questions people search for, answered first ─────────── */}
        <PartyQuickFacts party={party} />

        {/* ── Spectrum ─────────────────────────────────────────────────── */}
        <section>
          <SectionHeading
            eyebrow="Where they sit"
            title="Position on the spectrum"
            standfirst={party.spectrumNote}
          />
          <div className="mt-8">
            <SpectrumBar value={party.spectrum} colour={party.colour} label={party.shortName} />
          </div>
          <p className="mt-4 text-[0.88rem] text-ink-faint">
            Spectrum positions are editorial judgements, not measurements.{" "}
            <Link href="/how-we-work#spectrum" className="link-underline">
              How we place parties
            </Link>
            .
          </p>
        </section>

        {/* ── The leader ───────────────────────────────────────────────── */}
        <section id="leader" className="scroll-mt-24">
          <SectionHeading eyebrow="Leadership" title="The leader" />

          <div className="mt-8">
            <div className="flex flex-col gap-8 sm:flex-row">
              <Portrait
                slug={party.leader.slug}
                name={party.leader.name}
                size="xl"
                accent={party.colour}
                className="self-start"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-[2.2rem] leading-tight tracking-[-0.015em] sm:text-[2.8rem]">
                  {party.leader.name}
                </h3>
                <p className="mt-1 text-sm font-semibold uppercase tracking-[0.08em] text-ink-soft">
                  {party.leader.role}
                  {party.leader.seat ? ` · ${party.leader.seat}` : ""}
                </p>

                {party.leader.background ? (
                  <p className="mt-4 max-w-3xl text-[1.05rem] leading-relaxed text-ink-soft">
                    {party.leader.background}
                  </p>
                ) : null}

                <div className="mt-6 grid gap-x-10 border-t border-rule sm:grid-cols-2">
                  {party.leader.credibility ? (
                    <div className="py-4">
                      <p className="kicker kicker-muted text-[0.72rem]">
                        Track record
                      </p>
                      <p className="mt-2 text-[0.98rem] leading-relaxed text-ink-soft">
                        {party.leader.credibility}
                      </p>
                    </div>
                  ) : null}
                  {party.leader.concerns ? (
                    <div className="py-4">
                      <p className="kicker text-[0.72rem]">
                        Questions raised
                      </p>
                      <p className="mt-2 text-[0.98rem] leading-relaxed text-ink-soft">
                        {party.leader.concerns}
                      </p>
                    </div>
                  ) : null}
                </div>

                {party.leader.sources?.length ? (
                  <SourceList sources={party.leader.sources} />
                ) : null}
              </div>
            </div>

            {party.deputy ? (
              <div className="mt-8 flex items-center gap-5 border-t border-rule pt-6">
                <Portrait
                  slug={party.deputy.slug}
                  name={party.deputy.name}
                  size="md"
                  accent={party.colour}
                />
                <div className="min-w-0">
                  <p className="eyebrow">Second in command</p>
                  <p className="mt-1 font-display text-[1.5rem] leading-tight">{party.deputy.name}</p>
                  <p className="text-sm text-ink-soft">
                    {party.deputy.role}
                    {party.deputy.seat ? ` · ${party.deputy.seat}` : ""}
                  </p>
                  {party.deputy.background ? (
                    <p className="mt-1 text-[0.82rem] leading-snug text-ink-faint">
                      {party.deputy.background}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <PolicyGrid party={party} />

        {/* ── Head to head: the five pairings with this party ──────────── */}
        <nav aria-label={`${party.shortName} head to head`} className="-mt-8 sm:-mt-10">
          <p className="kicker mb-4">Head to head</p>
          <div className="flex flex-wrap gap-2">
            {allPairs()
              .filter((pair) => pair.left.slug === party.slug || pair.right.slug === party.slug)
              .map((pair) => (
                <Link key={pair.slug} href={`/compare/${pair.slug}`} className="pill pill-outline pill-sm">
                  {vsName(pair.left)} vs {vsName(pair.right)}
                </Link>
              ))}
          </div>
        </nav>

        {/* ── Credibility and concerns, side by side ───────────────────── */}
        <section>
          <SectionHeading
            eyebrow="The case each way"
            title="Credibility and concerns"
            standfirst="What the party can point to, and what is fairly put against it. Both columns are drawn from documented, attributable material, never from our own opinion of the party."
          />

          <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-2">
            <div className="border-t-2 border-[#1d4f91] pt-5">
              <p className="kicker" style={{ color: "#1d4f91" }}>
                What they can credibly claim
              </p>
              <ul className="mt-4 space-y-3.5">
                {party.credibility.map((item) => (
                  <li key={item} className="flex gap-3 text-[1rem] leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1d4f91]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t-2 border-oxblood pt-5">
              <p className="kicker">
                Concerns and open questions
              </p>
              <ul className="mt-4 space-y-3.5">
                {party.concerns.map((item) => (
                  <li key={item} className="flex gap-3 text-[1rem] leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-oxblood" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Frontbench ───────────────────────────────────────────────── */}
        {party.frontbench.length ? (
          <section>
            <SectionHeading
              eyebrow="The team"
              title={party.slug === "labour" ? "The Cabinet" : "Frontbench and key figures"}
              standfirst={
                party.slug === "labour"
                  ? "The Burnham ministry, appointed 20 July 2026."
                  : undefined
              }
            />
            <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {party.frontbench.map((person) => (
                <li key={person.slug} className="flex gap-4 border-t border-rule py-5">
                  <Portrait slug={person.slug} name={person.name} size="md" />
                  <div className="min-w-0">
                    <p className="font-display text-[1.3rem] leading-tight">{person.name}</p>
                    <p className="mt-1 text-[0.92rem] font-semibold leading-snug text-ink-soft">
                      {person.role}
                    </p>
                    {person.seat ? (
                      <p className="text-[0.75rem] text-ink-faint">{person.seat}</p>
                    ) : null}
                    {person.background ? (
                      <p className="mt-1.5 text-[0.78rem] leading-snug text-ink-faint">
                        {person.background}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* ── Recent news ──────────────────────────────────────────────── */}
        {party.recentNews.length ? (
          <section>
            <SectionHeading eyebrow="In the news" title="Recent developments" />
            <ul className="mt-8 divide-y divide-[color:var(--rule)] border-y border-rule-strong">
              {/* Newest first, whatever order the data file lists them in. */}
              {[...party.recentNews]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((item) => (
                <li key={item.headline} className="flex flex-wrap items-baseline gap-x-6 gap-y-1 py-5">
                  <span className="w-28 shrink-0 text-[0.78rem] font-semibold uppercase tracking-[0.06em] text-ink-faint">
                    {formatDate(item.date)}
                  </span>
                  <p className="min-w-0 flex-1 font-display text-[1.3rem] leading-snug">
                    {item.headline}
                  </p>
                  <span className="text-[0.75rem]">
                    <Cite source={item.source} prefix="via" />
                  </span>
                </li>
                ))}
            </ul>
          </section>
        ) : null}

        <SourceList sources={party.sources} label="Sources for this profile" />
      </div>
    </article>
  );
}
